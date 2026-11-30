import type {
  FastifyBaseLogger,
  FastifyInstance,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerDefault,
} from 'fastify';
import type { ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  playInviteParamsSchema,
  playInviteRespondSchema,
  playLeaderboardQuerySchema,
  playMatchmakeSchema,
  playPresenceHeartbeatSchema,
  playRoomCreateSchema,
  playRoomJoinSchema,
  playRunFinishSchema,
  playRunStartSchema,
} from '@genx/shared-types';
import { PlayPresenceManager, PlayRateLimiter } from './play-presence-store.js';
import {
  PlayIntegrityError,
  PlayNotFoundError,
  type PlayWorldRepository,
} from './play-world-service.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

export function registerPlayWorldRoutes<L extends FastifyBaseLogger>(
  app: FastifyInstance<RawServerDefault, RawRequestDefaultExpression, RawReplyDefaultExpression, L, ZodTypeProvider>,
  { playWorld, presence }: { playWorld?: PlayWorldRepository | undefined; presence?: PlayPresenceManager | undefined },
): void {
  const pres = presence ?? new PlayPresenceManager();
  const runStartLimiter = new PlayRateLimiter(40, 60_000);
  const runFinishLimiter = new PlayRateLimiter(30, 60_000);

  app.post('/v1/play/presence/heartbeat', { schema: { body: playPresenceHeartbeatSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = playPresenceHeartbeatSchema.parse(request.body);
    return pres.heartbeat(userId, body);
  });

  app.post('/v1/play/presence/leave', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    await pres.leave(userId);
    return { ok: true };
  });

  app.get('/v1/play/presence/online', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    return pres.listOnline();
  });

  app.get('/v1/play/hub/summary', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const online = await pres.listOnline();
    if (!playWorld) {
      return {
        weekKey: '',
        nextResetAt: '',
        onlineCount: online.onlineCount,
        countsByGame: online.countsByGame,
        myStatsByGame: {},
      };
    }
    try {
      const stats = await playWorld.getMyHubStats(userId);
      return {
        ...stats,
        onlineCount: online.onlineCount,
        countsByGame: online.countsByGame,
      };
    } catch {
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/play/runs/start', { schema: { body: playRunStartSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!runStartLimiter.allow(userId)) {
      return reply.code(429).send({ code: 'RATE_LIMITED', message: 'Too many game runs started. Please pause briefly.' });
    }
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    const body = playRunStartSchema.parse(request.body);
    try {
      return reply.code(201).send(await playWorld.startRun(userId, body.gameKey));
    } catch {
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/play/runs/finish', { schema: { body: playRunFinishSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!runFinishLimiter.allow(userId)) {
      return reply.code(429).send({ code: 'RATE_LIMITED', message: 'Score submission rate limit exceeded.' });
    }
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    const body = playRunFinishSchema.parse(request.body);
    try {
      return await playWorld.finishRun(userId, body);
    } catch (err: unknown) {
      if (err instanceof PlayIntegrityError) {
        return reply.code(422).send({ code: 'INVALID_RUN_INTEGRITY', message: err.message });
      }
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/play/leaderboard', { schema: { querystring: playLeaderboardQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    const query = playLeaderboardQuerySchema.parse(request.query);
    try {
      return await playWorld.getLeaderboard(userId, query.gameKey, query.weekKey, query.cursor, query.limit);
    } catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('cursor')) {
        return reply.code(400).send({ code: 'INVALID_CURSOR' });
      }
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/play/rooms', { schema: { body: playRoomCreateSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    const body = playRoomCreateSchema.parse(request.body);
    if (body.realm === 'COUPLE_NSFW' && request.headers['x-genx-is-teen'] === 'true') {
      return reply.code(403).send({ code: 'AGE_RESTRICTED', message: '18+ required for After-Dark mode.' });
    }
    try {
      return reply.code(201).send(await playWorld.createRoom(userId, body));
    } catch {
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post('/v1/play/rooms/join', { schema: { body: playRoomJoinSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    const body = playRoomJoinSchema.parse(request.body);
    try {
      return await playWorld.joinRoomByCode(userId, body.code);
    } catch (err: unknown) {
      if (err instanceof PlayNotFoundError) return reply.code(404).send({ code: 'ROOM_NOT_FOUND', message: err.message });
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.get('/v1/play/invites', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    try {
      return { items: await playWorld.listPendingInvites(userId) };
    } catch {
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });

  app.post(
    '/v1/play/invites/:inviteId/respond',
    { schema: { params: playInviteParamsSchema, body: playInviteRespondSchema } },
    async (request, reply) => {
      const userId = caller(request.headers['x-genx-user-id']);
      if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
      if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
      const params = playInviteParamsSchema.parse(request.params);
      const body = playInviteRespondSchema.parse(request.body);
      try {
        return await playWorld.respondInvite(userId, params.inviteId, body.action);
      } catch (err: unknown) {
        if (err instanceof PlayNotFoundError) return reply.code(404).send({ code: 'INVITE_NOT_FOUND', message: err.message });
        return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
      }
    },
  );

  app.post('/v1/play/matchmaking/enqueue', { schema: { body: playMatchmakeSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    if (!playWorld) return reply.code(503).send({ code: 'PLAY_WORLD_UNAVAILABLE' });
    const body = playMatchmakeSchema.parse(request.body);
    if (body.realm === 'COUPLE_NSFW' && request.headers['x-genx-is-teen'] === 'true') {
      return reply.code(403).send({ code: 'AGE_RESTRICTED', message: '18+ required for After-Dark mode.' });
    }
    try {
      return await playWorld.matchmake(userId, body.realm, body.gameKey);
    } catch {
      return reply.code(503).send({ code: 'PLAY_PERSISTENCE_UNAVAILABLE' });
    }
  });
}
