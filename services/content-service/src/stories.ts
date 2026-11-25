import type { z } from 'zod';
import { PrismaClient, type Prisma } from '@prisma/client';
import type { createStorySchema } from '@genx/shared-types';
import { MediaNotReadyError } from './repository.js';

export type CreateStory = z.infer<typeof createStorySchema>;
export type StoryRecord = { id: string; authorId: string; audience: string; expiresAt: Date; createdAt: Date };
export interface StoryRepository { create(authorId: string, input: CreateStory): Promise<StoryRecord>; }

export class PrismaStoryRepository implements StoryRepository {
  constructor(private readonly prisma: PrismaClient) {}
  async create(authorId: string, input: CreateStory): Promise<StoryRecord> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.storyOperation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } }, select: { storyId: true, action: true } });
      if (prior?.action === 'CREATE') return database.story.findUniqueOrThrow({ where: { id: prior.storyId }, select: { id: true, authorId: true, audience: true, expiresAt: true, createdAt: true } });
      if (prior) throw new Error('IDEMPOTENCY_CONFLICT');
      const assets = await database.mediaAsset.findMany({ where: { id: { in: input.mediaIds }, ownerId: authorId, status: 'READY' }, select: { id: true } });
      if (assets.length !== input.mediaIds.length) throw new MediaNotReadyError();
      const story = await database.story.create({ data: { authorId, audience: input.audience, expiresAt: input.expiresAt ?? new Date(Date.now() + 24 * 60 * 60 * 1_000), media: { createMany: { data: input.mediaIds.map((mediaId, ordinal) => ({ mediaId, ordinal })) } }, ...(input.audience === 'CUSTOM' ? { audienceMembers: { createMany: { data: [...new Set(input.audienceUserIds ?? [])].map((userId) => ({ userId })) } } } : {}) }, select: { id: true, authorId: true, audience: true, expiresAt: true, createdAt: true } });
      await database.storyOperation.create({ data: { authorId, idempotencyKey: input.idempotencyKey, storyId: story.id, action: 'CREATE' } });
      await database.outboxEvent.create({ data: { topic: 'content.story.created.v1', aggregateId: story.id, payload: { storyId: story.id, authorId, audience: story.audience, expiresAt: story.expiresAt.toISOString(), mediaIds: input.mediaIds, idempotencyKey: input.idempotencyKey } } });
      return story;
    });
  }
}
