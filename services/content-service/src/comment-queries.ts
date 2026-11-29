import { randomUUID } from 'node:crypto';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import { hydrateAuthors, UUID_RE, type HydratedAuthorSummary } from './comment-authors.js';
import { extractHashtagsAndMentions } from './discovery.js';
import { assertViewerCanAccessPost, type MediaUrlSigner } from './profile-content.js';
import {
  CommentNotFoundError,
  decodeKeysetCursor,
  encodeKeysetCursor,
  ParentCommentInvalidError,
  PostNotFoundError,
} from './repository.js';

export class CommentForbiddenError extends Error {
  constructor() {
    super('Only the comment author or post owner can delete this comment');
  }
}

export class CommentRateLimitError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super('Too many comments. Please slow down.');
  }
}

type RateBucket = { count: number; resetAtMs: number };

export class InMemoryCommentLimiter {
  private readonly buckets = new Map<string, RateBucket>();

  consume(key: string, max = 10, windowMs = 60_000): { allowed: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    const existing = this.buckets.get(key);
    if (!existing || existing.resetAtMs <= now) {
      this.buckets.set(key, { count: 1, resetAtMs: now + windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (existing.count >= max) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAtMs - now) / 1_000)),
      };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }
}

export type CommentItemV2 = {
  id: string;
  postId: string;
  authorId: string;
  author: HydratedAuthorSummary;
  authorUsername: string;
  authorName: string;
  parentId: string | null;
  parentCommentId: string | null;
  body: string;
  likeCount: number;
  likedByMe: boolean;
  isLikedByMe: boolean;
  replyCount: number;
  replies?: CommentItemV2[];
  createdAt: Date;
};

export async function createCommentV2(
  prisma: PrismaClient,
  authorId: string,
  input: {
    postId: string;
    body: string;
    parentId?: string | undefined;
    parentCommentId?: string | undefined;
    idempotencyKey?: string | undefined;
  },
  signer: MediaUrlSigner | undefined,
  limiter: InMemoryCommentLimiter,
): Promise<CommentItemV2 & { commentCount: number }> {
  await assertViewerCanAccessPost(prisma, authorId, input.postId);
  const rate = limiter.consume(`comment:${authorId}`, 10, 60_000);
  if (!rate.allowed) throw new CommentRateLimitError(rate.retryAfterSeconds);

  const idempotencyKey = input.idempotencyKey ?? randomUUID();
  const rawParentId = input.parentId ?? input.parentCommentId;

  const created = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const prior = await tx.comment.findUnique({
      where: { authorId_idempotencyKey: { authorId, idempotencyKey } },
      select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, likeCount: true, createdAt: true },
    });
    if (prior) {
      const p = await tx.post.findUnique({ where: { id: prior.postId }, select: { commentCount: true } });
      return { row: prior, commentCount: p?.commentCount ?? 1 };
    }

    const post = await tx.post.findUnique({ where: { id: input.postId }, select: { id: true, authorId: true, status: true } });
    if (!post || (post.status !== 'PUBLISHED' && post.authorId !== authorId)) throw new PostNotFoundError();

    let effectiveParentId: string | null = null;
    if (rawParentId) {
      const parent = await tx.comment.findFirst({
        where: { id: rawParentId, postId: input.postId, deletedAt: null },
        select: { id: true, parentCommentId: true },
      });
      if (!parent) throw new ParentCommentInvalidError();
      effectiveParentId = parent.parentCommentId ?? parent.id;
      if (effectiveParentId !== parent.id) {
        const rootParent = await tx.comment.findFirst({
          where: { id: effectiveParentId, postId: input.postId, deletedAt: null },
          select: { id: true },
        });
        if (!rootParent) throw new ParentCommentInvalidError();
      }
    }

    const row = await tx.comment.create({
      data: { postId: input.postId, authorId, parentCommentId: effectiveParentId, idempotencyKey, body: input.body },
      select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, likeCount: true, createdAt: true },
    });
    const extracted = extractHashtagsAndMentions(input.body);
    if (extracted.mentions.length) {
      await tx.commentMention.createMany({
        data: extracted.mentions.map((username) => ({ commentId: row.id, username })),
        skipDuplicates: true,
      });
    }
    const updatedPost = await tx.post.update({
      where: { id: input.postId },
      data: { commentCount: { increment: 1 } },
      select: { commentCount: true },
    });
    await tx.outboxEvent.create({
      data: {
        topic: 'content.comment.created.v1',
        aggregateId: row.id,
        payload: {
          commentId: row.id,
          postId: row.postId,
          authorId,
          parentCommentId: row.parentCommentId,
          mentions: extracted.mentions,
          idempotencyKey,
        },
      },
    });
    return { row, commentCount: updatedPost.commentCount };
  });

  const authors = await hydrateAuthors(prisma, authorId, [authorId], signer);
  const author = authors.get(authorId)!;
  return {
    id: created.row.id,
    postId: created.row.postId,
    authorId: created.row.authorId,
    author,
    authorUsername: author.username,
    authorName: author.name,
    parentId: created.row.parentCommentId,
    parentCommentId: created.row.parentCommentId,
    body: created.row.body,
    likeCount: created.row.likeCount,
    likedByMe: false,
    isLikedByMe: false,
    replyCount: 0,
    replies: [],
    createdAt: created.row.createdAt,
    commentCount: created.commentCount,
  };
}

