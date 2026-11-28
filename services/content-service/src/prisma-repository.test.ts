import { describe, expect, it } from 'vitest';
import type { PrismaClient } from './generated/prisma/index.js';
import { PrismaContentRepository } from './prisma-repository.js';

const authorId = '123e4567-e89b-12d3-a456-426614174000';
const postId = '123e4567-e89b-12d3-a456-426614174001';
const mediaId = '123e4567-e89b-12d3-a456-426614174002';
const key = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

describe('PrismaContentRepository idempotency', () => {
  it('returns the original post and emits one publish event on retry', async () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z'); let prior: { postId: string; action: string } | null = null; let posts = 0; let events = 0;
    const database = {
      postMutation: { findUnique: async () => prior, create: async () => { prior = { postId, action: 'PUBLISH' }; } },
      mediaAsset: { findMany: async () => [{ id: mediaId }] },
      post: { create: async () => { posts += 1; return { id: postId, authorId, createdAt }; }, findFirst: async () => ({ id: postId, authorId, createdAt }) },
      postMedia: { createMany: async () => undefined }, postTag: { createMany: async () => undefined }, outboxEvent: { create: async () => { events += 1; } }
    };
    const prisma = { $transaction: async (callback: (client: typeof database) => Promise<unknown>) => callback(database) } as unknown as PrismaClient;
    const repository = new PrismaContentRepository(prisma);
    const input = { idempotencyKey: key, mediaIds: [mediaId] };
    await expect(repository.publish(authorId, input)).resolves.toMatchObject({ id: postId });
    await expect(repository.publish(authorId, input)).resolves.toMatchObject({ id: postId });
    expect(posts).toBe(1);
    expect(events).toBe(1);
  });

  it('saves scheduled posts with SCHEDULED status and emits content.post.scheduled.v1', async () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const scheduledAt = new Date(Date.now() + 3_600_000);
    let createdData: unknown;
    let outboxData: unknown;
    const database = {
      postMutation: { findUnique: async () => null, create: async () => undefined },
      mediaAsset: { findMany: async () => [{ id: mediaId }] },
      post: { create: async ({ data }: { data: unknown }) => { createdData = data; return { id: postId, authorId, createdAt, status: 'SCHEDULED', scheduledAt }; } },
      postMedia: { createMany: async () => undefined }, postTag: { createMany: async () => undefined },
      outboxEvent: { create: async ({ data }: { data: unknown }) => { outboxData = data; } }
    };
    const prisma = { $transaction: async (callback: (client: typeof database) => Promise<unknown>) => callback(database) } as unknown as PrismaClient;
    const repository = new PrismaContentRepository(prisma);
    const created = await repository.publish(authorId, { idempotencyKey: key, mediaIds: [mediaId], scheduledAt });
    expect(created).toMatchObject({ id: postId, status: 'SCHEDULED', scheduledAt });
    expect(createdData).toMatchObject({ status: 'SCHEDULED', scheduledAt });
    expect(outboxData).toMatchObject({ topic: 'content.post.scheduled.v1', aggregateId: postId, payload: { postId, authorId, scheduledAt: scheduledAt.toISOString(), mediaIds: [mediaId], idempotencyKey: key } });
  });

  it('records one like and event when the same key is retried', async () => {
    let prior: { postId: string; action: string } | null = null; let likes = 0; let events = 0;
    const database = {
      postMutation: { findUnique: async () => prior, create: async () => { prior = { postId, action: 'LIKE' }; } },
      post: { findUnique: async () => ({ id: postId }) }, postLike: { findUnique: async () => null, create: async () => { likes += 1; } }, postSave: { findUnique: async () => null, create: async () => undefined }, outboxEvent: { create: async () => { events += 1; } }
    };
    const prisma = { $transaction: async (callback: (client: typeof database) => Promise<unknown>) => callback(database) } as unknown as PrismaClient;
    const repository = new PrismaContentRepository(prisma);
    await repository.like(authorId, postId, key);
    await repository.like(authorId, postId, key);
    expect(likes).toBe(1);
    expect(events).toBe(1);
  });

  it('supports getPost, unarchive, and unpin', async () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const updates: Array<unknown> = [];
    const topics: string[] = [];
    const database = {
      postMutation: { findUnique: async () => null, create: async () => undefined },
      post: {
        findFirst: async () => ({ id: postId, status: 'ARCHIVED' }),
        update: async ({ data }: { data: unknown }) => { updates.push(data); }
      },
      outboxEvent: { create: async ({ data }: { data: { topic: string } }) => { topics.push(data.topic); } }
    };
    const prisma = {
      post: {
        findUnique: async () => ({
          id: postId, authorId, caption: 'Hi', location: null, status: 'PUBLISHED', pinnedAt: null, scheduledAt: null, createdAt,
          media: [{ altText: 'Alt', media: { objectKey: 'media/1.jpg', contentType: 'image/jpeg' } }],
          _count: { likes: 5, comments: 3 }
        })
      },
      $transaction: async (callback: (client: typeof database) => Promise<unknown>) => callback(database)
    } as unknown as PrismaClient;
    const repository = new PrismaContentRepository(prisma);
    await expect(repository.getPost(postId)).resolves.toMatchObject({ id: postId, likeCount: 5, commentCount: 3, media: [{ objectKey: 'media/1.jpg', contentType: 'image/jpeg', altText: 'Alt' }] });
    await repository.unarchive(authorId, postId, key);
    await repository.unpin(authorId, postId, 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130d');
    expect(updates).toEqual([{ status: 'PUBLISHED', archivedAt: null }, { pinnedAt: null }]);
    expect(topics).toEqual(['content.post.unarchived.v1', 'content.post.unpinned.v1']);
  });
});
