import type { FastifyInstance, FastifyReply } from 'fastify';
import { z } from 'zod';
import {
  commentListQuerySchema,
  commentParamsSchema,
  contentListQuerySchema,
  postCreateCommentBodySchema,
  postParamsSchema,
} from '@genx/shared-types';
import type { PrismaClient } from '../generated/prisma/index.js';
import {
  getEnrichedPostV2,
  validateAndIncrementShareCount,
} from '../comment-authors.js';
import {
  CommentForbiddenError,
  CommentRateLimitError,
  CommentsDisabledError,
  createCommentV2,
  deleteCommentV2,
  InMemoryCommentLimiter,
  listCommentRepliesV2,
  listPostCommentsV2,
  setCommentLikeV2,
} from '../comment-queries.js';
import { PrivateGridForbiddenError, type MediaUrlSigner } from '../profile-content.js';
import { CommentNotFoundError, ParentCommentInvalidError, PostNotFoundError } from '../repository.js';

const userIdFrom = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const handleCommentRouteError = (error: unknown, reply: FastifyReply) => {
  if (error instanceof CommentRateLimitError) {
    reply.header('retry-after', String(error.retryAfterSeconds));
    return reply.code(429).send({ code: 'RATE_LIMITED', message: error.message });
  }
  if (error instanceof PrivateGridForbiddenError) return reply.code(403).send({ code: 'PRIVATE_ACCOUNT', message: error.message });
  if (error instanceof CommentsDisabledError) return reply.code(403).send({ code: 'COMMENTS_DISABLED', message: error.message });
  if (error instanceof CommentForbiddenError) return reply.code(403).send({ code: 'FORBIDDEN', message: error.message });
  if (error instanceof PostNotFoundError) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
  if (error instanceof CommentNotFoundError) return reply.code(404).send({ code: 'COMMENT_NOT_FOUND' });
  if (error instanceof ParentCommentInvalidError) return reply.code(422).send({ code: 'INVALID_PARENT_COMMENT' });
  if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
  return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
};

const shareCountBodySchema = z.object({ recipientCount: z.number().int().min(1).max(15).default(1) }).strict();

export const registerV2CommentRoutes = (
  app: FastifyInstance,
  prisma: PrismaClient,
  mediaUrls?: MediaUrlSigner,
  onInvalidateDiscovery?: () => void,
): void => {
  const limiter = new InMemoryCommentLimiter();

  app.get('/v2/posts/:postId', { schema: { params: postParamsSchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { postId } = postParamsSchema.parse(request.params);
    try {
      const post = await getEnrichedPostV2(prisma, postId, viewerId, mediaUrls);
      if (!post) return reply.code(404).send({ code: 'POST_NOT_FOUND' });
      return post;
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.post('/v2/posts/:postId/comments', { schema: { params: postParamsSchema, body: postCreateCommentBodySchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { postId } = postParamsSchema.parse(request.params);
    const body = postCreateCommentBodySchema.parse(request.body);
    try {
      const created = await createCommentV2(prisma, authorId, { postId, ...body }, mediaUrls, limiter);
      onInvalidateDiscovery?.();
      return reply.code(201).send(created);
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.get('/v2/posts/:postId/comments', { schema: { params: postParamsSchema, querystring: commentListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { postId } = postParamsSchema.parse(request.params);
    const query = commentListQuerySchema.parse(request.query);
    try {
      return await listPostCommentsV2(
        prisma,
        postId,
        viewerId,
        { parentCommentId: query.parentCommentId ?? query.parentId, cursor: query.cursor, limit: query.limit },
        mediaUrls,
      );
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.get('/v2/comments/:commentId/replies', { schema: { params: commentParamsSchema, querystring: contentListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { commentId } = commentParamsSchema.parse(request.params);
    const query = contentListQuerySchema.parse(request.query);
    try {
      return await listCommentRepliesV2(prisma, commentId, viewerId, query, mediaUrls);
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.delete('/v2/comments/:commentId', { schema: { params: commentParamsSchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { commentId } = commentParamsSchema.parse(request.params);
    try {
      const deleted = await deleteCommentV2(prisma, viewerId, commentId);
      onInvalidateDiscovery?.();
      return deleted;
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.post('/v2/comments/:commentId/like', { schema: { params: commentParamsSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { commentId } = commentParamsSchema.parse(request.params);
    try {
      return await setCommentLikeV2(prisma, userId, commentId, true);
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.delete('/v2/comments/:commentId/like', { schema: { params: commentParamsSchema } }, async (request, reply) => {
    const userId = userIdFrom(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { commentId } = commentParamsSchema.parse(request.params);
    try {
      return await setCommentLikeV2(prisma, userId, commentId, false);
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });

  app.post('/internal/posts/:postId/share-count', { schema: { params: postParamsSchema, body: shareCountBodySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { postId } = postParamsSchema.parse(request.params);
    const { recipientCount } = shareCountBodySchema.parse(request.body);
    try {
      return await validateAndIncrementShareCount(prisma, viewerId, postId, recipientCount);
    } catch (error: unknown) {
      return handleCommentRouteError(error, reply);
    }
  });
};
