import { describe, expect, it } from 'vitest';
import type { PrismaClient } from './generated/prisma/index.js';
import { CollectionNotFoundError, PrismaCollectionRepository } from './collections.js';
import { IdempotencyConflictError, PostNotFoundError } from './repository.js';

const OWNER_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_ID = '22222222-2222-4222-8222-222222222222';
const COLLECTION_ID = '33333333-3333-4333-8333-333333333333';
const POST_ID = '44444444-4444-4444-8444-444444444444';
const KEY_1 = '55555555-5555-4555-8555-555555555551';
const KEY_2 = '55555555-5555-4555-8555-555555555552';

describe('PrismaCollectionRepository', () => {
  it('creates a collection idempotently and emits one outbox event', async () => {
    const now = new Date('2026-11-26T00:00:00.000Z');
    let prior: { collectionId: string; action: string } | null = null;
    let creates = 0;
    const events: Array<{ topic: string; aggregateId: string; payload: unknown }> = [];
    const record = { id: COLLECTION_ID, ownerId: OWNER_ID, name: 'Travel', isPrivate: true, createdAt: now, updatedAt: now };

    const database = {
      collectionOperation: {
        findUnique: async () => prior,
        create: async ({ data }: { data: { collectionId: string; action: string } }) => { prior = data; }
      },
      collection: {
        create: async () => { creates += 1; return record; },
        findFirst: async () => record
      },
      outboxEvent: { create: async ({ data }: { data: { topic: string; aggregateId: string; payload: unknown } }) => { events.push(data); } }
    };
    const prisma = { $transaction: async (fn: (client: typeof database) => Promise<unknown>) => fn(database) } as unknown as PrismaClient;
    const repo = new PrismaCollectionRepository(prisma);

    await expect(repo.createCollection(OWNER_ID, { name: 'Travel', idempotencyKey: KEY_1 })).resolves.toEqual(record);
    await expect(repo.createCollection(OWNER_ID, { name: 'Travel', idempotencyKey: KEY_1 })).resolves.toEqual(record);
    expect(creates).toBe(1);
    expect(events).toEqual([{ topic: 'content.collection.updated.v1', aggregateId: COLLECTION_ID, payload: { collectionId: COLLECTION_ID, ownerId: OWNER_ID, action: 'CREATED', postId: null, idempotencyKey: KEY_1 } }]);
  });

  it('lists owner collections with keyset pagination', async () => {
    const t1 = new Date('2026-11-26T02:00:00.000Z');
    const t2 = new Date('2026-11-26T01:00:00.000Z');
    const rows = [
      { id: 'c1', ownerId: OWNER_ID, name: 'First', isPrivate: true, createdAt: t1, updatedAt: t1 },
      { id: 'c2', ownerId: OWNER_ID, name: 'Second', isPrivate: false, createdAt: t2, updatedAt: t2 }
    ];
    let capturedWhere: unknown;
    const prisma = {
      collection: {
        findMany: async ({ where }: { where: unknown }) => { capturedWhere = where; return rows; }
      }
    } as unknown as PrismaClient;
    const repo = new PrismaCollectionRepository(prisma);
    const page1 = await repo.listCollections(OWNER_ID, undefined, 1);
    expect(page1.items).toHaveLength(1);
    expect(page1.nextCursor).toBeDefined();

    await repo.listCollections(OWNER_ID, page1.nextCursor, 1);
    expect(capturedWhere).toMatchObject({ ownerId: OWNER_ID, OR: [{ createdAt: { lt: t1 } }, { createdAt: t1, id: { lt: 'c1' } }] });
  });

  it('adds and removes items with ownership/post checks and idempotency', async () => {
    const operations = new Map<string, { collectionId: string; action: string }>();
    const items = new Set<string>();
    const events: Array<{ topic: string; payload: { action: string; postId: string } }> = [];

    const database = {
      collectionOperation: {
        findUnique: async ({ where }: { where: { ownerId_idempotencyKey: { ownerId: string; idempotencyKey: string } } }) =>
          operations.get(`${where.ownerId_idempotencyKey.ownerId}:${where.ownerId_idempotencyKey.idempotencyKey}`) ?? null,
        create: async ({ data }: { data: { ownerId: string; idempotencyKey: string; collectionId: string; action: string } }) => {
          operations.set(`${data.ownerId}:${data.idempotencyKey}`, { collectionId: data.collectionId, action: data.action });
        }
      },
      collection: {
        findFirst: async ({ where }: { where: { id: string; ownerId: string } }) =>
          where.id === COLLECTION_ID && where.ownerId === OWNER_ID ? { id: COLLECTION_ID } : null
      },
      post: {
        findUnique: async ({ where }: { where: { id: string } }) => where.id === POST_ID ? { id: POST_ID } : null
      },
      collectionItem: {
        findUnique: async ({ where }: { where: { collectionId_postId: { collectionId: string; postId: string } } }) =>
          items.has(`${where.collectionId_postId.collectionId}:${where.collectionId_postId.postId}`) ? { postId: where.collectionId_postId.postId } : null,
        create: async ({ data }: { data: { collectionId: string; postId: string } }) => { items.add(`${data.collectionId}:${data.postId}`); },
        deleteMany: async ({ where }: { where: { collectionId: string; postId: string } }) => ({
          count: items.delete(`${where.collectionId}:${where.postId}`) ? 1 : 0
        })
      },
      outboxEvent: { create: async ({ data }: { data: { topic: string; payload: { action: string; postId: string } } }) => { events.push(data); } }
    };
    const prisma = { $transaction: async (fn: (client: typeof database) => Promise<unknown>) => fn(database) } as unknown as PrismaClient;
    const repo = new PrismaCollectionRepository(prisma);

    await expect(repo.addItem(OTHER_ID, COLLECTION_ID, POST_ID, KEY_1)).rejects.toBeInstanceOf(CollectionNotFoundError);
    await expect(repo.addItem(OWNER_ID, COLLECTION_ID, OTHER_ID, KEY_1)).rejects.toBeInstanceOf(PostNotFoundError);

    await repo.addItem(OWNER_ID, COLLECTION_ID, POST_ID, KEY_1);
    await repo.addItem(OWNER_ID, COLLECTION_ID, POST_ID, KEY_1);
    await expect(repo.addItem(OWNER_ID, COLLECTION_ID, OTHER_ID, KEY_1)).rejects.toBeInstanceOf(IdempotencyConflictError);
    expect(items.size).toBe(1);

    await repo.removeItem(OWNER_ID, COLLECTION_ID, POST_ID, KEY_2);
    await repo.removeItem(OWNER_ID, COLLECTION_ID, POST_ID, KEY_2);
    expect(items.size).toBe(0);
    expect(events.map((e) => e.payload.action)).toEqual(['ITEM_ADDED', 'ITEM_REMOVED']);
  });

  it('lists collection items only when permitted and paginates with addedAt keyset', async () => {
    const addedAt = new Date('2026-11-26T03:00:00.000Z');
    const createdAt = new Date('2026-11-25T12:00:00.000Z');
    const prisma = {
      collection: {
        findUnique: async ({ where }: { where: { id: string } }) =>
          where.id === COLLECTION_ID ? { ownerId: OWNER_ID, isPrivate: true } : { ownerId: OWNER_ID, isPrivate: false }
      },
      collectionItem: {
        findMany: async () => [
          {
            postId: POST_ID,
            addedAt,
            post: { id: POST_ID, authorId: OWNER_ID, caption: 'Shot', location: null, createdAt, media: [{ altText: 'Alt', media: { objectKey: 'media/shot.jpg', contentType: 'image/jpeg' } }] }
          },
          {
            postId: OTHER_ID,
            addedAt: new Date('2026-11-26T02:00:00.000Z'),
            post: { id: OTHER_ID, authorId: OWNER_ID, caption: null, location: null, createdAt, media: [] }
          }
        ]
      }
    } as unknown as PrismaClient;
    const repo = new PrismaCollectionRepository(prisma);

    await expect(repo.listItems(OTHER_ID, COLLECTION_ID, undefined, 1)).rejects.toBeInstanceOf(CollectionNotFoundError);
    const page = await repo.listItems(OWNER_ID, COLLECTION_ID, undefined, 1);
    expect(page.items).toEqual([{ id: POST_ID, authorId: OWNER_ID, caption: 'Shot', location: null, createdAt, media: [{ objectKey: 'media/shot.jpg', contentType: 'image/jpeg', altText: 'Alt' }] }]);
    expect(page.nextCursor).toBeDefined();

    const publicPage = await repo.listItems(OTHER_ID, '66666666-6666-4666-8666-666666666666', undefined, 2);
    expect(publicPage.items).toHaveLength(2);
  });
});
