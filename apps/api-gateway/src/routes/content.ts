import type { FastifyInstance } from 'fastify';
import {
  collectionItemActionSchema,
  collectionParamsSchema,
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
import { buildCursorQuery, registerProtectedGet, registerProtectedPost } from './helpers.js';

type ContentRouteDeps = {
  contentClient?: ContentServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const UNAVAILABLE = 'CONTENT_SERVICE_UNAVAILABLE';

export const registerContentRoutes = (app: FastifyInstance, { contentClient, accessVerifier }: ContentRouteDeps): void => {
  registerProtectedPost(app, '/v1/media/uploads', createUploadSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/media/uploads/complete', completeUploadSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts', createPostSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories', createStorySchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/like', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/save', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/archive', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/unarchive', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/pin', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/posts/unpin', postActionSchema, contentClient, accessVerifier, UNAVAILABLE);
  registerProtectedPost(app, '/v1/comments', createCommentSchema, contentClient, accessVerifier, UNAVAILABLE);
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
