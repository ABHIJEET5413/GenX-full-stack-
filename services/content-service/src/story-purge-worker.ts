import type { PrismaClient } from './generated/prisma/index.js';

export interface ObjectDeleter {
  deleteObject(objectKey: string): Promise<void>;
}

export type ExpiredStoryCandidate = {
  id: string;
  authorId: string;
  expiresAt: Date;
  mediaKeys: string[];
};

export interface StoryPurgeStore {
  findExpiredUnpinned(cutoff: Date, limit: number): Promise<ExpiredStoryCandidate[]>;
  markPurged(storyIds: string[], purgedAt: Date): Promise<number>;
}

export class PrismaStoryPurgeStore implements StoryPurgeStore {
  constructor(private readonly prisma: PrismaClient) {}

  async findExpiredUnpinned(cutoff: Date, limit: number): Promise<ExpiredStoryCandidate[]> {
    const rows = await this.prisma.story.findMany({
      where: { deletedAt: null, expiresAt: { lte: cutoff }, highlights: { none: {} } },
      orderBy: [{ expiresAt: 'asc' }, { id: 'asc' }],
      take: limit,
      select: {
        id: true,
        authorId: true,
        expiresAt: true,
        media: { select: { media: { select: { id: true, objectKey: true, posts: { take: 1, select: { postId: true } }, stories: { where: { story: { deletedAt: null, expiresAt: { gt: cutoff } } }, take: 1, select: { storyId: true } } } } } },
      },
    });
    return rows.map((row) => ({
      id: row.id,
      authorId: row.authorId,
      expiresAt: row.expiresAt,
      mediaKeys: row.media.filter((m) => m.media.posts.length === 0 && m.media.stories.length === 0).map((m) => m.media.objectKey),
    }));
  }

  async markPurged(storyIds: string[], purgedAt: Date): Promise<number> {
    if (storyIds.length === 0) return 0;
    return this.prisma.$transaction(async (db) => {
      const updated = await db.story.updateMany({ where: { id: { in: storyIds }, deletedAt: null }, data: { deletedAt: purgedAt } });
      await db.outboxEvent.createMany({
        data: storyIds.map((storyId) => ({ topic: 'content.story.expired.v1', aggregateId: storyId, payload: { storyId, purgedAt: purgedAt.toISOString() } })),
      });
      return updated.count;
    });
  }
}

export const STORY_PURGE_JOB_NAME = 'content.stories.purge-expired';

export class StoryPurgeWorker {
  constructor(
    private readonly store: StoryPurgeStore,
    private readonly objectDeleter?: ObjectDeleter,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async purgeExpired(batchSize = 100): Promise<{ purgedCount: number; deletedObjects: number }> {
    const cutoff = this.now();
    const candidates = await this.store.findExpiredUnpinned(cutoff, batchSize);
    if (candidates.length === 0) return { purgedCount: 0, deletedObjects: 0 };

    let deletedObjects = 0;
    if (this.objectDeleter) {
      const keys = [...new Set(candidates.flatMap((c) => c.mediaKeys))];
      for (const key of keys) {
        await this.objectDeleter.deleteObject(key);
        deletedObjects += 1;
      }
    }
    const purgedCount = await this.store.markPurged(candidates.map((c) => c.id), cutoff);
    return { purgedCount, deletedObjects };
  }
}
