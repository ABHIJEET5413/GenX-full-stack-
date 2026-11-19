import { PrismaClient, type Prisma } from '@prisma/client';
import type { CommentPage, ContentMediaRepository, ContentRepository, CreateComment, CreatedComment, CreatePost, CreatedPost, PostPage } from './repository.js';
import type { MultipartRepository } from './media.js';
import { IdempotencyConflictError, MediaNotReadyError, ParentCommentInvalidError, PostNotFoundError } from './repository.js';

export class PrismaContentRepository implements ContentRepository, ContentMediaRepository, MultipartRepository {
  constructor(private readonly prisma: PrismaClient) {}
  async isReady(): Promise<boolean> { try { await this.prisma.$queryRaw`SELECT 1`; return true; } catch { return false; } }
  async publish(authorId: string, input: CreatePost): Promise<CreatedPost> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } } });
      if (prior) {
        if (prior.action !== 'PUBLISH') throw new IdempotencyConflictError();
        const existing = await database.post.findFirst({ where: { id: prior.postId, authorId }, select: { id: true, authorId: true, createdAt: true } });
        if (existing) return existing;
        throw new IdempotencyConflictError();
      }
      const assets = await database.mediaAsset.findMany({ where: { id: { in: input.mediaIds }, ownerId: authorId, status: 'READY' }, select: { id: true } });
      if (assets.length !== input.mediaIds.length) throw new MediaNotReadyError();
      const post = await database.post.create({ data: { authorId, caption: input.caption ?? null, location: input.location ?? null }, select: { id: true, authorId: true, createdAt: true } });
      const altText = new Map((input.mediaAltText ?? []).map((item) => [item.mediaId, item.altText]));
      await database.postMedia.createMany({ data: input.mediaIds.map((mediaId, ordinal) => ({ postId: post.id, mediaId, ordinal, altText: altText.get(mediaId) ?? null })) });
      if (input.tags?.length) await database.postTag.createMany({ data: input.tags.map((tag) => ({ postId: post.id, tag })) });
      await database.postMutation.create({ data: { authorId, postId: post.id, action: 'PUBLISH', idempotencyKey: input.idempotencyKey } });
      await database.outboxEvent.create({ data: { topic: 'content.post.published.v1', aggregateId: post.id, payload: { postId: post.id, authorId, mediaIds: input.mediaIds, tags: input.tags ?? [], idempotencyKey: input.idempotencyKey } } });
      return post;
    });
  }
  async listByAuthor(authorId: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.post.findMany({ where: { authorId, status: 'PUBLISHED', ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit + 1, select: { id: true, authorId: true, caption: true, location: true, createdAt: true } });
    const items = rows.slice(0, limit); const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}) };
  }
  async listHomeFeed(viewerId: string, cursor: string | undefined, limit: number): Promise<PostPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.feedItem.findMany({ where: { viewerId, post: { status: 'PUBLISHED' }, ...(key ? { OR: [{ publishedAt: { lt: key.createdAt } }, { publishedAt: key.createdAt, postId: { lt: key.id } }] } : {}) }, orderBy: [{ publishedAt: 'desc' }, { postId: 'desc' }], take: limit + 1, select: { postId: true, publishedAt: true, post: { select: { id: true, authorId: true, caption: true, location: true, createdAt: true } } } });
    const entries = rows.slice(0, limit); const last = entries.at(-1);
    return { items: entries.map((entry) => entry.post), ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.publishedAt.toISOString(), last.postId])).toString('base64url') } : {}) };
  }
  async like(userId: string, postId: string, idempotencyKey: string): Promise<void> {
    await this.engage(userId, postId, idempotencyKey, 'LIKE');
  }
  async save(userId: string, postId: string, idempotencyKey: string): Promise<void> {
    await this.engage(userId, postId, idempotencyKey, 'SAVE');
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
        if (action === 'LIKE') await database.postLike.create({ data: { postId, userId } });
        else await database.postSave.create({ data: { postId, userId } });
        await database.outboxEvent.create({ data: { topic: action === 'LIKE' ? 'content.post.liked.v1' : 'content.post.saved.v1', aggregateId: postId, payload: { postId, userId, idempotencyKey } } });
      }
      await database.postMutation.create({ data: { authorId: userId, postId, action, idempotencyKey } });
    });
  }
  async archive(authorId: string, postId: string, idempotencyKey: string): Promise<void> { await this.mutatePost(authorId, postId, idempotencyKey, 'ARCHIVE'); }
  async pin(authorId: string, postId: string, idempotencyKey: string): Promise<void> { await this.mutatePost(authorId, postId, idempotencyKey, 'PIN'); }
  async createComment(authorId: string, input: CreateComment): Promise<CreatedComment> {
    return this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const existing = await database.comment.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey: input.idempotencyKey } }, select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, createdAt: true } });
      if (existing) return existing;
      const post = await database.post.findUnique({ where: { id: input.postId }, select: { id: true } });
      if (!post) throw new PostNotFoundError();
      if (input.parentCommentId) {
        const parent = await database.comment.findFirst({ where: { id: input.parentCommentId, postId: input.postId }, select: { id: true } });
        if (!parent) throw new ParentCommentInvalidError();
      }
      const comment = await database.comment.create({ data: { postId: input.postId, authorId, parentCommentId: input.parentCommentId ?? null, idempotencyKey: input.idempotencyKey, body: input.body }, select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, createdAt: true } });
      await database.outboxEvent.create({ data: { topic: 'content.comment.created.v1', aggregateId: comment.id, payload: { commentId: comment.id, postId: comment.postId, authorId, parentCommentId: comment.parentCommentId, idempotencyKey: input.idempotencyKey } } });
      return comment;
    });
  }
  async listComments(postId: string, parentCommentId: string | undefined, cursor: string | undefined, limit: number): Promise<CommentPage> {
    const key = cursor ? this.decodeCursor(cursor) : undefined;
    const rows = await this.prisma.comment.findMany({ where: { postId, parentCommentId: parentCommentId ?? null, ...(key ? { OR: [{ createdAt: { lt: key.createdAt } }, { createdAt: key.createdAt, id: { lt: key.id } }] } : {}) }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: limit + 1, select: { id: true, postId: true, authorId: true, parentCommentId: true, body: true, createdAt: true } });
    const items = rows.slice(0, limit); const last = items.at(-1);
    return { items, ...(rows.length > limit && last ? { nextCursor: Buffer.from(JSON.stringify([last.createdAt.toISOString(), last.id])).toString('base64url') } : {}) };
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
  private async mutatePost(authorId: string, postId: string, idempotencyKey: string, action: 'ARCHIVE' | 'PIN'): Promise<void> {
    await this.prisma.$transaction(async (database: Prisma.TransactionClient) => {
      const prior = await database.postMutation.findUnique({ where: { authorId_idempotencyKey: { authorId, idempotencyKey } } });
      if (prior) { if (prior.postId === postId && prior.action === action) return; throw new IdempotencyConflictError(); }
      const post = await database.post.findFirst({ where: { id: postId, authorId }, select: { id: true, status: true } });
      if (!post) throw new PostNotFoundError();
      await database.post.update({ where: { id: postId }, data: action === 'ARCHIVE' ? { status: 'ARCHIVED', pinnedAt: null } : { pinnedAt: new Date() } });
      await database.postMutation.create({ data: { authorId, postId, action, idempotencyKey } });
      await database.outboxEvent.create({ data: { topic: action === 'ARCHIVE' ? 'content.post.archived.v1' : 'content.post.pinned.v1', aggregateId: postId, payload: { postId, authorId, idempotencyKey } } });
    });
  }
  private decodeCursor(cursor: string): { createdAt: Date; id: string } {
    try { const [timestamp, id] = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8')) as unknown[]; if (typeof timestamp !== 'string' || typeof id !== 'string') throw new Error(); const createdAt = new Date(timestamp); if (Number.isNaN(createdAt.valueOf())) throw new Error(); return { createdAt, id }; } catch { throw new Error('INVALID_CURSOR'); }
  }
}
