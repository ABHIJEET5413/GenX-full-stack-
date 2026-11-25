import { describe, expect, it } from 'vitest';
import { HybridFanoutPolicy } from './fanout.js';
import { consumeFanoutEvents } from './fanout-worker.js';

describe('fan-out worker', () => {
  it('writes each follower feed item once and ignores a replayed event', async () => {
    const operations = new Set<string>(); const feedItems: Array<{ viewerId: string }> = [];
    const prisma = { outboxEvent: { findMany: async () => [{ id: '123e4567-e89b-12d3-a456-426614174001', topic: 'content.post.published.v1', createdAt: new Date(), payload: { postId: '123e4567-e89b-12d3-a456-426614174002', authorId: '123e4567-e89b-12d3-a456-426614174003' } }] }, $transaction: async (callback: (database: unknown) => Promise<void>) => callback({ fanoutEventOperation: { create: async ({ data }: { data: { eventId: string } }) => { if (operations.has(data.eventId)) throw new Error('Unique constraint'); operations.add(data.eventId); } }, feedItem: { createMany: async ({ data }: { data: Array<{ viewerId: string }> }) => { feedItems.push(...data); } }, outboxEvent: { update: async () => undefined } }) } as never;
    const followers = { listFollowers: async () => ({ items: [{ userId: '123e4567-e89b-12d3-a456-426614174004' }, { userId: '123e4567-e89b-12d3-a456-426614174005' }] }) };
    await expect(consumeFanoutEvents(prisma, followers, new HybridFanoutPolicy(true))).resolves.toBe(1);
    await expect(consumeFanoutEvents(prisma, followers, new HybridFanoutPolicy(true))).resolves.toBe(0);
    expect(feedItems).toHaveLength(2);
  });
});
