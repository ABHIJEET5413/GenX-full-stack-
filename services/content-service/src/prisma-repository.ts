import { randomUUID } from 'node:crypto';
import { PrismaClient, type Prisma } from './generated/prisma/index.js';
import type { CommentPage, ContentMediaRepository, ContentRepository, CreateComment, CreatedComment, CreatePost, CreatedPost, PostDetail, PostPage, UpdatePost } from './repository.js';
import type { MultipartRepository } from './media.js';
import { CommentNotFoundError, decodeKeysetCursor, encodeKeysetCursor, IdempotencyConflictError, MediaNotReadyError, ParentCommentInvalidError, PostNotFoundError } from './repository.js';
import { extractHashtagsAndMentions } from './discovery.js';
import { updateOwnPostTx, type UpdatedPostResult } from './post-mutations.js';
import {
  assertViewerCanAccessCommentPost,
  assertViewerCanAccessPost,
  deleteOwnPostTx,
  listMyArchivedGrid,
  listMySavedGrid,
  listUserGridContent,
  unsavePostTx,
  type MediaUrlSigner,
} from './profile-content.js';

type PostMutationAction = 'ARCHIVE' | 'UNARCHIVE' | 'PIN' | 'UNPIN';

const POST_MUTATIONS: Record<PostMutationAction, { data: () => Prisma.PostUpdateInput; topic: string }> = {
  ARCHIVE: { data: () => ({ status: 'ARCHIVED', pinnedAt: null, archivedAt: new Date() }), topic: 'content.post.archived.v1' },
  UNARCHIVE: { data: () => ({ status: 'PUBLISHED', archivedAt: null }), topic: 'content.post.unarchived.v1' },
  PIN: { data: () => ({ pinnedAt: new Date() }), topic: 'content.post.pinned.v1' },
  UNPIN: { data: () => ({ pinnedAt: null }), topic: 'content.post.unpinned.v1' }
};

export class PrismaContentRepository implements ContentRepository, ContentMediaRepository, MultipartRepository {
  constructor(private readonly prisma: PrismaClient, private readonly objectDeleter?: { deleteObject(key: string): Promise<void> }) {}
  async isReady(): Promise<boolean> { try { await this.prisma.$queryRaw`SELECT 1`; return true; } catch { return false; } }

