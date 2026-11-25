import type { PrismaClient } from './generated/prisma/index.js';

type DuePostRow = {
  id: string;
  authorId: string;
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
              where: { postId: post.id, authorId: post.authorId, action: 'PUBLISH' },
              select: { idempotencyKey: true }
            })
          : null;
        await database.outboxEvent.create({
          data: {
            topic: 'content.post.published.v1',
            aggregateId: post.id,
            payload: {
              postId: post.id,
              authorId: post.authorId,
              mediaIds: (post.media ?? []).map((entry) => entry.mediaId),
              tags: (post.tags ?? []).map((entry) => entry.tag),
              idempotencyKey: mutation?.idempotencyKey ?? post.id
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
