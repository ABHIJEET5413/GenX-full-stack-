import type { FastifyInstance } from 'fastify';
import {
  createReelSchema,
  exploreQuerySchema,
  exploreTrendingQuerySchema,
  hashtagParamsSchema,
  reelListQuerySchema,
  reelViewSchema,
} from '@genx/shared-types';
import { InvalidReelMediaError, type DiscoveryRepository } from '../discovery.js';
import { IdempotencyConflictError, MediaNotReadyError, type PostSummary } from '../repository.js';

type MediaUrlSigner = { createDownload(objectKey: string): string };
const userIdFrom = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const present = <T extends PostSummary>(post: T, signer?: MediaUrlSigner) => ({
  ...post,
  media: post.media.map((m) => ({ contentType: m.contentType, altText: m.altText, ...(signer ? { url: signer.createDownload(m.objectKey) } : {}) })),
});

export const registerDiscoveryRoutes = (app: FastifyInstance, discovery?: DiscoveryRepository, mediaUrls?: MediaUrlSigner): void => {
  const unavailable = (reply: { code: (s: number) => { send: (b: unknown) => unknown } }) =>
    reply.code(503).send({ code: 'DISCOVERY_SERVICE_UNAVAILABLE' });

  app.post('/v1/reels', { schema: { body: createReelSchema } }, async (request, reply) => {
    const authorId = userIdFrom(request.headers['x-genx-user-id']);
    if (!authorId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery) return unavailable(reply);
    try { return reply.code(201).send(await discovery.createReel(authorId, createReelSchema.parse(request.body))); }
    catch (error: unknown) {
      if (error instanceof InvalidReelMediaError) return reply.code(400).send({ code: 'INVALID_REEL_MEDIA', message: error.message });
      if (error instanceof MediaNotReadyError) return reply.code(409).send({ code: 'MEDIA_NOT_READY' });
      if (error instanceof IdempotencyConflictError) return reply.code(409).send({ code: 'IDEMPOTENCY_CONFLICT' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/reels', { schema: { querystring: reelListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery) return unavailable(reply);
    const query = reelListQuerySchema.parse(request.query);
    try {
      const page = await discovery.listReels(query.cursor, query.limit, viewerId);
      return { ...page, items: page.items.map((r) => present(r, mediaUrls)) };
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/reels/view', { schema: { body: reelViewSchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery) return unavailable(reply);
    try { await discovery.recordReelView(viewerId, reelViewSchema.parse(request.body)); return reply.code(204).send(); }
    catch { return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.get('/v1/explore', { schema: { querystring: exploreQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery) return unavailable(reply);
    const query = exploreQuerySchema.parse(request.query);
    try {
      const page = await discovery.listExplore(viewerId, query.topic, query.cursor, query.limit);
      return { ...page, items: page.items.map((p) => present(p, mediaUrls)) };
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });

  const handleTrending = async (
    request: { headers: Record<string, string | string[] | undefined>; query: unknown },
    reply: { code: (s: number) => { send: (b: unknown) => unknown } },
  ) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery?.listExploreTrending) return unavailable(reply);
    const query = exploreTrendingQuerySchema.parse(request.query);
    const isAnonymous = request.headers['x-genx-account-type'] === 'ANONYMOUS';
    try {
      return await discovery.listExploreTrending(
        viewerId,
        { type: query.type, window: query.window, limit: query.limit, cursor: query.cursor, isAnonymous },
        mediaUrls,
      );
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  };

  app.get('/v1/explore/trending', { schema: { querystring: exploreTrendingQuerySchema } }, handleTrending);
  app.get('/explore/trending', { schema: { querystring: exploreTrendingQuerySchema } }, handleTrending);

  app.get('/v1/hashtags/trending', async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery) return unavailable(reply);
    try { return { items: await discovery.listTrendingHashtags(20) }; }
    catch { return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.get('/v1/hashtags/:tag/posts', { schema: { params: hashtagParamsSchema, querystring: reelListQuerySchema } }, async (request, reply) => {
    const viewerId = userIdFrom(request.headers['x-genx-user-id']);
    if (!viewerId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!discovery) return unavailable(reply);
    const params = hashtagParamsSchema.parse(request.params);
    const query = reelListQuerySchema.parse(request.query);
    try {
      const page = await discovery.listByHashtag(params.tag, query.cursor, query.limit, viewerId);
      return { ...page, items: page.items.map((p) => present(p, mediaUrls)) };
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'INVALID_CURSOR') return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CONTENT_PERSISTENCE_UNAVAILABLE' });
    }
  });
};