  async publish(authorId: string, input: CreatePost): Promise<CreatedPost> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        if (prior.action !== 'PUBLISH') throw new IdempotencyConflictError();
        const existing = await database.post.findFirst({
          where: { id: prior.postId, authorId },
          select: { id: true, authorId: true, createdAt: true, status: true, scheduledAt: true }
        });
        if (existing) return existing;
        throw new IdempotencyConflictError();
      }
      const assets = await database.mediaAsset.findMany({ where: { id: { in: input.mediaIds }, ownerId: authorId, status: 'READY' }, select: { id: true } });
      if (assets.length !== input.mediaIds.length) throw new MediaNotReadyError();
      const scheduledAt = input.scheduledAt && input.scheduledAt > new Date() ? input.scheduledAt : null;
      const post = await database.post.create({
        data: {
          authorId,
          caption: input.caption ?? null,
          location: input.location ?? null,
          hideLikeCount: input.hideLikeCount ?? false,
          commentsDisabled: input.commentsDisabled ?? false,
          ...(scheduledAt ? { status: 'SCHEDULED', scheduledAt } : {})
        },
        select: { id: true, authorId: true, createdAt: true, status: true, scheduledAt: true }
      });
      const altText = new Map((input.mediaAltText ?? []).map((item) => [item.mediaId, item.altText]));
      const metaMap = new Map((input.mediaMeta ?? []).map((item) => [item.mediaId, item]));
      await database.postMedia.createMany({
        data: input.mediaIds.map((mediaId, ordinal) => {
          const meta = metaMap.get(mediaId);
          return {
            postId: post.id,
            mediaId,
            ordinal,
            altText: altText.get(mediaId) ?? null,
            aspectRatio: meta?.aspectRatio ?? null,
            filterName: meta?.filterName ?? null,
            coverFrameMs: meta?.coverFrameMs ?? null,
            trimStartMs: meta?.trimStartMs ?? null,
            trimEndMs: meta?.trimEndMs ?? null,
            ...(meta?.taggedUsers ? { taggedUsers: meta.taggedUsers } : {}),
          };
        }),
      });
      const extracted = extractHashtagsAndMentions(input.caption);
      const mergedTags = [...new Set([...(input.tags ?? []), ...extracted.tags])].slice(0, 20);
      if (mergedTags.length) await database.postTag.createMany({ data: mergedTags.map((tag) => ({ postId: post.id, tag })) });
      if (extracted.mentions.length) await database.postMention.createMany({ data: extracted.mentions.map((username) => ({ postId: post.id, username })) });
      await database.postMutation.create({ data: { authorId, postId: post.id, action: 'PUBLISH', idempotencyKey: input.idempotencyKey } });
      if (!scheduledAt && 'feedItem' in database && database.feedItem) {
        await database.feedItem.createMany({
          data: [{ viewerId: authorId, postId: post.id, authorId }],
          skipDuplicates: true
        });
      }
      await database.outboxEvent.create({
        data: scheduledAt
          ? { topic: 'content.post.scheduled.v1', aggregateId: post.id, payload: { postId: post.id, authorId, scheduledAt: scheduledAt.toISOString(), mediaIds: input.mediaIds, idempotencyKey: input.idempotencyKey } }
          : { topic: 'content.post.published.v1', aggregateId: post.id, payload: { postId: post.id, authorId, mediaIds: input.mediaIds, tags: mergedTags, mentions: extracted.mentions, idempotencyKey: input.idempotencyKey } }
      });
      return post;
    });
  }

  async getPost(postId: string, viewerId?: string): Promise<PostDetail | null> {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        authorId: true,
        caption: true,
        location: true,
        status: true,
        hideLikeCount: true,
        commentsDisabled: true,
        pinnedAt: true,
        scheduledAt: true,
        createdAt: true,
        media: { orderBy: { ordinal: 'asc' }, select: { altText: true, aspectRatio: true, filterName: true, coverFrameMs: true, trimStartMs: true, trimEndMs: true, taggedUsers: true, media: { select: { objectKey: true, contentType: true } } } },
        _count: { select: { likes: true, comments: true } },
        ...(viewerId ? { likes: { where: { userId: viewerId }, select: { userId: true } }, saves: { where: { userId: viewerId }, select: { userId: true } } } : {}),
      }
    });
    if (!post) return null;
    const isLikedByMe = viewerId && Array.isArray((post as { likes?: unknown[] }).likes)
      ? ((post as { likes: unknown[] }).likes.length > 0)
      : undefined;
    const isSavedByMe = viewerId && Array.isArray((post as { saves?: unknown[] }).saves)
      ? ((post as { saves: unknown[] }).saves.length > 0)
      : undefined;
    return {
      id: post.id,
      authorId: post.authorId,
      caption: post.caption,
      location: post.location,
      status: post.status,
      hideLikeCount: post.hideLikeCount,
      commentsDisabled: post.commentsDisabled,
      pinnedAt: post.pinnedAt,
      scheduledAt: post.scheduledAt,
      createdAt: post.createdAt,
      media: post.media.map((entry) => ({
        ...entry.media,
        altText: entry.altText,
        aspectRatio: entry.aspectRatio,
        filterName: entry.filterName,
        coverFrameMs: entry.coverFrameMs,
        trimStartMs: entry.trimStartMs,
        trimEndMs: entry.trimEndMs,
        taggedUsers: entry.taggedUsers,
      })),
      likeCount: post._count.likes,
      commentCount: post._count.comments,
      ...(isLikedByMe !== undefined ? { isLikedByMe } : {}),
      ...(isSavedByMe !== undefined ? { isSavedByMe } : {}),
    };
  }

  async updatePost(authorId: string, postId: string, input: UpdatePost): Promise<UpdatedPostResult> {
    return updateOwnPostTx(this.prisma, authorId, postId, input);
  }

  async listByAuthor(authorId: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = cursor ? decodeKeysetCursor(cursor) : undefined;
    const rows = await this.prisma.post.findMany({
      where: { authorId, kind: 'POST', status: 'PUBLISHED', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      select: { id: true, authorId: true, caption: true, location: true, createdAt: true, media: { orderBy: { ordinal: 'asc' }, select: { altText: true, media: { select: { objectKey: true, contentType: true } } } } }
    });
    const items = rows.slice(0, limit); const last = items.at(-1);
    return { items: items.map((row) => ({ ...row, media: row.media.map((entry) => ({ ...entry.media, altText: entry.altText })) })), ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}) };
  }

  async listHomeFeed(viewerId: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = cursor ? decodeKeysetCursor(cursor) : undefined;
    const rows = await this.prisma.feedItem.findMany({
      where: { viewerId, post: { kind: 'POST', status: 'PUBLISHED' }, ...(key ? { OR: [{ publishedAt: { lt: key.createdAt } }, { publishedAt: key.createdAt, postId: { lt: key.id } }] } : {}) },
      orderBy: [{ publishedAt: 'desc' }, { postId: 'desc' }],
      take: limit + 1,
      select: {
        postId: true,
        publishedAt: true,
        post: {
          select: {
            id: true,
            authorId: true,
            caption: true,
            location: true,
            status: true,
            pinnedAt: true,
            likeCount: true,
            commentCount: true,
            hideLikeCount: true,
            commentsDisabled: true,
            createdAt: true,
            media: {
              orderBy: { ordinal: 'asc' },
              select: {
                altText: true,
                aspectRatio: true,
                filterName: true,
                taggedUsers: true,
                media: { select: { objectKey: true, contentType: true } },
              },
            },
          },
        },
      },
    });
    const entries = rows.slice(0, limit);
    const last = entries.at(-1);
    const postIds = entries.map((e) => e.post.id);
    const [likedRows, savedRows] =
      postIds.length > 0 &&
      typeof this.prisma.postLike?.findMany === 'function' &&
      typeof this.prisma.postSave?.findMany === 'function'
        ? await Promise.all([
            this.prisma.postLike.findMany({ where: { userId: viewerId, postId: { in: postIds } }, select: { postId: true } }),
            this.prisma.postSave.findMany({ where: { userId: viewerId, postId: { in: postIds } }, select: { postId: true } }),
          ])
        : [[], []];
    const likedSet = new Set(likedRows.map((r) => r.postId));
    const savedSet = new Set(savedRows.map((r) => r.postId));

    return {
      items: entries.map((entry) => ({
        ...entry.post,
        isLikedByMe: likedSet.has(entry.post.id),
        isSavedByMe: savedSet.has(entry.post.id),
        media: entry.post.media.map((media) => ({
          ...media.media,
          altText: media.altText,
          aspectRatio: media.aspectRatio,
          filterName: media.filterName,
          taggedUsers: media.taggedUsers,
        })),
      })),
      ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.publishedAt, last.postId) } : {}),
    };
  }

  async checkPostAccess(viewerId: string, postId: string): Promise<void> {
    await assertViewerCanAccessPost(this.prisma, viewerId, postId);
  }

  async checkCommentPostAccess(viewerId: string, commentId: string): Promise<void> {
    await assertViewerCanAccessCommentPost(this.prisma, viewerId, commentId);
  }

  async listPublicFeed(cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = cursor ? decodeKeysetCursor(cursor) : undefined;
    const refs = await this.prisma.$queryRawUnsafe<Array<{ profileTbl: string | null }>>(
      `SELECT COALESCE(CASE WHEN to_regclass('users."Profile"') IS NOT NULL THEN 'users."Profile"' END,
                       CASE WHEN to_regclass('public."Profile"') IS NOT NULL THEN 'public."Profile"' END) AS "profileTbl"`,
    ).catch(() => []);
    const profileTbl = refs[0]?.profileTbl ?? null;
    let publicAuthorCondition: Prisma.PostWhereInput = {};
    if (profileTbl) {
      const privateAuthorRows = await this.prisma.$queryRawUnsafe<Array<{ userId: string }>>(
        `SELECT "userId"::text AS "userId" FROM ${profileTbl} WHERE "isPrivate" = true`,
      ).catch(() => []);
      const privateIds = privateAuthorRows.map((r) => r.userId);
      if (privateIds.length > 0) publicAuthorCondition = { authorId: { notIn: privateIds } };
    }
    const rows = await this.prisma.post.findMany({
      where: {
        kind: 'POST',
        status: 'PUBLISHED',
        ...publicAuthorCondition,
        ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      select: {
        id: true,
        authorId: true,
        caption: true,
        location: true,
        likeCount: true,
        commentCount: true,
        hideLikeCount: true,
        commentsDisabled: true,
        createdAt: true,
        media: {
          orderBy: { ordinal: 'asc' },
          select: {
            altText: true,
            aspectRatio: true,
            filterName: true,
            taggedUsers: true,
            media: { select: { objectKey: true, contentType: true } },
          },
        },
      },
    });
    const items = rows.slice(0, limit);
    const last = items.at(-1);
    return {
      items: items.map((row) => ({
        ...row,
        media: row.media.map((entry) => ({
          ...entry.media,
          altText: entry.altText,
          aspectRatio: entry.aspectRatio,
          filterName: entry.filterName,
          taggedUsers: entry.taggedUsers,
        })),
      })),
      ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}),
    };
  }

  async like(userId: string, postId: string, idempotencyKey: string): Promise<void> { await this.engage(userId, postId, idempotencyKey, 'LIKE'); }
  async save(userId: string, postId: string, idempotencyKey: string): Promise<void> { await this.engage(userId, postId, idempotencyKey, 'SAVE'); }

  async unlike(userId: string, postId: string, idempotencyKey: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId: userId, idempotencyKey } } });
      if (prior) { if (prior.postId === postId && prior.action === 'UNLIKE') return; throw new IdempotencyConflictError(); }
      const post = await database.post.findUnique({ where: { id: postId }, select: { id: true } });
      if (!post) throw new PostNotFoundError();
      const deleted = await database.postLike.deleteMany({ where: { postId, userId } });
      if ((deleted as { count?: number } | undefined)?.count && typeof (database.post as { updateMany?: unknown }).updateMany === 'function') {
        await database.post.updateMany({ where: { id: postId, likeCount: { gt: 0 } }, data: { likeCount: { decrement: 1 } } });
      }
      await database.postMutation.create({ data: { authorId: userId, postId, action: 'UNLIKE', idempotencyKey } });
      await database.outboxEvent.create({ data: { topic: 'content.post.unliked.v1', aggregateId: postId, payload: { postId, userId, idempotencyKey } } });
    });
  }

  async likeComment(userId: string, commentId: string, _idempotencyKey: string): Promise<void> {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId }, select: { id: true, deletedAt: true } });
    if (!comment || comment.deletedAt) throw new CommentNotFoundError();
    const prior = await this.prisma.commentLike.findUnique({ where: { commentId_userId: { commentId, userId } }, select: { commentId: true } });
    if (!prior) {
      await this.prisma.commentLike.create({ data: { commentId, userId } });
      if (typeof (this.prisma.comment as { updateMany?: unknown }).updateMany === 'function') {
        await this.prisma.comment.updateMany({ where: { id: commentId }, data: { likeCount: { increment: 1 } } });
      }
    }
  }

  async unlikeComment(userId: string, commentId: string, _idempotencyKey: string): Promise<void> {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId }, select: { id: true, deletedAt: true } });
    if (!comment || comment.deletedAt) throw new CommentNotFoundError();
    const removed = await this.prisma.commentLike.deleteMany({ where: { commentId, userId } });
    if ((removed as { count?: number } | undefined)?.count && typeof (this.prisma.comment as { updateMany?: unknown }).updateMany === 'function') {
      await this.prisma.comment.updateMany({ where: { id: commentId, likeCount: { gt: 0 } }, data: { likeCount: { decrement: 1 } } });
    }
  }

  private async engage(userId: string, postId: string, idempotencyKey: string, action: 'LIKE' | 'SAVE'): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId: userId, idempotencyKey } } });
      if (prior) { if (prior.postId === postId && prior.action === action) return; throw new IdempotencyConflictError(); }
      const post = await database.post.findUnique({ where: { id: postId }, select: { id: true } });
      if (!post) throw new PostNotFoundError();
      const existing = action === 'LIKE'
        ? await database.postLike.findUnique({ where: { postId_userId: { postId, userId } }, select: { postId: true } })
        : await database.postSave.findUnique({ where: { postId_userId: { postId, userId } }, select: { postId: true } });
      if (!existing) {
        if (action === 'LIKE') {
          await database.postLike.create({ data: { postId, userId } });
          if (typeof (database.post as { updateMany?: unknown }).updateMany === 'function') {
            await database.post.updateMany({ where: { id: postId }, data: { likeCount: { increment: 1 } } });
          }
        } else {
          await database.postSave.create({ data: { postId, userId } });
        }
        await database.outboxEvent.create({ data: { topic: action === 'LIKE' ? 'content.post.liked.v1' : 'content.post.saved.v1', aggregateId: postId, payload: { postId, userId, idempotencyKey } } });
      }
      await database.postMutation.create({ data: { authorId: userId, postId, action, idempotencyKey } });
    });
  }

  async archive(authorId: string, postId: string, idempotencyKey: string): Promise<void> { await this.mutatePost(authorId, postId, idempotencyKey, 'ARCHIVE'); }
  async unarchive(authorId: string, postId: string, idempotencyKey: string): Promise<void> { await this.mutatePost(authorId, postId, idempotencyKey, 'UNARCHIVE'); }
  async pin(authorId: string, postId: string, idempotencyKey: string): Promise<void> { await this.mutatePost(authorId, postId, idempotencyKey, 'PIN'); }
  async unpin(authorId: string, postId: string, idempotencyKey: string): Promise<void> { await this.mutatePost(authorId, postId, idempotencyKey, 'UNPIN'); }

  async createComment(authorId: string, input: CreateComment): Promise<CreatedComment> {
    const idempotencyKey = input.idempotencyKey ?? randomUUID();
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const existing = await database.comment.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey } }, select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, createdAt: true } });
      if (existing) return existing;
      const post = await database.post.findUnique({ where: { id: input.postId }, select: { id: true } });
      if (!post) throw new PostNotFoundError();
      let effectiveParentId = input.parentCommentId ?? input.parentId ?? null;
      if (effectiveParentId) {
        const parent = await database.comment.findFirst({ where: { id: effectiveParentId, postId: input.postId, deletedAt: null }, select: { id: true, parentCommentId: true } });
        if (!parent) throw new ParentCommentInvalidError();
        if (parent.parentCommentId) effectiveParentId = parent.parentCommentId;
      }
      const comment = await database.comment.create({ data: { postId: input.postId, authorId, parentCommentId: effectiveParentId, idempotencyKey, body: input.body }, select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, createdAt: true } });
      if (typeof (database.post as { updateMany?: unknown }).updateMany === 'function') {
        await database.post.updateMany({ where: { id: input.postId }, data: { commentCount: { increment: 1 } } });
      }
      const extracted = extractHashtagsAndMentions(input.body);
      if (extracted.mentions.length) {
        await database.commentMention.createMany({
          data: extracted.mentions.map((username) => ({ commentId: comment.id, username })),
          skipDuplicates: true,
        });
      }
      await database.outboxEvent.create({ data: { topic: 'content.comment.created.v1', aggregateId: comment.id, payload: { commentId: comment.id, postId: comment.postId, authorId, parentCommentId: comment.parentCommentId, mentions: extracted.mentions, idempotencyKey } } });
      return comment;
    });
  }

  async listComments(postId: string, parentCommentId: string | undefined, cursor: string | undefined, limit: number, viewerId?: string): Promise<CommentPage> {
    const key = cursor ? decodeKeysetCursor(cursor) : undefined;
    const rows = await this.prisma.comment.findMany({
      where: { postId, parentCommentId: parentCommentId ?? null, deletedAt: null, ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
      select: {
        id: true,
        postId: true,
        authorId: true,
        parentCommentId: true,
        body: true,
        createdAt: true,
        ...(viewerId ? { _count: { select: { likes: true } }, likes: { where: { userId: viewerId }, select: { userId: true } } } : {}),
      }
    });
    const items = rows.slice(0, limit).map((row) => {
      const typed = row as typeof row & { _count?: { likes: number }; likes?: Array<{ userId: string }> };
      return {
        id: row.id,
        postId: row.postId,
        authorId: row.authorId,
        parentCommentId: row.parentCommentId,
        body: row.body,
        createdAt: row.createdAt,
        ...(typed._count ? { likeCount: typed._count.likes, isLikedByMe: Boolean(typed.likes?.length) } : {}),
      };
    });
    const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: encodeKeysetCursor(last.createdAt, last.id) } : {}) };
  }

  async createPendingAsset(ownerId: string, mediaId: string, objectKey: string, contentType: string): Promise<void> {
    await this.prisma.mediaAsset.create({ data: { id: mediaId, ownerId, objectKey, contentType } });
  }
  async pendingObjectKey(ownerId: string, mediaId: string): Promise<string | null> {
    const asset = await this.prisma.mediaAsset.findFirst({ where: { id: mediaId, ownerId, status: 'PENDING_UPLOAD' }, select: { objectKey: true } });
    return asset?.objectKey ?? null;
  }
  async markReady(ownerId: string, mediaId: string): Promise<void> {
    const asset = await this.prisma.mediaAsset.findFirst({ where: { id: mediaId, ownerId, status: 'PENDING_UPLOAD' }, select: { id: true } });
    if (!asset) throw new Error('MEDIA_NOT_PENDING');
    await this.prisma.mediaAsset.update({ where: { id: mediaId }, data: { status: 'READY' } });
  }
  async createMultipartUpload(ownerId: string, mediaId: string, objectKey: string, contentType: string, uploadId: string, partSize: number, expiresAt: Date): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      await database.mediaAsset.create({ data: { id: mediaId, ownerId, objectKey, contentType } });
      await database.multipartUpload.create({ data: { mediaId, ownerId, storageUploadId: uploadId, partSize, expiresAt } });
    });
  }
  async pendingMultipart(ownerId: string, mediaId: string): Promise<{ objectKey: string; uploadId: string; expiresAt: Date } | null> {
    const upload = await this.prisma.multipartUpload.findFirst({ where: { mediaId, ownerId, completedAt: null }, select: { storageUploadId: true, expiresAt: true, media: { select: { objectKey: true } } } });
    return upload ? { objectKey: upload.media.objectKey, uploadId: upload.storageUploadId, expiresAt: upload.expiresAt } : null;
  }
  async markMultipartComplete(ownerId: string, mediaId: string): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const upload = await database.multipartUpload.findFirst({ where: { mediaId, ownerId, completedAt: null }, select: { mediaId: true } });
      if (!upload) throw new Error('MULTIPART_NOT_PENDING');
      await database.mediaAsset.update({ where: { id: mediaId }, data: { status: 'READY' } });
      await database.multipartUpload.update({ where: { mediaId }, data: { completedAt: new Date() } });
    });
  }

  private async mutatePost(authorId: string, postId: string, idempotencyKey: string, action: PostMutationAction): Promise<void> {
    const mutation = POST_MUTATIONS[action];
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey } } });
      if (prior) { if (prior.postId === postId && prior.action === action) return; throw new IdempotencyConflictError(); }
      const post = await database.post.findFirst({ where: { id: postId, authorId }, select: { id: true, status: true } });
      if (!post) throw new PostNotFoundError();
      await database.post.update({ where: { id: postId }, data: mutation.data() });
      await database.postMutation.create({ data: { authorId, postId, action, idempotencyKey } });
      await database.outboxEvent.create({ data: { topic: mutation.topic, aggregateId: postId, payload: { postId, authorId, idempotencyKey } } });
    });
  }

  unsave(userId: string, postId: string, idempotencyKey: string) { return unsavePostTx(this.prisma, userId, postId, idempotencyKey); }
  listUserGrid(viewerId: string, identifier: string, kind: 'POST' | 'REEL', cursor: string | undefined, limit: number, signer?: MediaUrlSigner) {
    return listUserGridContent(this.prisma, viewerId, identifier, kind, cursor, limit, signer);
  }
  listSaved(viewerId: string, cursor: string | undefined, limit: number, signer?: MediaUrlSigner) {
    return listMySavedGrid(this.prisma, viewerId, cursor, limit, signer);
  }
  listArchived(ownerId: string, cursor: string | undefined, limit: number, signer?: MediaUrlSigner) {
    return listMyArchivedGrid(this.prisma, ownerId, cursor, limit, signer);
  }
  async deletePost(ownerId: string, postId: string) {
    const { orphanKeys } = await deleteOwnPostTx(this.prisma, ownerId, postId);
    if (this.objectDeleter) for (const key of orphanKeys) await this.objectDeleter.deleteObject(key).catch(() => undefined);
  }
  async registerReadyMediaAsset(ownerId: string, objectKey: string, contentType: string) {
    const created = await this.prisma.mediaAsset.create({ data: { ownerId, objectKey, contentType, status: 'READY' }, select: { id: true } });
    return { mediaId: created.id };
  }
  async deleteUnusedMediaAsset(ownerId: string, mediaId: string) {
    const asset = await this.prisma.mediaAsset.findFirst({ where: { id: mediaId, ownerId }, select: { id: true, objectKey: true, _count: { select: { posts: true, stories: true } } } });
    if (asset && asset._count.posts === 0 && asset._count.stories === 0) {
      await this.prisma.mediaAsset.delete({ where: { id: asset.id } }).catch(() => undefined);
      await this.objectDeleter?.deleteObject(asset.objectKey).catch(() => undefined);
    }
  }
}
