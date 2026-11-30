import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  createGameMatchSchema,
  gameListQuerySchema,
  gameMatchParamsSchema,
  gameMoveSchema,
  joinGameMatchSchema,
  leaderboardQuerySchema,
  rematchGameSchema,
} from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import { InvalidMoveError } from './engines/index.js';
import {
  MatchAccessError,
  MatchNotFoundError,
  TurnConflictError,
  type GameRepository,
} from './repository.js';
import { PlayPresenceManager } from './play-presence-store.js';
import { registerPlayWorldRoutes } from './play-world-routes.js';
import type { PlayWorldRepository } from './play-world-service.js';
import { MatchBusyError } from './state-store.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const handleDomainError = (err: unknown) => {
  if (err instanceof InvalidMoveError) return { status: 400, code: 'INVALID_MOVE', message: err.message };
  if (err instanceof MatchNotFoundError) return { status: 404, code: 'MATCH_NOT_FOUND', message: err.message };
  if (err instanceof MatchAccessError) return { status: 403, code: 'MATCH_ACCESS_DENIED', message: err.message };
  if (err instanceof TurnConflictError) return { status: 409, code: 'TURN_CONFLICT', message: err.message };
  if (err instanceof MatchBusyError) return { status: 409, code: 'MATCH_BUSY', message: err.message };
  return null;
};

export const buildApp = ({
  repository,
  playWorld,
  presence,
}: {
  repository: GameRepository;
  playWorld?: PlayWorldRepository | undefined;
  presence?: PlayPresenceManager | undefined;
}) => {
  const logger = createLogger({ service: 'game-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));

  app.post('/v1/games/matches', { schema: { body: createGameMatchSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try {
      return reply.code(201).send(await repository.createMatch(userId, createGameMatchSchema.parse(request.body)));
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/games/matches', { schema: { querystring: gameListQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = gameListQuerySchema.parse(request.query);
    try {
      return await repository.listMatches(userId, query.kind, query.cursor, query.limit);
    } catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('cursor')) {
        return reply.code(400).send({ code: 'INVALID_CURSOR' });
      }
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/games/matches/:matchId', { schema: { params: gameMatchParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = gameMatchParamsSchema.parse(request.params);
    try {
      return await repository.getMatch(userId, params.matchId);
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/games/matches/:matchId/join', { schema: { params: gameMatchParamsSchema, body: joinGameMatchSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = gameMatchParamsSchema.parse(request.params);
    try {
      return await repository.joinMatch(userId, params.matchId, joinGameMatchSchema.parse(request.body));
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/games/matches/:matchId/moves', { schema: { params: gameMatchParamsSchema, body: gameMoveSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = gameMatchParamsSchema.parse(request.params);
    try {
      return await repository.submitMove(userId, params.matchId, gameMoveSchema.parse(request.body));
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/games/matches/:matchId/rematch', { schema: { params: gameMatchParamsSchema, body: rematchGameSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const params = gameMatchParamsSchema.parse(request.params);
    const body = rematchGameSchema.parse(request.body);
    try {
      return reply.code(201).send(await repository.rematch(userId, params.matchId, body.idempotencyKey));
    } catch (err: unknown) {
      const mapped = handleDomainError(err);
      if (mapped) return reply.code(mapped.status).send({ code: mapped.code, message: mapped.message });
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/games/leaderboards', { schema: { querystring: leaderboardQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = leaderboardQuerySchema.parse(request.query);
    try {
      return await repository.leaderboard(query.kind, query.cursor, query.limit);
    } catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('cursor')) {
        return reply.code(400).send({ code: 'INVALID_CURSOR' });
      }
      return reply.code(503).send({ code: 'GAME_PERSISTENCE_UNAVAILABLE' });
    }
  });

  registerPlayWorldRoutes(app, { playWorld, presence });

  return app;
};