export async function listPostCommentsV2(
  prisma: PrismaClient,
  postId: string,
  viewerId: string,
  options: { parentCommentId?: string | undefined; cursor?: string | undefined; limit: number },
  signer?: MediaUrlSigner,
): Promise<{ items: CommentItemV2[]; nextCursor?: string }> {
  await assertViewerCanAccessPost(prisma, viewerId, postId);
  const parentId = options.parentCommentId ?? null;
  const isReplyQuery = parentId !== null;
  const key = options.cursor ? decodeKeysetCursor(options.cursor) : undefined;

  const cursorFilter: Prisma.CommentWhereInput = key
    ? isReplyQuery
      ? { OR: [{ createdAt: { gt: key.createdAt } }, { createdAt: key.createdAt, id: { gt: key.id } }] }
      : { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] }
    : {};

  const rows = await prisma.comment.findMany({
    where: { postId, parentCommentId: parentId, deletedAt: null, ...cursorFilter },
    orderBy: isReplyQuery ? [{ createdAt: 'asc' }, { id: 'asc' }] : [{ createdAt: 'desc' }, { id: 'desc' }],
    take: options.limit + 1,
    select: {
      id: true,
      postId: true,
      authorId: true,
      parentCommentId: true,
      body: true,
      likeCount: true,
      createdAt: true,
      _count: { select: { likes: true } },
    },
  });

  const sliced = rows.slice(0, options.limit);
  const topIds = sliced.map((r) => r.id);
  const replyCountMap = new Map<string, number>();
  const previewRepliesByParent = new Map<string, typeof rows>();

  if (!isReplyQuery && topIds.length > 0) {
    const grouped = await prisma.comment.groupBy({
      by: ['parentCommentId'],
      where: { parentCommentId: { in: topIds }, deletedAt: null },
      _count: { _all: true },
    });
    for (const g of grouped) {
      if (g.parentCommentId) replyCountMap.set(g.parentCommentId, g._count._all);
    }
    const allPreviewReplies = await Promise.all(
      topIds.map((pid) =>
        prisma.comment.findMany({
          where: { postId, parentCommentId: pid, deletedAt: null },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          take: 2,
          select: {
            id: true,
            postId: true,
            authorId: true,
            parentCommentId: true,
            body: true,
            likeCount: true,
            createdAt: true,
            _count: { select: { likes: true } },
          },
        }),
      ),
    );
    topIds.forEach((pid, idx) => previewRepliesByParent.set(pid, allPreviewReplies[idx] ?? []));
  }

  const allRows = [...sliced, ...[...previewRepliesByParent.values()].flat()];
  const allCommentIds = allRows.map((r) => r.id);
  const allAuthorIds = allRows.map((r) => r.authorId);

  const [likedRows, authors] = await Promise.all([
    allCommentIds.length > 0 && UUID_RE.test(viewerId)
      ? prisma.commentLike.findMany({ where: { userId: viewerId, commentId: { in: allCommentIds } }, select: { commentId: true } })
      : Promise.resolve([]),
    hydrateAuthors(prisma, viewerId, allAuthorIds, signer),
  ]);
  const likedSet = new Set(likedRows.map((l) => l.commentId));

  const formatRow = (row: (typeof sliced)[number], withReplies: boolean): CommentItemV2 => {
    const author = authors.get(row.authorId)!;
    const liked = likedSet.has(row.id);
    const preview = withReplies ? previewRepliesByParent.get(row.id) ?? [] : [];
    return {
      id: row.id,
      postId: row.postId,
      authorId: row.authorId,
      author,
      authorUsername: author.username,
      authorName: author.name,
      parentId: row.parentCommentId,
      parentCommentId: row.parentCommentId,
      body: row.body,
      likeCount: Math.max(row.likeCount, row._count.likes),
      likedByMe: liked,
      isLikedByMe: liked,
      replyCount: replyCountMap.get(row.id) ?? 0,
      ...(withReplies ? { replies: preview.map((r) => formatRow(r, false)) } : {}),
      createdAt: row.createdAt,
    };
  };

  const items = sliced.map((r) => formatRow(r, !isReplyQuery));
  const last = sliced.at(-1);
  return {
    items,
    ...(rows.length > options.limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}),
  };
}

