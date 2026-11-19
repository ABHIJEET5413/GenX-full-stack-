import { describe, expect, it } from 'vitest';
import type { PrismaClient } from '@prisma/client';
import { PrismaContentRepository } from './prisma-repository.js';

const authorId = '123e4567-e89b-12d3-a456-426614174000';
const postId = '123e4567-e89b-12d3-a456-426614174001';
const key = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

describe('PrismaContentRepository idempotency', () => {
  it('returns the original post and emits one publish event on retry', async () => {
    const createdAt = new Date('2026-01-01T00:00:00.000Z'); let prior: { postId: string; action: string } | null = null; let posts = 0; let events = 0;
    const database = {
      postMutation: { findUnique: async () => prior, create: async () => { prior = { postId, action: 'PUBLISH' }; } },
      mediaAsset: { findMany: async () => [{ id: '123e4567-e89b-12d3-a456-426614174002' }] },
      post: { create: async () => { posts += 1; return { id: postId, authorId, createdAt }; }, findFirst: async () => ({ id: postId, authorId, createdAt }) },
      postMedia: { createMany: async () => undefined }, postTag: { createMany: async () => undefined }, outboxEvent: { create: async () => { events += 1; } }
    };
    const prisma = { $transaction: async (callback: (client: typeof database) => Promise<unknown>) => callback(database) } as unknown as PrismaClient;
    const repository = new PrismaContentRepository(prisma);
    const input = { idempotencyKey: key, mediaIds: ['123e4567-e89b-12d3-a456-426614174002'] };
    await expect(repository.publish(authorId, input)).resolves.toMatchObject({ id: postId });
    await expect(repository.publish(authorId, input)).resolves.toMatchObject({ id: postId });
    expect(posts).toBe(1);
    expect(events).toBe(1);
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
});
