import { describe, expect, it } from 'vitest';
import type { PrismaClient } from './generated/prisma/index.js';
import { ScheduledPostPublisher } from './schedule-worker.js';

const AUTHOR_ID = '11111111-1111-4111-8111-111111111111';
const POST_ID = '22222222-2222-4222-8222-222222222222';
const MEDIA_ID = '33333333-3333-4333-8333-333333333333';
const KEY = '44444444-4444-4444-8444-444444444444';

describe('ScheduledPostPublisher', () => {
  it('does not publish before scheduledAt and publishes once clock reaches scheduledAt', async () => {
    const scheduledAt = new Date('2026-11-26T12:00:00.000Z');
    let currentClock = new Date('2026-11-26T11:59:59.000Z');

    const posts = [
      {
        id: POST_ID,
        authorId: AUTHOR_ID,
        status: 'SCHEDULED',
        scheduledAt,
        media: [{ mediaId: MEDIA_ID }],
        tags: [{ tag: 'launch' }]
      }
    ];
    const outbox: Array<{ topic: string; aggregateId: string; payload: unknown }> = [];

    const prisma = {
      post: {
        findMany: async ({ where }: { where: { status: string; scheduledAt: { lte: Date } } }) =>
          posts.filter((post) => post.status === where.status && post.scheduledAt <= where.scheduledAt.lte)
      },
      $transaction: async (fn: (tx: unknown) => Promise<boolean>) =>
        fn({
          post: {
            updateMany: async ({ where, data }: { where: { id: string; status: string; scheduledAt: { lte: Date } }; data: { status: string } }) => {
              let count = 0;
              for (const post of posts) {
                if (post.id === where.id && post.status === where.status && post.scheduledAt <= where.scheduledAt.lte) {
                  post.status = data.status;
                  count += 1;
                }
              }
              return { count };
            }
          },
          postMutation: {
            findFirst: async () => ({ idempotencyKey: KEY })
          },
          outboxEvent: {
            create: async ({ data }: { data: { topic: string; aggregateId: string; payload: unknown } }) => {
              outbox.push(data);
            }
          }
        })
    } as unknown as PrismaClient;

    const publisher = new ScheduledPostPublisher(prisma, () => currentClock);

    // Before scheduledAt: must remain SCHEDULED with zero outbox events
    await expect(publisher.publishDue()).resolves.toBe(0);
    expect(posts[0]?.status).toBe('SCHEDULED');
    expect(outbox).toHaveLength(0);

    // Advance fake clock to exact scheduledAt: must publish and emit content.post.published.v1
    currentClock = new Date('2026-11-26T12:00:00.000Z');
    await expect(publisher.publishDue()).resolves.toBe(1);
    expect(posts[0]?.status).toBe('PUBLISHED');
    expect(outbox).toEqual([
      {
        topic: 'content.post.published.v1',
        aggregateId: POST_ID,
        payload: {
          postId: POST_ID,
          authorId: AUTHOR_ID,
          mediaIds: [MEDIA_ID],
          tags: ['launch'],
          idempotencyKey: KEY
        }
      }
    ]);

    // Subsequent poll after publishing: must not emit duplicate events
    currentClock = new Date('2026-11-26T12:05:00.000Z');
    await expect(publisher.publishDue()).resolves.toBe(0);
    expect(outbox).toHaveLength(1);
  });

  it('publishes scheduled REEL with content.reel.published.v1 and omits Home feedItem insertion', async () => {
    const scheduledAt = new Date('2026-11-26T12:00:00.000Z');
    const posts = [
      {
        id: POST_ID,
        authorId: AUTHOR_ID,
        kind: 'REEL',
        durationMs: 22000,
        status: 'SCHEDULED',
        scheduledAt,
        media: [{ mediaId: MEDIA_ID }],
        tags: [{ tag: 'shorts' }]
      }
    ];
    const outbox: Array<{ topic: string; aggregateId: string; payload: unknown }> = [];
    const feedItems: Array<{ viewerId: string; postId: string; authorId: string }> = [];

    const prisma = {
      post: {
        findMany: async ({ where }: { where: { status: string; scheduledAt: { lte: Date } } }) =>
          posts.filter((post) => post.status === where.status && post.scheduledAt <= where.scheduledAt.lte)
      },
      $transaction: async (fn: (tx: unknown) => Promise<boolean>) =>
        fn({
          post: {
            updateMany: async ({ where, data }: { where: { id: string; status: string; scheduledAt: { lte: Date } }; data: { status: string } }) => {
              let count = 0;
              for (const post of posts) {
                if (post.id === where.id && post.status === where.status && post.scheduledAt <= where.scheduledAt.lte) {
                  post.status = data.status;
                  count += 1;
                }
              }
              return { count };
            }
          },
          postMutation: {
            findFirst: async () => ({ idempotencyKey: KEY })
          },
          feedItem: {
            createMany: async ({ data }: { data: Array<{ viewerId: string; postId: string; authorId: string }> }) => {
              feedItems.push(...data);
            }
          },
          outboxEvent: {
            create: async ({ data }: { data: { topic: string; aggregateId: string; payload: unknown } }) => {
              outbox.push(data);
            }
          }
        })
    } as unknown as PrismaClient;

    const publisher = new ScheduledPostPublisher(prisma, () => scheduledAt);
    await expect(publisher.publishDue()).resolves.toBe(1);
    expect(posts[0]?.status).toBe('PUBLISHED');
    expect(feedItems).toHaveLength(0);
    expect(outbox).toEqual([
      {
        topic: 'content.reel.published.v1',
        aggregateId: POST_ID,
        payload: {
          reelId: POST_ID,
          authorId: AUTHOR_ID,
          mediaId: MEDIA_ID,
          durationMs: 22000,
          tags: ['shorts'],
          idempotencyKey: KEY
        }
      }
    ]);
  });
});
