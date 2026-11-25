import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { callHistoryQuerySchema, createLiveStreamSchema, liveStreamChatSchema, liveStreamParamsSchema } from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import { StreamForbiddenError, StreamNotFoundError, type LiveRepository } from './repository.js';
import type { LiveBroadcastTokenService } from './tokens.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

export const buildApp = ({
  repository,
  tokens,
  egressBaseUrl = 'http://localhost:4566/genx-media/replays',
}: {
  repository: LiveRepository;
  tokens: LiveBroadcastTokenService;
  egressBaseUrl?: string;
}) => {
  const logger = createLogger({ service: 'live-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/live/streams', { schema: { body: createLiveStreamSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = createLiveStreamSchema.parse(request.body);
    try {
      const stream = await repository.startStream(userId, body.title, body.idempotencyKey);
      const grant = await tokens.createToken(userId, stream.livekitRoomName, true);
      return reply.code(201).send({ stream, grant });
    } catch { return reply.code(503).send({ code: 'LIVE_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.get('/v1/live/streams', { schema: { querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listActive(query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'LIVE_PERSISTENCE_UNAVAILABLE' }); }
  });

  app.post('/v1/live/streams/:streamId/join', { schema: { params: liveStreamParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = liveStreamParamsSchema.parse(request.params);
    try {
      const stream = await repository.joinViewer(params.streamId);
      const grant = await tokens.createToken(userId, stream.livekitRoomName, false);
      return reply.code(200).send({ stream, grant });
    } catch (err: unknown) {
      if (err instanceof StreamNotFoundError) return reply.code(404).send({ code: 'STREAM_NOT_FOUND' });
      return reply.code(503).send({ code: 'LIVE_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/live/streams/:streamId/end', { schema: { params: liveStreamParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = liveStreamParamsSchema.parse(request.params);
    const idempotencyKey = typeof (request.body as { idempotencyKey?: unknown })?.idempotencyKey === 'string'
      ? (request.body as { idempotencyKey: string }).idempotencyKey : crypto.randomUUID();
    try {
      const replayUrl = `${egressBaseUrl.replace(/\/$/, '')}/${params.streamId}.m3u8`;
      return reply.code(200).send(await repository.endStream(userId, params.streamId, replayUrl, idempotencyKey));
    } catch (err: unknown) {
      if (err instanceof StreamNotFoundError) return reply.code(404).send({ code: 'STREAM_NOT_FOUND' });
      if (err instanceof StreamForbiddenError) return reply.code(403).send({ code: 'STREAM_FORBIDDEN' });
      return reply.code(503).send({ code: 'LIVE_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/live/streams/:streamId/chat', { schema: { params: liveStreamParamsSchema, body: liveStreamChatSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = liveStreamParamsSchema.parse(request.params);
    const body = liveStreamChatSchema.parse(request.body);
    try { return reply.code(201).send(await repository.postChat(userId, params.streamId, body.body, body.idempotencyKey)); }
    catch (err: unknown) {
      if (err instanceof StreamNotFoundError) return reply.code(404).send({ code: 'STREAM_NOT_FOUND' });
      return reply.code(503).send({ code: 'LIVE_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/live/streams/:streamId/chat', { schema: { params: liveStreamParamsSchema, querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = liveStreamParamsSchema.parse(request.params);
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listChat(params.streamId, query.cursor, query.limit); }
    catch { return reply.code(503).send({ code: 'LIVE_PERSISTENCE_UNAVAILABLE' }); }
  });

  return app;
};
