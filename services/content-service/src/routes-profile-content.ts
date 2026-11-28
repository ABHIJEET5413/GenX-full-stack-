import { randomUUID } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  postActionSchema,
  postParamsSchema,
  profileFeedGridQuerySchema,
  profileUsernameParamSchema,
} from '@genx/shared-types';
import { IdempotencyConflictError, PostNotFoundError, type ContentRepository } from './repository.js';
import { PostForbiddenError, PrivateGridForbiddenError, type MediaUrlSigner } from './profile-content.js';

const userIdFrom = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const registerAvatarMediaSchema = z
  .object({
    objectKey: z.string().trim().min(1).max(512),
    contentType: z.string().trim().min(1).max(64),
  })
  .strict();

export const registerProfileContentRoutes = (
  app: FastifyInstance,
  repository: ContentRepository & {
    listUserGrid?: (viewerId: string, identifier: string, kind: 'POST' | 'REEL', cursor: string | undefined, limit: number, signer?: MediaUrlSigner) => Promise<unknown>;
    unsave?: (userId: string, postId: string, idempotencyKey: string) => Promise<void>;
    listSaved?: (viewerId: string, cursor: string | undefined, limit: number, signer?: MediaUrlSigner) => Promise<unknown>;
    listArchived?: (ownerId: string, cursor: string | undefined, limit: number, signer?: MediaUrlSigner) => Promise<unknown>;
    deletePost?: (ownerId: string, postId: string) => Promise<void>;
    registerReadyMediaAsset?: (ownerId: string, objectKey: string, contentType: string) => Promise<{ mediaId: string }>;
    deleteUnusedMediaAsset?: (ownerId: string, mediaId: string) => Promise<void>;
  },
  mediaUrls?: MediaUrlSigner,
): void => {
  const userGridRoute = (kind: 'POST' | 'REEL', suffix: string) =>
    app.get(`/v1/users/:username/${suffix}`, {
      schema: { params: profileUsernameParamSchema, querystring: profileFeedGridQuerySchema },
    }, async (request, reply) => {
      const viewerId = userIdFrom(request.headers['x-genx-user-id']);
      if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!repository.listUserGrid) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      const { username } = profileUsernameParamSchema.parse(request.params);
      const query = profileFeedGridQuerySchema.parse(request.query);
      try {
        const page = await repository.listUserGrid(viewerId, username, kind, query.cursor, query.limit, mediaUrls);
        if (!page) return reply.code(404).send({ code: 'PROFILE_UNAVAILABLE' });
        return page;
      } catch (error: unknown) {
        if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', items: [] });
        if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
        return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
      }
    });

  userGridRoute('POST', 'posts');
  userGridRoute('REEL', 'reels');

  app.post('/v1/posts/:postId/save', { schema: { params: postParamsSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { postId } = postParamsSchema.parse(request.params);
    const idempotencyKey = typeof request.headers['idempotency-key'] === 'string' ? request.headers['idempotency-key'] : randomUUID();
    try {
      await repository.checkPostAccess?.(userId, postId);
      await repository.save(userId, postId, idempotencyKey);
      return reply.code(204).send();
    } catch (error: unknown) {
      if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.delete('/v1/posts/:postId/save', { schema: { params: postParamsSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.unsave) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const { postId } = postParamsSchema.parse(request.params);
    const idempotencyKey = typeof request.headers['idempotency-key'] === 'string' ? request.headers['idempotency-key'] : randomUUID();
    try {
      await repository.unsave(userId, postId, idempotencyKey);
      return reply.code(204).send();
    } catch (error: unknown) {
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/posts/unsave', { schema: { body: postActionSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.unsave) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const input = postActionSchema.parse(request.body);
    try {
      await repository.unsave(userId, input.postId, input.idempotencyKey);
      return reply.code(204).send();
    } catch (error: unknown) {
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/me/saved', { schema: { querystring: profileFeedGridQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.listSaved) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const query = profileFeedGridQuerySchema.parse(request.query);
    try {
      return await repository.listSaved(viewerId, query.cursor, query.limit, mediaUrls);
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/me/archive', { schema: { querystring: profileFeedGridQuerySchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.listArchived) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const query = profileFeedGridQuerySchema.parse(request.query);
    try {
      return await repository.listArchived(ownerId, query.cursor, query.limit, mediaUrls);
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.delete('/v1/posts/:postId', { schema: { params: postParamsSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.deletePost) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const { postId } = postParamsSchema.parse(request.params);
    try {
      await repository.deletePost(ownerId, postId);
      return reply.code(204).send();
    } catch (error: unknown) {
      if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      if (error instanceof PostForbiddenError) return reply.code(403).send({ code: 'POST_FORBIDDEN' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/internal/media/ready-asset', { schema: { body: registerAvatarMediaSchema } }, async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.registerReadyMediaAsset) return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    const input = registerAvatarMediaSchema.parse(request.body);
    return reply.code(201).send(await repository.registerReadyMediaAsset(ownerId, input.objectKey, input.contentType));
  });

  app.delete('/v1/internal/media/:mediaId', async (request, reply) => {
    const ownerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!ownerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.deleteUnusedMediaAsset) return reply.code(204).send();
    const { mediaId } = request.params as { mediaId: string };
    await repository.deleteUnusedMediaAsset(ownerId, mediaId);
    return reply.code(204).send();
  });
};
