import type { z } from 'zod';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type { createCollectionSchema } from '@genx/shared-types';
import { decodeKeysetCursor, encodeKeysetCursor, IdempotencyConflictError, PostNotFoundError, type PostPage } from './repository.js';

export type CreateCollection = z.input<typeof createCollectionSchema>;
export type CollectionRecord = { id: string; ownerId: string; name: string; isPrivate: boolean; createdAt: Date; updatedAt: Date };
export type CollectionPage = { items: CollectionRecord[]; nextCursor?: string };

export class CollectionNotFoundError extends Error {
  constructor() { super('Collection does not exist'); }
}

export interface CollectionRepository {
  createCollection(ownerId: string, input: CreateCollection): Promise<CollectionRecord>;
  listCollections(ownerId: string, cursor: string | undefined, limit: number): Promise<CollectionPage>;
  addItem(ownerId: string, collectionId: string, postId: string, idempotencyKey: string): Promise<void>;
  removeItem(ownerId: string, collectionId: string, postId: string, idempotencyKey: string): Promise<void>;
  listItems(ownerId: string, collectionId: string, cursor: string | undefined, limit: number): Promise<PostPage>;
}

const collectionSelect = { id: true, ownerId: true, name: true, isPrivate: true, createdAt: true, updatedAt: true } as const;

export class UnavailableCollectionRepository implements CollectionRepository {
  async createCollection(_ownerId: string, _input: CreateCollection): Promise<CollectionRecord> { throw new Error('COLLECTION_SERVICE_UNAVAILABLE'); }
  async listCollections(_ownerId: string, _cursor: string | undefined, _limit: number): Promise<CollectionPage> { throw new Error('COLLECTION_SERVICE_UNAVAILABLE'); }
  async addItem(_ownerId: string, _collectionId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('COLLECTION_SERVICE_UNAVAILABLE'); }
  async removeItem(_ownerId: string, _collectionId: string, _postId: string, _idempotencyKey: string): Promise<void> { throw new Error('COLLECTION_SERVICE_UNAVAILABLE'); }
  async listItems(_ownerId: string, _collectionId: string, _cursor: string | undefined, _limit: number): Promise<PostPage> { throw new Error('COLLECTION_SERVICE_UNAVAILABLE'); }
}

export class PrismaCollectionRepository implements CollectionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createCollection(ownerId: string, input: CreateCollection): Promise<CollectionRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.collectionOperation.findUnique({ where: { ownerId_idempotencyKey: { ownerId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        if (prior.action !== 'CREATE') throw new IdempotencyConflictError();
        const existing = await database.collection.findFirst({ where: { id: prior.collectionId, ownerId }, select: collectionSelect });
        if (existing) return existing;
        throw new IdempotencyConflictError();
      }
      const collection = await database.collection.create({
        data: { ownerId, name: input.name, isPrivate: input.isPrivate ?? true },
        select: collectionSelect
      });
      await database.collectionOperation.create({
        data: { ownerId, idempotencyKey: input.idempotencyKey, collectionId: collection.id, action: 'CREATE' }
      });
      await database.outboxEvent.create({
        data: {
          topic: 'content.collection.updated.v1',
          aggregateId: collection.id,
          payload: { collectionId: collection.id, ownerId, action: 'CREATED', postId: null, idempotencyKey: input.idempotencyKey }
        }
      });
      return collection;
    });
  }

  async listCollections(ownerId: string, cursor: string | undefined, limit: number): Promise<CollectionPage> {
    const key = cursor ? decodeKeysetCursor(cursor) : undefined;
    const rows = await this.prisma.collection.findMany({
      where: { ownerId, ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      select: collectionSelect
    });
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}) };
  }

  async addItem(ownerId: string, collectionId: string, postId: string, idempotencyKey: string): Promise<void> {
    const opAction = `ADD_ITEM:${postId}`;
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.collectionOperation.findUnique({ where: { ownerId_idempotencyKey: { ownerId, idempotencyKey } } });
      if (prior) {
        if (prior.collectionId === collectionId && prior.action === opAction) return;
        throw new IdempotencyConflictError();
      }
      const collection = await database.collection.findFirst({ where: { id: collectionId, ownerId }, select: { id: true } });
      if (!collection) throw new CollectionNotFoundError();
      const post = await database.post.findUnique({ where: { id: postId }, select: { id: true } });
      if (!post) throw new PostNotFoundError();
      const existing = await database.collectionItem.findUnique({ where: { collectionId_postId: { collectionId, postId } }, select: { postId: true } });
      if (!existing) {
        await database.collectionItem.create({ data: { collectionId, postId } });
        await database.outboxEvent.create({
          data: {
            topic: 'content.collection.updated.v1',
            aggregateId: collectionId,
            payload: { collectionId, ownerId, action: 'ITEM_ADDED', postId, idempotencyKey }
          }
        });
      }
      await database.collectionOperation.create({ data: { ownerId, idempotencyKey, collectionId, action: opAction } });
    });
  }

  async removeItem(ownerId: string, collectionId: string, postId: string, idempotencyKey: string): Promise<void> {
    const opAction = `REMOVE_ITEM:${postId}`;
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.collectionOperation.findUnique({ where: { ownerId_idempotencyKey: { ownerId, idempotencyKey } } });
      if (prior) {
        if (prior.collectionId === collectionId && prior.action === opAction) return;
        throw new IdempotencyConflictError();
      }
      const collection = await database.collection.findFirst({ where: { id: collectionId, ownerId }, select: { id: true } });
      if (!collection) throw new CollectionNotFoundError();
      const deleted = await database.collectionItem.deleteMany({ where: { collectionId, postId } });
      if (deleted.count > 0) {
        await database.outboxEvent.create({
          data: {
            topic: 'content.collection.updated.v1',
            aggregateId: collectionId,
            payload: { collectionId, ownerId, action: 'ITEM_REMOVED', postId, idempotencyKey }
          }
        });
      }
      await database.collectionOperation.create({ data: { ownerId, idempotencyKey, collectionId, action: opAction } });
    });
  }

  async listItems(ownerId: string, collectionId: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const collection = await this.prisma.collection.findUnique({ where: { id: collectionId }, select: { ownerId: true, isPrivate: true } });
    if (!collection || (collection.isPrivate !== false && collection.ownerId !== ownerId)) throw new CollectionNotFoundError();
    const key = cursor ? decodeKeysetCursor(cursor) : undefined;
    const rows = await this.prisma.collectionItem.findMany({
      where: {
        collectionId,
        post: { status: 'PUBLISHED' },
        ...(key ? { OR: [{ addedAt: { lt: key.createdAt } }, { addedAt: key.createdAt, postId: { lt: key.id } }] } : {})
      },
      orderBy: [{ addedAt: 'desc' }, { postId: 'desc' }],
      take: limit + 1,
      select: {
        postId: true,
        addedAt: true,
        post: {
          select: {
            id: true,
            authorId: true,
            caption: true,
            location: true,
            createdAt: true,
            media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } }
          }
        }
      }
    });
    const entries = rows.slice(0, limit);
    const last = entries.at(-1);
    return {
      items: entries.map((entry) => ({ ...entry.post, media: entry.post.media.map((media) => ({ ...media.media, altText: media.altText })) })),
      ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.addedAt, last.postId) } : {})
    };
  }
}
