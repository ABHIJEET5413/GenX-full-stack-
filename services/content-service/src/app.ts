import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  collectionItemActionSchema,
  collectionParamsSchema,
  commentLikeSchema,
  commentListQuerySchema,
  completeMultipartUploadSchema,
  completeUploadSchema,
  contentListQuerySchema,
  createCollectionSchema,
  createCommentSchema,
  createMultipartUploadSchema,
  createPostSchema,
  createUploadSchema,
  dmUploadInitSchema,
  feedListQuerySchema,
  postActionSchema,
  postParamsSchema,
  updatePostSchema
} from '@genx/shared-types';
import { CommentNotFoundError, IdempotencyConflictError, MediaNotReadyError, ParentCommentInvalidError, PostNotFoundError, type ContentMediaRepository, type ContentRepository, type PostPage, type PostSummary } from './repository.js';
import { MediaCompletionService, MediaService, MultipartMediaService } from './media.js';
import type { CacheAsideFeedReader } from './feed.js';
import type { StoryRepository } from './stories.js';
import { CollectionNotFoundError, type CollectionRepository } from './collections.js';
import type { DiscoveryRepository } from './discovery.js';
import { registerStoryRoutes } from './routes/stories.js';
import { registerDiscoveryRoutes } from './routes/discovery.js';
import { PostForbiddenError, PrivateGridForbiddenError } from './profile-content.js';
import { registerProfileContentRoutes } from './routes-profile-content.js';
import type { PrismaClient } from './generated/prisma/index.js';
import { registerV2CommentRoutes } from './routes/comments.js';

const userIdFrom = (value: string | string[] | undefined): string | undefined => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;
type MediaUrlSigner = { createDownload(objectKey: string): string };
const presentPost = <T extends PostSummary>(post: T, signer?: MediaUrlSigner) => ({
  ...post,
  media: post.media.map((media) => ({
    contentType: media.contentType,
    altText: media.altText,
    ...(media.aspectRatio !== undefined ? { aspectRatio: media.aspectRatio } : {}),
    ...(media.filterName !== undefined ? { filterName: media.filterName } : {}),
    ...(media.coverFrameMs !== undefined ? { coverFrameMs: media.coverFrameMs } : {}),
    ...(media.trimStartMs !== undefined ? { trimStartMs: media.trimStartMs } : {}),
    ...(media.trimEndMs !== undefined ? { trimEndMs: media.trimEndMs } : {}),
    ...(media.taggedUsers !== undefined ? { taggedUsers: media.taggedUsers } : {}),
    ...(signer ? { url: signer.createDownload(media.objectKey) } : {}),
  })),
});
const presentPage = (page: PostPage, signer?: MediaUrlSigner) => ({ ...page, items: page.items.map((post) => presentPost(post, signer)) });

export type AppDependencies = {
  repository: ContentRepository & ContentMediaRepository;
  prisma?: PrismaClient | undefined;
  media?: MediaService | undefined;
  multipart?: MultipartMediaService | undefined;
  completion?: MediaCompletionService | undefined;
  feed?: CacheAsideFeedReader | undefined;
  mediaUrls?: MediaUrlSigner | undefined;
  stories?: StoryRepository | undefined;
  collections?: CollectionRepository | undefined;
  discovery?: DiscoveryRepository | undefined;
};

