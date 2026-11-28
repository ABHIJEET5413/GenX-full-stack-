import type { FastifyInstance } from 'fastify';
import {
  collectionItemActionSchema,
  collectionParamsSchema,
  commentLikeSchema,
  commentListQuerySchema,
  completeUploadSchema,
  contentListQuerySchema,
  createCollectionSchema,
  createCommentSchema,
  createPostSchema,
  createStorySchema,
  createUploadSchema,
  feedListQuerySchema,
  postActionSchema,
  postParamsSchema
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ContentServiceClient } from '../content-client.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import { emitNotificationEvent } from './notifications-gw.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, requireNormalUser } from './helpers.js';

type ContentRouteDeps = {
  contentClient?: ContentServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const UNAVAILABLE = 'CONTENT_SERVICE_UNAVAILABLE';

export const registerContentRoutes = (app: FastifyInstance, { contentClient, messagingClient, accessVerifier }: ContentRouteDeps): void => {
  registerProtectedPost(app, '/v1/media/uploads', createUploadSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/media/uploads/complete', completeUploadSchema, contentClient, accessVerifier, UNAVAILABLE);

  app.post('/v1/posts', { schema: { body: createPostSchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = createPostSchema.parse(request.body);
    try {
      const result = await contentClient.request('/v1/posts', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300 && typeof result.body === 'object' && result.body !== null) {
        const created = result.body as { id?: string; status?: string };
        if (created.id && created.status !== 'SCHEDULED' && input.caption?.includes('@')) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'MENTION',
            recipientId: identity.userId,
            actorId: identity.userId,
            postId: created.id,
            previewText: input.caption.slice(0, 120),
          });
        }
      }
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id }); }
  });

  registerProtectedPost(app, '/v1/stories', createStorySchema, contentClient, accessVerifier, UNAVAILABLE);

  const notifiedPostAction = (
    path: string,
    kind: 'LIKE_POST' | 'UNLIKE_POST',
  ) => {
    app.post(path, { schema: { body: postActionSchema } }, async (request, reply) => {
      if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const input = postActionSchema.parse(request.body);
      try {
        const result = await contentClient.request(path, identity.userId, request.id, input);
        if (result.status >= 200 && result.status < 300) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind,
            recipientId: identity.userId,
            actorId: identity.userId,
            postId: input.postId,
          });
        }
        return reply.code(result.status).send(result.body);
      } catch { return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id }); }
    });
  };
  notifiedPostAction('/v1/posts/like', 'LIKE_POST');
  notifiedPostAction('/v1/posts/unlike', 'UNLIKE_POST');

  registerProtectedPost(app, '/v1/posts/save', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/archive', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/unarchive', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/pin', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/unpin', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);

  app.post('/v1/comments', { schema: { body: createCommentSchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = createCommentSchema.parse(request.body);
    try {
      const result = await contentClient.request('/v1/comments', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300 && typeof result.body === 'object' && result.body !== null) {
        const created = result.body as { id?: string; postId?: string; body?: string };
        if (created.id && created.postId) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind: 'COMMENT',
            recipientId: identity.userId,
            actorId: identity.userId,
            postId: created.postId,
            commentId: created.id,
            previewText: (created.body ?? input.body).slice(0, 120),
          });
        }
      }
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id }); }
  });

  const notifiedCommentLike = (path: string, kind: 'LIKE_COMMENT' | 'UNLIKE_COMMENT') => {
    app.post(path, { schema: { body: commentLikeSchema } }, async (request, reply) => {
      if (!contentClient || !accessVerifier) return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const input = commentLikeSchema.parse(request.body);
      try {
        const result = await contentClient.request(path, identity.userId, request.id, input);
        if (result.status >= 200 && result.status < 300) {
          await emitNotificationEvent(messagingClient, identity.userId, request.id, {
            kind,
            recipientId: identity.userId,
            actorId: identity.userId,
            commentId: input.commentId,
          });
        }
        return reply.code(result.status).send(result.body);
      } catch { return reply.code(503).send({ code: UNAVAILABLE, requestId: request.id }); }
    });
  };
  notifiedCommentLike('/v1/comments/like', 'LIKE_COMMENT');
  notifiedCommentLike('/v1/comments/unlike', 'UNLIKE_COMMENT');
  registerProtectedPost(app, '/v1/collections', createCollectionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/collections/items', collectionItemActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/collections/items/remove', collectionItemActionSchema, contentClient, accessVerifier, UNAVAILABLE);

  registerProtectedGet(
    app,
    '/v1/posts/me',
    contentClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const query = new URLSearchParams(request.query as Record<string, string>).toString();
      return query ? `/v1/posts/me?${query}` : '/v1/posts/me';
    }
  );

  registerProtectedGet(
    app,
    '/v1/posts/:postId',
    contentClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/posts/${encodeURIComponent(postParamsSchema.parse(request.params).postId)}`,
    { params: postParamsSchema },
    { allowAnonymous: true }
  );

  registerProtectedGet(
    app,
    '/v1/feed',
    contentClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/feed?${buildCursorQuery(feedListQuerySchema.parse(request.query))}`,
    { querystring: feedListQuerySchema },
    { allowAnonymous: true }
  );

  registerProtectedGet(
    app,
    '/v1/posts/:postId/comments',
    contentClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const params = postParamsSchema.parse(request.params);
      const input = commentListQuerySchema.parse(request.query);
      const search = new URLSearchParams({ limit: String(input.limit) });
      if (input.cursor) search.set('cursor', input.cursor);
      if (input.parentCommentId) search.set('parentCommentId', input.parentCommentId);
      const query = search.toString();
      return `/v1/posts/${encodeURIComponent(params.postId)}/comments${query ? `?${query}` : ''}`;
    },
    { params: postParamsSchema, querystring: commentListQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/collections',
    contentClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => `/v1/collections?${buildCursorQuery(contentListQuerySchema.parse(request.query))}`,
    { querystring: contentListQuerySchema }
  );

  registerProtectedGet(
    app,
    '/v1/collections/:collectionId/items',
    contentClient,
    accessVerifier,
    UNAVAILABLE,
    (request) => {
      const params = collectionParamsSchema.parse(request.params);
      const query = buildCursorQuery(contentListQuerySchema.parse(request.query));
      return `/v1/collections/${encodeURIComponent(params.collectionId)}/items?${query}`;
    },
    { params: collectionParamsSchema, querystring: contentListQuerySchema }
  );
};
