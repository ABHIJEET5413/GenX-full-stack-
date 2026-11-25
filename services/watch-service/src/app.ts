import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { callHistoryQuerySchema, createWatchPartySchema, watchPartyChatSchema, watchPartyParamsSchema, watchPartyPlaybackSchema } from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import { PartyHostOnlyError, PartyNotFoundError, PartyVersionConflictError, type WatchRepository } from './repository.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

export const buildApp = ({ repository }: { repository: WatchRepository }) => {
  const logger = createLogger({ service: 'watch-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/watch/parties', { schema: { body: createWatchPartySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createParty(userId, createWatchPartySchema.parse(request.body))); }
    catch { return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.get('/v1/watch/parties', { schema: { querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listParties(query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.get('/v1/watch/parties/:partyId', { schema: { params: watchPartyParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = watchPartyParamsSchema.parse(request.params);
    try {
      const party = await repository.getParty(params.partyId);
      return party ? party : reply.code(404).send({ code: 'PARTY_NOT_FOUND' });
    } catch { return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.post('/v1/watch/parties/:partyId/join', { schema: { params: watchPartyParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.joinParty(userId, params.partyId)); }
    catch (err: unknown) {
      if (err instanceof PartyNotFoundError) return reply.code(404).send({ code: 'PARTY_NOT_FOUND' });
      return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/watch/parties/:partyId/sync', { schema: { params: watchPartyParamsSchema, body: watchPartyPlaybackSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.syncPlayback(userId, params.partyId, watchPartyPlaybackSchema.parse(request.body))); }
    catch (err: unknown) {
      if (err instanceof PartyNotFoundError) return reply.code(404).send({ code: 'PARTY_NOT_FOUND' });
      if (err instanceof PartyHostOnlyError) return reply.code(403).send({ code: 'PARTY_HOST_ONLY' });
      if (err instanceof PartyVersionConflictError) return reply.code(409).send({ code: 'VERSION_CONFLICT' });
      return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/watch/parties/:partyId/chat', { schema: { params: watchPartyParamsSchema, body: watchPartyChatSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = watchPartyParamsSchema.parse(request.params);
    const body = watchPartyChatSchema.parse(request.body);
    try { return reply.code(201).send(await repository.postChat(userId, params.partyId, body.body, body.idempotencyKey)); }
    catch (err: unknown) {
      if (err instanceof PartyNotFoundError) return reply.code(404).send({ code: 'PARTY_NOT_FOUND' });
      return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/watch/parties/:partyId/chat', { schema: { params: watchPartyParamsSchema, querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = watchPartyParamsSchema.parse(request.params);
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listChat(params.partyId, query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE' }); }
  });

  return app;
};
