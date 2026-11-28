import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import { callBeaconEndSchema, callHistoryQuerySchema, callParamsSchema, callSignalSchema, createCallSchema, respondCallSchema } from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import type { LiveKitTokenService } from './livekit.js';
import { CallAccessError, CallBusyError, CallNotFoundError, type CallRepository } from './repository.js';
import type { TurnCredentialService } from './turn.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

export const buildApp = ({
  repository,
  turn,
  livekit,
}: {
  repository: CallRepository;
  turn: TurnCredentialService;
  livekit?: LiveKitTokenService;
}) => {
  const logger = createLogger({ service: 'call-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.get('/v1/calls/ice-config', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return turn.issueFor(userId);
  });

  app.post('/v1/calls', { schema: { body: createCallSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return reply.code(201).send(await repository.createCall(userId, createCallSchema.parse(request.body))); }
    catch (err: unknown) {
      if (err instanceof CallBusyError) return reply.code(409).send({ code: err.reason, message: err.message });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/calls', { schema: { querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listHistory(userId, query.cursor, query.limit); }
    catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('cursor')) return reply.code(400).send({ code: 'INVALID_CURSOR' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/calls/:callId/respond', { schema: { params: callParamsSchema, body: respondCallSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = callParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.respond(userId, params.callId, respondCallSchema.parse(request.body))); }
    catch (err: unknown) {
      if (err instanceof CallNotFoundError) return reply.code(404).send({ code: 'CALL_NOT_FOUND' });
      if (err instanceof CallAccessError) return reply.code(403).send({ code: 'CALL_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/calls/:callId/heartbeat', { schema: { params: callParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!repository.heartbeat) return reply.code(204).send();
    const params = callParamsSchema.parse(request.params);
    try {
      await repository.heartbeat(userId, params.callId);
      return reply.code(204).send();
    } catch (err: unknown) {
      if (err instanceof CallAccessError) return reply.code(403).send({ code: 'CALL_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/calls/:callId/beacon-end', { schema: { params: callParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = callParamsSchema.parse(request.params);
    let reason: string | undefined;
    try {
      const raw = typeof request.body === 'string' ? JSON.parse(request.body) : request.body;
      reason = callBeaconEndSchema.safeParse(raw).data?.reason;
    } catch {
      reason = undefined;
    }
    try {
      const updated = repository.beaconEnd
        ? await repository.beaconEnd(userId, params.callId, reason)
        : await repository.respond(userId, params.callId, {
            action: 'END',
            reason: (reason as 'COMPLETED' | 'DISCONNECTED' | 'FAILED') ?? 'DISCONNECTED',
            idempotencyKey: crypto.randomUUID(),
          });
      return reply.code(200).send(updated);
    } catch (err: unknown) {
      if (err instanceof CallNotFoundError) return reply.code(404).send({ code: 'CALL_NOT_FOUND' });
      if (err instanceof CallAccessError) return reply.code(403).send({ code: 'CALL_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/calls/:callId/signal', { schema: { params: callParamsSchema, body: callSignalSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = callParamsSchema.parse(request.params);
    try { return reply.code(201).send(await repository.addSignal(userId, params.callId, callSignalSchema.parse(request.body))); }
    catch (err: unknown) {
      if (err instanceof CallAccessError) return reply.code(403).send({ code: 'CALL_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/calls/:callId/signals', { schema: { params: callParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = callParamsSchema.parse(request.params);
    const after = typeof (request.query as { after?: unknown })?.after === 'string' ? (request.query as { after: string }).after : undefined;
    try { return { items: await repository.listSignals(userId, params.callId, after) }; }
    catch (err: unknown) {
      if (err instanceof CallAccessError) return reply.code(403).send({ code: 'CALL_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/calls/:callId/livekit-token', { schema: { params: callParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!livekit) return reply.code(503).send({ code: 'LIVEKIT_UNAVAILABLE' });
    const params = callParamsSchema.parse(request.params);
    try {
      const call = await repository.getCall(userId, params.callId);
      if (!call) return reply.code(404).send({ code: 'CALL_NOT_FOUND' });
      return await livekit.createJoinToken(userId, call.livekitRoomName ?? `genx-call-${call.id}`, true);
    } catch (err: unknown) {
      if (err instanceof CallAccessError) return reply.code(403).send({ code: 'CALL_ACCESS_DENIED' });
      return reply.code(503).send({ code: 'CALL_PERSISTENCE_UNAVAILABLE' });
    }
  });

  return app;
};
