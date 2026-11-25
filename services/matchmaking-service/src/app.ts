import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  blindDateActionSchema,
  blindDateChatSchema,
  blindDateMatchParamsSchema,
  blindDatePrefsSchema,
} from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import {
  AlreadyRevealedError,
  SessionAccessError,
  SessionNotFoundError,
  type MatchmakingRepository,
} from './repository.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const handleDomainError = (err: unknown) => {
  if (err instanceof SessionNotFoundError) return { status: 404, code: 'SESSION_NOT_FOUND', message: err.message };
  if (err instanceof SessionAccessError) return { status: 403, code: 'SESSION_ACCESS_DENIED', message: err.message };
  if (err instanceof AlreadyRevealedError) return { status: 409, code: 'ALREADY_REVEALED', message: err.message };
  return null;
};

export const buildApp = ({ repository }: { repository: MatchmakingRepository }) => {
  const logger = createLogger({ service: 'matchmaking-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/matchmaking/queue', { schema: { body: blindDatePrefsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      const parsed = blindDatePrefsSchema.parse(request.body);
      const result = await repository.joinQueue(
        {
          userId,
          interests: parsed.interests,
          age: parsed.age,
          minAge: parsed.minAge,
          maxAge: parsed.maxAge,
          blockedUserIds: parsed.blockedUserIds,
          joinedAt: Date.now(),
        },
        parsed.idempotencyKey,
      );
      return 'queued' in result ? reply.code(202).send(result) : reply.code(201).send(result);
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'MATCHMAKING_UNAVAILABLE' });
    }
  });

  app.get('/v1/matchmaking/sessions/:sessionId', { schema: { params: blindDateMatchParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = blindDateMatchParamsSchema.parse(request.params);
    try {
      return await repository.getSession(userId, params.sessionId);
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'MATCHMAKING_UNAVAILABLE' });
    }
  });

  app.post('/v1/matchmaking/sessions/:sessionId/chat', { schema: { params: blindDateMatchParamsSchema, body: blindDateChatSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = blindDateMatchParamsSchema.parse(request.params);
    const body = blindDateChatSchema.parse(request.body);
    try {
      return reply.code(201).send(await repository.sendChat(userId, params.sessionId, body.body, body.idempotencyKey));
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'MATCHMAKING_UNAVAILABLE' });
    }
  });

  app.post('/v1/matchmaking/sessions/:sessionId/reveal', { schema: { params: blindDateMatchParamsSchema, body: blindDateActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = blindDateMatchParamsSchema.parse(request.params);
    const body = blindDateActionSchema.parse(request.body);
    try {
      return await repository.reveal(userId, params.sessionId, body.idempotencyKey);
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'MATCHMAKING_UNAVAILABLE' });
    }
  });

  app.post('/v1/matchmaking/sessions/:sessionId/skip', { schema: { params: blindDateMatchParamsSchema, body: blindDateActionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = blindDateMatchParamsSchema.parse(request.params);
    const body = blindDateActionSchema.parse(request.body);
    try {
      return await repository.skipSession(userId, params.sessionId, body.idempotencyKey);
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'MATCHMAKING_UNAVAILABLE' });
    }
  });

  return app;
};
