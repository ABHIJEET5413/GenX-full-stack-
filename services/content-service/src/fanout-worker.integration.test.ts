import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { HybridFanoutPolicy } from './fanout.js';
import { consumeFanoutEvents } from './fanout-worker.js';

const databaseUrl = process.env.CONTENT_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);

suite('fan-out worker persistence', () => {
  const authorId = randomUUID(); const postId = randomUUID(); const eventId = randomUUID(); const followerId = randomUUID();
  beforeAll(async () => { await prisma!.post.create({ data: { id: postId, authorId } }); await prisma!.outboxEvent.create({ data: { id: eventId, topic: 'content.post.published.v1', aggregateId: postId, payload: { postId, authorId } } }); });
  afterAll(async () => { await prisma!.fanoutEventOperation.deleteMany({ where: { eventId } }); await prisma!.feedItem.deleteMany({ where: { postId } }); await prisma!.outboxEvent.deleteMany({ where: { id: eventId } }); await prisma!.post.deleteMany({ where: { id: postId } }); await prisma!.$disconnect(); });
  it('materializes followers once even when the event is replayed', async () => {
    const followers = { listFollowers: async () => ({ items: [{ userId: followerId }] }) };
    await expect(consumeFanoutEvents(prisma!, followers, new HybridFanoutPolicy(true))).resolves.toBe(1);
    await expect(consumeFanoutEvents(prisma!, followers, new HybridFanoutPolicy(true))).resolves.toBe(0);
    await expect(prisma!.feedItem.count({ where: { viewerId: followerId, postId } })).resolves.toBe(1);
  });
});