export async function listCommentRepliesV2(
  prisma: PrismaClient,
  commentId: string,
  viewerId: string,
  options: { cursor?: string | undefined; limit: number },
  signer?: MediaUrlSigner,
): Promise<{ items: CommentItemV2[]; nextCursor?: string }> {
  const parent = await prisma.comment.findUnique({
    where: { id: commentId },
    select: { id: true, postId: true, deletedAt: true },
  });
  if (!parent || parent.deletedAt) throw new CommentNotFoundError();
  return listPostCommentsV2(prisma, parent.postId, viewerId, { ...options, parentCommentId: commentId }, signer);
}

export async function deleteCommentV2(
  prisma: PrismaClient,
  viewerId: string,
  commentId: string,
): Promise<{
  ok: true;
  id: string;
  postId: string;
  parentId: string | null;
  parentCommentId: string | null;
  deletedCount: number;
  commentCount: number;
}> {
  const now = new Date();
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const comment = await tx.comment.findUnique({
      where: { id: commentId },
      select: { id: true, postId: true, authorId: true, parentCommentId: true, deletedAt: true, post: { select: { authorId: true } } },
    });
    if (!comment || comment.deletedAt) throw new CommentNotFoundError();
    if (comment.authorId !== viewerId && comment.post.authorId !== viewerId) throw new CommentForbiddenError();

    const updatedSelf = await tx.comment.updateMany({ where: { id: commentId, deletedAt: null }, data: { deletedAt: now } });
    if (updatedSelf.count === 0) throw new CommentNotFoundError();

    const deletedReplies = await tx.comment.updateMany({ where: { parentCommentId: commentId, deletedAt: null }, data: { deletedAt: now } });
    const deletedCount = updatedSelf.count + deletedReplies.count;
    const postRow = await tx.post.findUnique({ where: { id: comment.postId }, select: { commentCount: true } });
    const nextCommentCount = Math.max(0, (postRow?.commentCount ?? 0) - deletedCount);
    await tx.post.update({ where: { id: comment.postId }, data: { commentCount: nextCommentCount } });
    await tx.outboxEvent.create({
      data: { topic: 'content.comment.deleted.v1', aggregateId: comment.id, payload: { commentId: comment.id, postId: comment.postId, deletedCount } },
    });
    return { ok: true as const, id: comment.id, postId: comment.postId, parentId: comment.parentCommentId, parentCommentId: comment.parentCommentId, deletedCount, commentCount: nextCommentCount };
  });
}

export async function setCommentLikeV2(
  prisma: PrismaClient,
  userId: string,
  commentId: string,
  like: boolean,
): Promise<{ ok: true; commentId: string; postId: string; liked: boolean; likeCount: number }> {
  const existing = await prisma.comment.findUnique({ where: { id: commentId }, select: { id: true, postId: true, deletedAt: true } });
  if (!existing || existing.deletedAt) throw new CommentNotFoundError();
  await assertViewerCanAccessPost(prisma, userId, existing.postId);

  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    if (like) {
      const prior = await tx.commentLike.findUnique({ where: { commentId_userId: { commentId, userId } }, select: { commentId: true } });
      if (!prior) {
        await tx.commentLike.create({ data: { commentId, userId } });
        await tx.comment.update({ where: { id: commentId }, data: { likeCount: { increment: 1 } } });
      }
    } else {
      const removed = await tx.commentLike.deleteMany({ where: { commentId, userId } });
      if (removed.count > 0) {
        const cur = await tx.comment.findUnique({ where: { id: commentId }, select: { likeCount: true } });
        await tx.comment.update({ where: { id: commentId }, data: { likeCount: Math.max(0, (cur?.likeCount ?? 0) - 1) } });
      }
    }
    const row = await tx.comment.findUnique({ where: { id: commentId }, select: { likeCount: true } });
    return { ok: true as const, commentId, postId: existing.postId, liked: like, likeCount: row?.likeCount ?? 0 };
  });
}
