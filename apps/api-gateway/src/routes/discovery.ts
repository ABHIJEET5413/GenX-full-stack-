import type { FastifyInstance } from 'fastify';
import {
  autocompleteQuerySchema,
  createHighlightSchema,
  createReelSchema,
  exploreNearbyQuerySchema,
  exploreQuerySchema,
  exploreTrendingQuerySchema,
  hashtagParamsSchema,
  highlightItemActionSchema,
  highlightListQuerySchema,
  reelListQuerySchema,
  reelViewSchema,
  searchQuerySchema,
  storyFeedQuerySchema,
  storyParamsSchema,
  storyPollCreateSchema,
  storyPollVoteSchema,
  storyQuestionAnswerSchema,
  storyQuestionCreateSchema,
  storyReactionSchema,
  storyReplySchema,
  storyViewActionSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { AuthServiceClient } from '../auth-client.js';
import type { ContentServiceClient } from '../content-client.js';
import type { MessagingServiceClient } from '../messaging-client.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import type { SearchServiceClient } from '../search-client.js';
import type { UserServiceClient } from '../user-client.js';
import { emitNotificationEvent } from './notifications-gw.js';
import {
  buildCursorQuery,
  registerProtectedGet,
  registerProtectedPost,
  requireNormalUser,
  requirePublicPostViewer,
} from './helpers.js';

type MediaUrlSigner = { createDownload(objectKey: string): string };

type DiscoveryRouteDeps = {
  contentClient?: ContentServiceClient | undefined;
  userClient?: UserServiceClient | undefined;
  searchClient?: SearchServiceClient | undefined;
  authClient?: AuthServiceClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
  mediaUrlSigner?: MediaUrlSigner | undefined;
};

const CONTENT_UNAVAILABLE = 'CONTENT_SERVICE_UNAVAILABLE';
const SEARCH_UNAVAILABLE = 'SEARCH_SERVICE_UNAVAILABLE';
const SEARCH_RATE_MAX = 30;
const SEARCH_RATE_WINDOW_MS = 60_000;

const extractUserIds = (body: unknown): string[] => {
  if (!body || typeof body !== 'object' || !Array.isArray((body as { items?: unknown }).items)) return [];
  return (body as { items: Array<{ userId?: unknown }> }).items
    .map((item) => item.userId)
    .filter((id): id is string => typeof id === 'string');
};

const storyContextHeaders = async (
  userClient: UserServiceClient | undefined,
  userId: string,
  requestId: string
): Promise<Record<string, string>> => {
  if (!userClient) return {};
  const [followingRes, closeFriendsRes] = await Promise.allSettled([
    userClient.get('/v1/relationships/following?limit=50', userId, requestId),
    userClient.get('/v1/relationships/preferences?preference=CLOSE_FRIEND&limit=50', userId, requestId),
  ]);
  const headers: Record<string, string> = {};
  if (followingRes.status === 'fulfilled' && followingRes.value.status === 200) {
    const ids = extractUserIds(followingRes.value.body);
    if (ids.length) headers['x-genx-following'] = ids.join(',');
  }
  if (closeFriendsRes.status === 'fulfilled' && closeFriendsRes.value.status === 200) {
    const ids = extractUserIds(closeFriendsRes.value.body);
    if (ids.length) headers['x-genx-close-friends'] = ids.join(',');
  }
  return headers;
};

export const registerDiscoveryRoutes = (
  app: FastifyInstance,
  { contentClient, userClient, searchClient, authClient, messagingClient, accessVerifier, mediaUrlSigner }: DiscoveryRouteDeps
): void => {
  app.get('/v1/stories/feed', { schema: { querystring: storyFeedQuerySchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const query = buildCursorQuery(storyFeedQuerySchema.parse(request.query));
    const extraHeaders = await storyContextHeaders(userClient, identity.userId, request.id);
    try {
      const result = await contentClient.get(`/v1/stories/feed?${query}`, identity.userId, request.id, extraHeaders);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id }); }
  });

  app.get('/v1/stories/:storyId', { schema: { params: storyParamsSchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const params = storyParamsSchema.parse(request.params);
    const extraHeaders = await storyContextHeaders(userClient, identity.userId, request.id);
    try {
      const result = await contentClient.get(`/v1/stories/${encodeURIComponent(params.storyId)}`, identity.userId, request.id, extraHeaders);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id }); }
  });

  app.post('/v1/stories/:storyId/view', { schema: { params: storyParamsSchema, body: storyViewActionSchema.omit({ storyId: true }) } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const params = storyParamsSchema.parse(request.params);
    try {
      const result = await contentClient.request(`/v1/stories/${encodeURIComponent(params.storyId)}/view`, identity.userId, request.id, request.body);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id }); }
  });

  registerProtectedGet(
    app,
    '/v1/stories/:storyId/views',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    (req) => `/v1/stories/${encodeURIComponent(storyParamsSchema.parse(req.params).storyId)}/views?${buildCursorQuery(storyFeedQuerySchema.parse(req.query))}`,
    { params: storyParamsSchema, querystring: storyFeedQuerySchema }
  );

  registerProtectedPost(app, '/v1/stories/react', storyReactionSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/reply', storyReplySchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/polls', storyPollCreateSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/polls/vote', storyPollVoteSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/questions', storyQuestionCreateSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/questions/answer', storyQuestionAnswerSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/highlights', createHighlightSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);
  registerProtectedPost(app, '/v1/stories/highlights/items', highlightItemActionSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);

  registerProtectedGet(
    app,
    '/v1/stories/highlights',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    (req) => {
      const q = highlightListQuerySchema.parse(req.query);
      const search = new URLSearchParams({ limit: String(q.limit) });
      if (q.cursor) search.set('cursor', q.cursor);
      if (q.userId) search.set('userId', q.userId);
      return `/v1/stories/highlights?${search.toString()}`;
    },
    { querystring: highlightListQuerySchema }
  );

  app.post('/v1/reels', { schema: { body: createReelSchema } }, async (request, reply) => {
    if (!contentClient || !accessVerifier) return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = createReelSchema.parse(request.body);
    try {
      const result = await contentClient.request('/v1/reels', identity.userId, request.id, input);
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
    } catch { return reply.code(503).send({ code: CONTENT_UNAVAILABLE, requestId: request.id }); }
  });
  registerProtectedGet(
    app,
    '/v1/reels',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    (req) => `/v1/reels?${buildCursorQuery(reelListQuerySchema.parse(req.query))}`,
    { querystring: reelListQuerySchema },
    { allowAnonymous: true }
  );
  registerProtectedPost(app, '/v1/reels/view', reelViewSchema, contentClient, accessVerifier, CONTENT_UNAVAILABLE);

  registerProtectedGet(
    app,
    '/v1/explore',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    (req) => {
      const q = exploreQuerySchema.parse(req.query);
      const search = new URLSearchParams({ limit: String(q.limit) });
      if (q.cursor) search.set('cursor', q.cursor);
      if (q.topic) search.set('topic', q.topic);
      return `/v1/explore?${search.toString()}`;
    },
    { querystring: exploreQuerySchema },
    { allowAnonymous: true }
  );
  const buildTrendingPath = (req: { query: unknown }): string => {
    const q = exploreTrendingQuerySchema.parse(req.query);
    const search = new URLSearchParams({ type: q.type, window: q.window, limit: String(q.limit) });
    if (q.cursor) search.set('cursor', q.cursor);
    return `/v1/explore/trending?${search.toString()}`;
  };

  registerProtectedGet(
    app,
    '/v1/explore/trending',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    buildTrendingPath,
    { querystring: exploreTrendingQuerySchema },
    { allowAnonymous: true }
  );
  registerProtectedGet(
    app,
    '/explore/trending',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    buildTrendingPath,
    { querystring: exploreTrendingQuerySchema },
    { allowAnonymous: true }
  );

  const nearbyLimiter = new InMemoryRateLimiter();
  const registerNearbyGet = (routePath: string) => {
    app.get(routePath, { schema: { querystring: exploreNearbyQuerySchema } }, async (request, reply) => {
      if (!authClient || !accessVerifier) {
        return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      }
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;

      const limitResult = nearbyLimiter.consume(`${identity.userId}:nearby`, 30, 60_000);
      if (!limitResult.allowed) {
        return reply
          .code(429)
          .header('retry-after', String(limitResult.retryAfterSeconds))
          .send({
            code: 'RATE_LIMITED',
            message: 'Too many nearby requests. Please wait a moment.',
            retryAfterSeconds: limitResult.retryAfterSeconds,
            requestId: request.id,
          });
      }

      const q = exploreNearbyQuerySchema.parse(request.query);
      const upstreamPath = `/v1/explore/nearby?limit=${String(q.limit)}`;
      try {
        const result = authClient.get
          ? await authClient.get(upstreamPath, identity.userId, request.id)
          : await authClient.forward?.({
              method: 'GET',
              path: upstreamPath,
              requestId: request.id,
              headers: { 'x-genx-user-id': identity.userId },
            });
        if (!result) return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
        if (result.status === 200 && result.body && typeof result.body === 'object' && Array.isArray((result.body as { items?: unknown }).items)) {
          const payload = result.body as { items: Array<Record<string, unknown>> };
          payload.items = payload.items.map((item) => {
            const { avatarObjectKey, ...rest } = item;
            const resolvedAvatar =
              typeof rest.avatarUrl === 'string' && rest.avatarUrl
                ? rest.avatarUrl
                : typeof avatarObjectKey === 'string' && mediaUrlSigner
                  ? mediaUrlSigner.createDownload(avatarObjectKey)
                  : null;
            return { ...rest, avatarUrl: resolvedAvatar };
          });
        }
        return reply.code(result.status).send(result.body);
      } catch {
        return reply.code(503).send({ code: 'AUTH_SERVICE_UNAVAILABLE', requestId: request.id });
      }
    });
  };
  registerNearbyGet('/v1/explore/nearby');
  registerNearbyGet('/explore/nearby');
  registerProtectedGet(app, '/v1/hashtags/trending', contentClient, accessVerifier, CONTENT_UNAVAILABLE, () => '/v1/hashtags/trending', undefined, { allowAnonymous: true });
  registerProtectedGet(
    app,
    '/v1/hashtags/:tag/posts',
    contentClient,
    accessVerifier,
    CONTENT_UNAVAILABLE,
    (req) => `/v1/hashtags/${encodeURIComponent(hashtagParamsSchema.parse(req.params).tag)}/posts?${buildCursorQuery(reelListQuerySchema.parse(req.query))}`,
    { params: hashtagParamsSchema, querystring: reelListQuerySchema },
    { allowAnonymous: true }
  );

  const searchLimiter = new InMemoryRateLimiter();

  const registerPublicSearchGet = (
    routePath: string,
    querystring: typeof autocompleteQuerySchema | typeof searchQuerySchema,
    buildUpstreamPath: (request: { query: unknown }) => string,
  ): void => {
    app.get(routePath, { schema: { querystring } }, async (request, reply) => {
      if (!searchClient || !accessVerifier) {
        return reply.code(503).send({ code: SEARCH_UNAVAILABLE, requestId: request.id });
      }
      const identity = await requirePublicPostViewer(request, reply, accessVerifier);
      if (!identity) return reply;

      const limitResult = searchLimiter.consume(
        `${identity.userId}:${request.ip}`,
        SEARCH_RATE_MAX,
        SEARCH_RATE_WINDOW_MS,
      );
      if (!limitResult.allowed) {
        return reply
          .code(429)
          .header('retry-after', String(limitResult.retryAfterSeconds))
          .send({
            code: 'RATE_LIMITED',
            message: 'Too many search requests. Please slow down.',
            retryAfterSeconds: limitResult.retryAfterSeconds,
            requestId: request.id,
          });
      }

      const upstreamPath = buildUpstreamPath(request);
      try {
        const result = identity.accountType === 'ANONYMOUS'
          ? await searchClient.get(upstreamPath, identity.userId, request.id, { 'x-genx-account-type': 'ANONYMOUS' })
          : await searchClient.get(upstreamPath, identity.userId, request.id);
        return reply.code(result.status).send(result.body);
      } catch {
        return reply.code(503).send({ code: SEARCH_UNAVAILABLE, requestId: request.id });
      }
    });
  };

  registerPublicSearchGet('/v1/search/autocomplete', autocompleteQuerySchema, (req) => {
    const q = autocompleteQuerySchema.parse(req.query);
    return `/v1/search/autocomplete?${new URLSearchParams({ q: q.q, type: q.type, limit: String(q.limit) }).toString()}`;
  });

  const buildSearchPath = (req: { query: unknown }): string => {
    const q = searchQuerySchema.parse(req.query);
    const search = new URLSearchParams({ q: q.q, type: q.type, limit: String(q.limit) });
    if (q.cursor) search.set('cursor', q.cursor);
    return `/v1/search?${search.toString()}`;
  };

  registerPublicSearchGet('/v1/search', searchQuerySchema, buildSearchPath);
  registerPublicSearchGet('/search', searchQuerySchema, buildSearchPath);
};
