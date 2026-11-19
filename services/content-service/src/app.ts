import Fastify, { type FastifyInstance } from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { commentListQuerySchema, completeMultipartUploadSchema, completeUploadSchema, contentListQuerySchema, createCommentSchema, createMultipartUploadSchema, createPostSchema, createUploadSchema, feedListQuerySchema, postActionSchema, postParamsSchema } from '@genx/shared-types';
import { IdempotencyConflictError, MediaNotReadyError, ParentCommentInvalidError, PostNotFoundError, type ContentMediaRepository, type ContentRepository } from './repository.js';
import { MediaCompletionService, MediaService, MultipartMediaService } from './media.js';
import type { CacheAsideFeedReader } from './feed.js';

const userIdFrom = (value: string | string[] | undefined): string | undefined => typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;
export const buildApp = ({ repository, media, multipart, completion, feed }: { repository: ContentRepository & ContentMediaRepository; media?: MediaService; multipart?: MultipartMediaService; completion?: MediaCompletionService; feed?: CacheAsideFeedReader }): FastifyInstance => {
  const app = Fastify({ logger: true, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler); app.setSerializerCompiler(serializerCompiler);
  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_request, reply) => (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));
  app.post('/v1/media/uploads', { schema: { body: createUploadSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!media) return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE', message: 'Object storage signer is not configured' });
    try { return reply.code(201).send(await media.createUpload(ownerId, createUploadSchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'MEDIA_STORAGE_UNAVAILABLE' }); }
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
    try { return reply.code(201).send(await repository.publish(authorId, createPostSchema.parse(request.body))); }
    catch (error: unknown) { if (error instanceof MediaNotReadyError) return reply.code(409).send({ code: 'MEDIA_NOT_READY' }); return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.get('/v1/posts/me', { schema: { querystring: contentListQuerySchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = contentListQuerySchema.parse(request.query);
    try { return await repository.listByAuthor(authorId, query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' }); }
  });
  app.get('/v1/feed', { schema: { querystring: feedListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!feed) return reply.code(503).send({ code: 'FEED_READ_MODEL_DISABLED' });
    const query = feedListQuerySchema.parse(request.query);
    try { return await feed.list(viewerId, query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'FEED_READ_MODEL_UNAVAILABLE' }); }
  });
  app.post('/v1/comments', { schema: { body: createCommentSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createComment(authorId, createCommentSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof ParentCommentInvalidError) return reply.code(422).send({ code: 'INVALID_PARENT_COMMENT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  app.get('/v1/posts/:postId/comments', { schema: { params: postParamsSchema, querystring: commentListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = postParamsSchema.parse(request.params); const query = commentListQuerySchema.parse(request.query);
    try { return await repository.listComments(params.postId, query.parentCommentId, query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' }); }
  });
  const engagementRoute = (path: string, action: (userId: string, postId: string, idempotencyKey: string) => Promise<void>) => app.post(path, { schema: { body: postActionSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = postActionSchema.parse(request.body);
    try { await action(userId, input.postId, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) {
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  engagementRoute('/v1/posts/like', repository.like.bind(repository));
  engagementRoute('/v1/posts/save', repository.save.bind(repository));
  const lifecycleRoute = (path: string, action: (authorId: string, postId: string, idempotencyKey: string) => Promise<void>) => app.post(path, { schema: { body: postActionSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const input = postActionSchema.parse(request.body);
    try { await action(authorId, input.postId, input.idempotencyKey); return reply.code(204).send(); }
    catch (error: unknown) {
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
  lifecycleRoute('/v1/posts/archive', repository.archive.bind(repository));
  lifecycleRoute('/v1/posts/pin', repository.pin.bind(repository));
  return app;
};
