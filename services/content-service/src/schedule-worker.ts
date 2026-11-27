import type { PrismaClient } from './generated/prisma/index.js';

type DuePostRow = {
  id: string;
  authorId: string;
  kind?: string;
  durationMs?: number | null;
  media?: Array<{ mediaId: string }>;
  tags?: Array<{ tag: string }>;
};

export type ScheduleWorkerPrisma = Pick<PrismaClient, 'post' | '$transaction'>;

/** Publishes scheduled posts whose scheduledAt timestamp is at or before the injected clock. */
export class ScheduledPostPublisher {
  constructor(
    private readonly prisma: ScheduleWorkerPrisma,
    private readonly now: () => Date = () => new Date()
  ) {}

  async publishDue(batchSize = 50): Promise<number> {
    const current = this.now();
    const duePosts: DuePostRow[] = await this.prisma.post.findMany({
      where: { status: 'SCHEDULED', scheduledAt: { lte: current } },
      orderBy: [{ scheduledAt: 'asc' }, { id: 'asc' }],
      take: batchSize,
      select: {
        id: true,
        authorId: true,
        kind: true,
        durationMs: true,
        media: { orderBy: { ordinal: 'asc' }, select: { mediaId: true } },
        tags: { select: { tag: true } }
      }
    });

    let published = 0;
    for (const post of duePosts) {
      const claimedAndEmitted = await this.prisma.$transaction(async (database) => {
        const claimed = await database.post.updateMany({
          where: { id: post.id, status: 'SCHEDULED', scheduledAt: { lte: current } },
          data: { status: 'PUBLISHED' }
        });
        if (claimed.count === 0) return false;
        const mutation = database.postMutation
          ? await database.postMutation.findFirst({
              where: { postId: post.id, authorId: post.authorId, action: { in: ['PUBLISH', 'PUBLISH_REEL'] } },
              select: { idempotencyKey: true }
            })
          : null;
        const tags = (post.tags ?? []).map((entry) => entry.tag);
        const mediaIds = (post.media ?? []).map((entry) => entry.mediaId);
        const idempotencyKey = mutation?.idempotencyKey ?? post.id;
        if (post.kind !== 'REEL' && 'feedItem' in database && database.feedItem) {
          await database.feedItem.createMany({
            data: [{ viewerId: post.authorId, postId: post.id, authorId: post.authorId }],
            skipDuplicates: true
          });
        }
        await database.outboxEvent.create({
          data: post.kind === 'REEL'
            ? {
                topic: 'content.reel.published.v1',
                aggregateId: post.id,
                payload: {
                  reelId: post.id,
                  authorId: post.authorId,
                  mediaId: mediaIds[0] ?? post.id,
                  durationMs: post.durationMs ?? 15_000,
                  tags,
                  idempotencyKey
                }
              }
            : {
                topic: 'content.post.published.v1',
                aggregateId: post.id,
                payload: {
                  postId: post.id,
                  authorId: post.authorId,
                  mediaIds,
                  tags,
                  idempotencyKey
                }
              }
        });
        return true;
      });
      if (claimedAndEmitted) published += 1;
    }
    return published;
  }
}
