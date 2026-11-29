import { describe, expect, it } from 'vitest';
import type { PrismaClient } from './generated/prisma/index.js';
import {
  CommentForbiddenError,
  CommentRateLimitError,
  CommentsDisabledError,
  createCommentV2,
  deleteCommentV2,
  InMemoryCommentLimiter,
  listPostCommentsV2,
  setCommentLikeV2,
} from './comment-queries.js';

const AUTHOR = '123e4567-e89b-12d3-a456-426614174000';
const POST_OWNER = '123e4567-e89b-12d3-a456-426614174010';
const OTHER = '123e4567-e89b-12d3-a456-426614174099';
const POST_ID = '123e4567-e89b-12d3-a456-426614174001';
const ROOT_ID = '123e4567-e89b-12d3-a456-426614174002';
const REPLY_ID = '123e4567-e89b-12d3-a456-426614174003';

describe('comments v2 domain logic', () => {
  it('enforces max 10 comments per minute per user and flattens depth-2 replies to root parent', async () => {
    const limiter = new InMemoryCommentLimiter();
    let commentCount = 1;
    let lastCreatedParent: string | null = null;
    const tx = {
      comment: {
        findUnique: async () => null,
        findFirst: async ({ where }: { where: { id: string } }) => {
          if (where.id === REPLY_ID) return { id: REPLY_ID, parentCommentId: ROOT_ID };
          if (where.id === ROOT_ID) return { id: ROOT_ID, parentCommentId: null };
          return null;
        },
        create: async ({ data }: { data: { parentCommentId: string | null; body: string } }) => {
          lastCreatedParent = data.parentCommentId;
          return {
            id: '123e4567-e89b-12d3-a456-426614174050',
            postId: POST_ID,
            authorId: AUTHOR,
            parentCommentId: data.parentCommentId,
            body: data.body,
            likeCount: 0,
            createdAt: new Date(),
          };
        },
      },
      commentMention: { createMany: async () => undefined },
      post: {
        findUnique: async () => ({ id: POST_ID, authorId: POST_OWNER, status: 'PUBLISHED' }),
        update: async () => {
          commentCount += 1;
          return { commentCount };
        },
      },
      outboxEvent: { create: async () => undefined },
    };
    const prisma = {
      $queryRawUnsafe: async () => [],
      post: { findUnique: async () => ({ id: POST_ID, authorId: AUTHOR, status: 'PUBLISHED' }) },
      story: { findMany: async () => [] },
      $transaction: async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx),
    } as unknown as PrismaClient;

    const created = await createCommentV2(prisma, AUTHOR, { postId: POST_ID, body: '@bob hi', parentId: REPLY_ID }, undefined, limiter);
    expect(lastCreatedParent).toBe(ROOT_ID);
    expect(created.parentId).toBe(ROOT_ID);
    expect(created.commentCount).toBe(2);

    for (let i = 0; i < 9; i += 1) {
      await createCommentV2(prisma, AUTHOR, { postId: POST_ID, body: `c${i}` }, undefined, limiter);
    }
    await expect(createCommentV2(prisma, AUTHOR, { postId: POST_ID, body: 'overflow' }, undefined, limiter)).rejects.toBeInstanceOf(
      CommentRateLimitError,
    );
  });

  it('allows author or post owner to soft-delete comment and replies and decrements count', async () => {
    let postCommentCount = 4;
    const tx = {
      comment: {
        findUnique: async () => ({
          id: ROOT_ID,
          postId: POST_ID,
          authorId: AUTHOR,
          parentCommentId: null,
          deletedAt: null,
          post: { authorId: POST_OWNER },
        }),
        updateMany: async ({ where }: { where: { id?: string; parentCommentId?: string } }) =>
          where.id ? { count: 1 } : { count: 2 },
      },
      post: {
        findUnique: async () => ({ commentCount: postCommentCount }),
        update: async ({ data }: { data: { commentCount: number } }) => {
          postCommentCount = data.commentCount;
          return { commentCount: postCommentCount };
        },
      },
      outboxEvent: { create: async () => undefined },
    };
    const prisma = { $transaction: async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx) } as unknown as PrismaClient;

    await expect(deleteCommentV2(prisma, OTHER, ROOT_ID)).rejects.toBeInstanceOf(CommentForbiddenError);
    const deleted = await deleteCommentV2(prisma, POST_OWNER, ROOT_ID);
    expect(deleted).toMatchObject({ ok: true, id: ROOT_ID, deletedCount: 3, commentCount: 1 });
  });

  it('toggles comment likes atomically', async () => {
    let likeCount = 0;
    let likedRow = false;
    const tx = {
      commentLike: {
        findUnique: async () => (likedRow ? { commentId: ROOT_ID } : null),
        create: async () => { likedRow = true; },
        deleteMany: async () => {
          const had = likedRow ? 1 : 0;
          likedRow = false;
          return { count: had };
        },
      },
      comment: {
        findUnique: async () => ({ likeCount }),
        update: async ({ data }: { data: { likeCount: number | { increment: number } } }) => {
          likeCount = typeof data.likeCount === 'number' ? data.likeCount : likeCount + data.likeCount.increment;
          return { likeCount };
        },
      },
    };
    const prisma = {
      $queryRawUnsafe: async () => [],
      comment: { findUnique: async () => ({ id: ROOT_ID, postId: POST_ID, deletedAt: null }) },
      post: { findUnique: async () => ({ id: POST_ID, authorId: AUTHOR, status: 'PUBLISHED' }) },
      $transaction: async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx),
    } as unknown as PrismaClient;

    await expect(setCommentLikeV2(prisma, AUTHOR, ROOT_ID, true)).resolves.toMatchObject({ liked: true, likeCount: 1 });
    await expect(setCommentLikeV2(prisma, AUTHOR, ROOT_ID, true)).resolves.toMatchObject({ liked: true, likeCount: 1 });
    await expect(setCommentLikeV2(prisma, AUTHOR, ROOT_ID, false)).resolves.toMatchObject({ liked: false, likeCount: 0 });
  });

  it('rejects comments when commentsDisabled is true and batches preview replies without N+1 queries', async () => {
    const limiter = new InMemoryCommentLimiter();
    const txDisabled = {
      comment: { findUnique: async () => null },
      post: { findUnique: async () => ({ id: POST_ID, authorId: POST_OWNER, status: 'PUBLISHED', commentsDisabled: true }) },
    };
    const prismaDisabled = {
      $queryRawUnsafe: async () => [],
      post: { findUnique: async () => ({ id: POST_ID, authorId: AUTHOR, status: 'PUBLISHED' }) },
      $transaction: async (cb: (client: typeof txDisabled) => Promise<unknown>) => cb(txDisabled),
    } as unknown as PrismaClient;

    await expect(createCommentV2(prismaDisabled, AUTHOR, { postId: POST_ID, body: 'blocked' }, undefined, limiter)).rejects.toBeInstanceOf(
      CommentsDisabledError,
    );

    let findManyCalls = 0;
    const now = new Date();
    const prismaList = {
      $queryRawUnsafe: async () => [],
      post: { findUnique: async () => ({ id: POST_ID, authorId: AUTHOR, status: 'PUBLISHED' }) },
      story: { findMany: async () => [] },
      commentLike: { findMany: async () => [] },
      comment: {
        findMany: async () => {
          findManyCalls += 1;
          if (findManyCalls === 1) {
            return [
              { id: ROOT_ID, postId: POST_ID, authorId: AUTHOR, parentCommentId: null, body: 'top 1', likeCount: 0, createdAt: now, _count: { likes: 0 } },
              { id: REPLY_ID, postId: POST_ID, authorId: AUTHOR, parentCommentId: null, body: 'top 2', likeCount: 0, createdAt: now, _count: { likes: 0 } },
            ];
          }
          return [
            { id: '123e4567-e89b-12d3-a456-426614174071', postId: POST_ID, authorId: AUTHOR, parentCommentId: ROOT_ID, body: 'r1', likeCount: 0, createdAt: now, _count: { likes: 0 } },
            { id: '123e4567-e89b-12d3-a456-426614174072', postId: POST_ID, authorId: AUTHOR, parentCommentId: ROOT_ID, body: 'r2', likeCount: 0, createdAt: now, _count: { likes: 0 } },
            { id: '123e4567-e89b-12d3-a456-426614174073', postId: POST_ID, authorId: AUTHOR, parentCommentId: ROOT_ID, body: 'r3-trimmed', likeCount: 0, createdAt: now, _count: { likes: 0 } },
          ];
        },
        groupBy: async () => [{ parentCommentId: ROOT_ID, _count: { _all: 3 } }],
      },
    } as unknown as PrismaClient;

    const listed = await listPostCommentsV2(prismaList, POST_ID, AUTHOR, { limit: 20 });
    expect(findManyCalls).toBe(2);
    expect(listed.items[0]?.replies).toHaveLength(2);
    expect(listed.items[0]?.replyCount).toBe(3);
    expect(listed.items[1]?.replies).toHaveLength(0);
  });
});