export const buildApp = ({ repository, prisma, media, multipart, completion, feed, mediaUrls, stories, collections, discovery }: AppDependencies): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler); app.setSerializerCompiler(serializerCompiler);

  const anonymousPublicPrefixes = ['/v1/feed', '/v1/explore', '/explore/trending', '/v1/reels', '/v1/hashtags', '/v1/posts/', '/v2/posts/', '/health/'];
  app.addHook('onRequest', async (request, reply) => {
    if (request.headers['x-genx-account-type'] !== 'ANONYMOUS') return;
    const path = request.url.split('?')[0] ?? '';
    const blockedPostSubroute = path === '/v1/posts/me' || path.endsWith('/comments');
    const allowed =
      request.method === 'GET' &&
      !blockedPostSubroute &&
      anonymousPublicPrefixes.some((prefix) => path === prefix || path.startsWith(prefix));
    if (!allowed) {
      return reply.code(403).send({ code: 'NORMAL_ACCOUNT_REQUIRED', message: 'Complete your account to unlock this feature.' });
    }
  });

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) => (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/media/uploads', { schema: { body: createUploadSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!media) return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE', message: 'Object storage signer is not configured' });
    try { return reply.code(201).send(await media.createUpload(ownerId, createUploadSchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' }); }
  });
  app.post('/v1/media/dm-uploads', { schema: { body: dmUploadInitSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!media) return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE', message: 'Object storage signer is not configured' });
    const parsed = dmUploadInitSchema.parse(request.body);
    const ext = parsed.filename.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '').slice(0, 8) || 'bin';
    const randomFilename = `${crypto.randomUUID()}.${ext}`;
    try {
      return reply.code(201).send(await media.createUpload(ownerId, {
        filename: randomFilename,
        contentType: parsed.contentType,
        contentLength: parsed.contentLength,
      }));
    } catch {
      return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' });
    }
  });
  app.post('/v1/media/uploads/multipart', { schema: { body: createMultipartUploadSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!multipart) return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' });
    try { return reply.code(201).send(await multipart.createUpload(ownerId, createMultipartUploadSchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' }); }
  });
  app.post('/v1/media/uploads/multipart/complete', { schema: { body: completeMultipartUploadSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!multipart) return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' });
    try { return await multipart.completeUpload(ownerId, completeMultipartUploadSchema.parse(request.body)) ? reply.code(204).send() : reply.code(409).send({ code: 'MULTIPART_NOT_PENDING' }); }
    catch { return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' }); }
  });
  app.post('/v1/media/uploads/complete', { schema: { body: completeUploadSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!completion) return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' });
    try { return await completion.completeUpload(ownerId, completeUploadSchema.parse(request.body).mediaId) ? reply.code(204).send() : reply.code(409).send({ code: 'MEDIA_NOT_UPLOADED' }); }
    catch { return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' }); }
  });

  app.post('/v1/posts', { schema: { body: createPostSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      const created = await repository.publish(authorId, createPostSchema.parse(request.body));
      discovery?.invalidateTrendingCache?.();
      return reply.code(201).send(created);
    }
    catch (error: unknown) {
      if (error instanceof MediaNotReadyError) return reply.code(409).send({ code: 'MEDIA_NOT_READY' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  registerStoryRoutes(app, stories, mediaUrls);
  registerDiscoveryRoutes(app, discovery, mediaUrls);
  registerProfileContentRoutes(app, repository, mediaUrls);
  if (prisma) {
    registerV2CommentRoutes(app, prisma, mediaUrls, () => discovery?.invalidateTrendingCache?.());
  }
  app.get('/v1/posts/me', { schema: { querystring: contentListQuerySchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = contentListQuerySchema.parse(request.query);
    try { return presentPage(await repository.listByAuthor(authorId, query.cursor, query.limit), mediaUrls); }
    catch { return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.get('/v1/posts/:postId', { schema: { params: postParamsSchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.getPost) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const params = postParamsSchema.parse(request.params);
    try {
      await repository.checkPostAccess?.(viewerId, params.postId);
      const post = await repository.getPost(params.postId, viewerId);
      if (!post || (post.status !== 'PUBLISHED' && post.authorId !== viewerId)) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      return presentPost(post, mediaUrls);
    } catch (error: unknown) {
      if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  app.patch('/v1/posts/:postId', { schema: { params: postParamsSchema, body: updatePostSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.updatePost) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const params = postParamsSchema.parse(request.params);
    const body = updatePostSchema.parse(request.body);
    try {
      const updated = await repository.updatePost(authorId, params.postId, body);
      discovery?.invalidateTrendingCache?.();
      return updated;
    } catch (error: unknown) {
      if (error instanceof PostForbiddenError) return reply.code(403).send({ code: 'FORBIDDEN', message: error.message });
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  app.get('/v1/feed', { schema: { querystring: feedListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = feedListQuerySchema.parse(request.query);
    if (request.headers['x-genx-account-type'] === 'ANONYMOUS') {
      try {
        if (repository.listPublicFeed) {
          return presentPage(await repository.listPublicFeed(query.cursor, query.limit), mediaUrls);
        }
        if (discovery) {
          return presentPage(await discovery.listExplore(viewerId, undefined, query.cursor, query.limit), mediaUrls);
        }
      } catch {
        return reply.code(503).send({ code: 'FEED_READ_MODEL_UNAVAILABLE' });
      }
    }
    if (!feed) return reply.code(503).send({ code: 'FEED_READ_MODEL_DISABLED' });
    try { return presentPage(await feed.list(viewerId, query.cursor, query.limit), mediaUrls); }
    catch { return reply.code(503).send({ code: 'FEED_READ_MODEL_UNAVAILABLE' }); }
  });
  app.post('/v1/comments', { schema: { body: createCommentSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = createCommentSchema.parse(request.body);
    try {
      await repository.checkPostAccess?.(authorId, input.postId);
      const created = await repository.createComment(authorId, input);
      discovery?.invalidateTrendingCache?.();
      return reply.code(201).send(created);
    }
    catch (error: unknown) {
      if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof ParentCommentInvalidError) return reply.code(422).send({ code: 'INVALID_PARENT_COMMENT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  app.get('/v1/posts/:postId/comments', { schema: { params: postParamsSchema, querystring: commentListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = postParamsSchema.parse(request.params); const query = commentListQuerySchema.parse(request.query);
    try {
      await repository.checkPostAccess?.(viewerId, params.postId);
      return await repository.listComments(params.postId, query.parentCommentId, query.cursor, query.limit, viewerId);
    } catch (error: unknown) {
      if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  const postActionRoute = (path: string, action?: (userId: string, postId: string, idempotencyKey: string) => Promise<void>) =>
    app.post(path, { schema: { body: postActionSchema } }, async (request, reply) => {
      const userId = userIdFrom(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!action) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      const input = postActionSchema.parse(request.body);
      try {
        if (path === '/v1/posts/like' || path === '/v1/posts/unlike' || path === '/v1/posts/save') {
          await repository.checkPostAccess?.(userId, input.postId);
        }
        await action(userId, input.postId, input.idempotencyKey);
        if (path === '/v1/posts/like' || path === '/v1/posts/unlike' || path === '/v1/posts/save') discovery?.invalidateTrendingCache?.();
        return reply.code(204).send();
      }
      catch (error: unknown) {
        if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
        if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
        if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
        return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      }
    });
  postActionRoute('/v1/posts/like', repository.like.bind(repository));
  postActionRoute('/v1/posts/unlike', repository.unlike?.bind(repository));
  postActionRoute('/v1/posts/save', repository.save.bind(repository));
  postActionRoute('/v1/posts/archive', repository.archive.bind(repository));
  postActionRoute('/v1/posts/unarchive', repository.unarchive?.bind(repository));
  postActionRoute('/v1/posts/pin', repository.pin.bind(repository));
  postActionRoute('/v1/posts/unpin', repository.unpin?.bind(repository));

  const commentActionRoute = (path: string, action?: (userId: string, commentId: string, idempotencyKey: string) => Promise<void>) =>
    app.post(path, { schema: { body: commentLikeSchema } }, async (request, reply) => {
      const userId = userIdFrom(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!action) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      const input = commentLikeSchema.parse(request.body);
      try {
        await repository.checkCommentPostAccess?.(userId, input.commentId);
        await action(userId, input.commentId, input.idempotencyKey);
        return reply.code(204).send();
      } catch (error: unknown) {
        if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
        if (error instanceof PostNotFoundError || error instanceof CommentNotFoundError) return reply.code(404).send({ code: 'COMMENT_NOT_FOUND' });
        return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      }
    });
  commentActionRoute('/v1/comments/like', repository.likeComment?.bind(repository));
  commentActionRoute('/v1/comments/unlike', repository.unlikeComment?.bind(repository));

  app.post('/v1/collections', { schema: { body: createCollectionSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!collections) return reply.code(503).send({ code: 'COLLECTION_SERVICE_UNAVAILABLE' });
    try { return reply.code(201).send(await collections.createCollection(ownerId, createCollectionSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  app.get('/v1/collections', { schema: { querystring: contentListQuerySchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!collections) return reply.code(503).send({ code: 'COLLECTION_SERVICE_UNAVAILABLE' });
    const query = contentListQuerySchema.parse(request.query);
    try { return await collections.listCollections(ownerId, query.cursor, query.limit); }
    catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  const collectionItemRoute = (path: string, mode: 'add' | 'remove') =>
    app.post(path, { schema: { body: collectionItemActionSchema } }, async (request, reply) => {
      const ownerId = userIdFrom(request.headers['x-genx-user-id']);
      if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!collections) return reply.code(503).send({ code: 'COLLECTION_SERVICE_UNAVAILABLE' });
      const input = collectionItemActionSchema.parse(request.body);
      try {
        if (mode === 'add') await collections.addItem(ownerId, input.collectionId, input.postId, input.idempotencyKey);
        else await collections.removeItem(ownerId, input.collectionId, input.postId, input.idempotencyKey);
        return reply.code(204).send();
      } catch (error: unknown) {
        if (error instanceof CollectionNotFoundError) return reply.code(404).send({ code: 'COLLECTION_NOT_FOUND' });
        if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
        if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
        return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      }
    });
  collectionItemRoute('/v1/collections/items', 'add');
  collectionItemRoute('/v1/collections/items/remove', 'remove');
  app.get('/v1/collections/:collectionId/items', { schema: { params: collectionParamsSchema, querystring: contentListQuerySchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!collections) return reply.code(503).send({ code: 'COLLECTION_SERVICE_UNAVAILABLE' });
    const params = collectionParamsSchema.parse(request.params); const query = contentListQuerySchema.parse(request.query);
    try { return presentPage(await collections.listItems(ownerId, params.collectionId, query.cursor, query.limit), mediaUrls); }
    catch (error: unknown) {
      if (error instanceof CollectionNotFoundError) return reply.code(404).send({ code: 'COLLECTION_NOT_FOUND' });
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  return app;
};
