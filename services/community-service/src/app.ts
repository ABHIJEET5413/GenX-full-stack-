import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  communityListQuerySchema,
  communityMemberParamsSchema,
  communityParamsSchema,
  createCommunitySchema,
  createCreatorPageSchema,
  createEventSchema,
  createListingSchema,
  createModerationItemSchema,
  eventParamsSchema,
  joinCommunitySchema,
  moderationParamsSchema,
  pageParamsSchema,
  recordPageInsightSchema,
  resolveModerationSchema,
  rsvpEventSchema,
  updateMemberRoleSchema,
} from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import {
  CommunityNotFoundError,
  CommunityPermissionError,
  InvalidTimeZoneError,
  type CommunityRepository,
} from './repository.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const mapDomainError = (err: unknown) => {
  if (err instanceof InvalidTimeZoneError) return { status: 400, code: 'INVALID_TIMEZONE', message: err.message };
  if (err instanceof CommunityPermissionError) return { status: 403, code: 'FORBIDDEN_ROLE', message: err.message };
  if (err instanceof CommunityNotFoundError) return { status: 404, code: 'NOT_FOUND', message: err.message };
  return null;
};

export const buildApp = ({
  repository,
  enableMarketplaceLite = false,
}: {
  repository: CommunityRepository;
  enableMarketplaceLite?: boolean;
}) => {
  const logger = createLogger({ service: 'community-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/communities', { schema: { body: createCommunitySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createCommunity(userId, createCommunitySchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' }); }
  });

  app.get('/v1/communities', { schema: { querystring: communityListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const q = communityListQuerySchema.parse(request.query);
    return repository.listCommunities(q.cursor, q.limit);
  });

  app.post('/v1/communities/:communityId/join', { schema: { params: communityParamsSchema, body: joinCommunitySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = communityParamsSchema.parse(request.params);
    const b = joinCommunitySchema.parse(request.body);
    try { return await repository.joinCommunity(userId, p.communityId, b.idempotencyKey); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.post('/v1/communities/:communityId/members/:memberId/role', { schema: { params: communityMemberParamsSchema, body: updateMemberRoleSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = communityMemberParamsSchema.parse(request.params);
    const b = updateMemberRoleSchema.parse(request.body);
    try { return await repository.updateMemberRole(userId, p.communityId, p.memberId, b.role, b.idempotencyKey); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.post('/v1/communities/:communityId/moderation', { schema: { params: communityParamsSchema, body: createModerationItemSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = communityParamsSchema.parse(request.params);
    try { return reply.code(201).send(await repository.createModerationItem(userId, p.communityId, createModerationItemSchema.parse(request.body))); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.get('/v1/communities/:communityId/moderation', { schema: { params: communityParamsSchema, querystring: communityListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = communityParamsSchema.parse(request.params);
    const q = communityListQuerySchema.parse(request.query);
    try { return await repository.listModerationQueue(userId, p.communityId, q.cursor, q.limit); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.post('/v1/communities/:communityId/moderation/:itemId/resolve', { schema: { params: moderationParamsSchema, body: resolveModerationSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = moderationParamsSchema.parse(request.params);
    try { return await repository.resolveModerationItem(userId, p.communityId, p.itemId, resolveModerationSchema.parse(request.body)); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.post('/v1/pages', { schema: { body: createCreatorPageSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return reply.code(201).send(await repository.createCreatorPage(userId, createCreatorPageSchema.parse(request.body)));
  });

  app.post('/v1/pages/:pageId/insights', { schema: { params: pageParamsSchema, body: recordPageInsightSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = pageParamsSchema.parse(request.params);
    try { return await repository.recordPageInsight(userId, p.pageId, recordPageInsightSchema.parse(request.body)); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.post('/v1/events', { schema: { body: createEventSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createEvent(userId, createEventSchema.parse(request.body))); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.get('/v1/events', { schema: { querystring: communityListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const q = communityListQuerySchema.parse(request.query);
    return repository.listEvents(q.cursor, q.limit);
  });

  app.post('/v1/events/:eventId/rsvp', { schema: { params: eventParamsSchema, body: rsvpEventSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const p = eventParamsSchema.parse(request.params);
    const b = rsvpEventSchema.parse(request.body);
    try { return await repository.rsvpEvent(userId, p.eventId, b.status, b.idempotencyKey); }
    catch (err: unknown) {
      const m = mapDomainError(err);
      if (m) return reply.code(m.status).send({ code: m.code, message: m.message });
      return reply.code(503).send({ code: 'COMMUNITY_UNAVAILABLE' });
    }
  });

  app.post('/v1/marketplace/listings', { schema: { body: createListingSchema } }, async (request, reply) => {
    if (!enableMarketplaceLite) return reply.code(503).send({ code: 'FEATURE_DISABLED', flag: 'ENABLE_MARKETPLACE_LITE' });
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return reply.code(201).send(await repository.createListing(userId, createListingSchema.parse(request.body)));
  });

  app.get('/v1/marketplace/listings', { schema: { querystring: communityListQuerySchema } }, async (request, reply) => {
    if (!enableMarketplaceLite) return reply.code(503).send({ code: 'FEATURE_DISABLED', flag: 'ENABLE_MARKETPLACE_LITE' });
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const q = communityListQuerySchema.parse(request.query);
    return repository.listListings(q.cursor, q.limit);
  });

  return app;
};
