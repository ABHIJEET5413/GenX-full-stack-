import type { FastifyInstance } from 'fastify';
import {
  blindDateActionSchema,
  blindDateChatSchema,
  blindDateMatchParamsSchema,
  blindDatePrefsSchema,
  createGameMatchSchema,
  gameListQuerySchema,
  gameMatchParamsSchema,
  gameMoveSchema,
  joinGameMatchSchema,
  leaderboardQuerySchema,
  rematchGameSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ServiceResult } from '../http-utils.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, type ServiceForwardClient } from './helpers.js';

export type PlayMatchmakingClients = {
  gameClient?: ServiceForwardClient | undefined;
  matchmakingClient?: ServiceForwardClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const postDynamic = (
  app: FastifyInstance,
  path: string,
  client: ServiceForwardClient | undefined,
  accessVerifier: AccessVerifier | undefined,
  unavailableCode: string,
  buildUpstream: (req: { params: unknown }) => string,
  schema: { params?: unknown; body?: unknown },
) => {
  app.post(path, { schema } as Record<string, unknown>, async (request, reply) => {
    if (!client || !accessVerifier) return reply.code(503).send({ code: unavailableCode, requestId: request.id });
    const userId = await accessVerifier.subject(request.headers.authorization);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED', requestId: request.id });
    try {
      const result: ServiceResult = await client.request(buildUpstream(request), userId, request.id, request.body);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: unavailableCode, requestId: request.id }); }
  });
};

export const registerPlayMatchmakingRoutes = (
  app: FastifyInstance,
  { gameClient, matchmakingClient, accessVerifier }: PlayMatchmakingClients,
): void => {
  const GAME_DOWN = 'GAME_SERVICE_UNAVAILABLE';
  const MATCH_DOWN = 'MATCHMAKING_SERVICE_UNAVAILABLE';

  // Games Hub
  registerProtectedPost(app, '/v1/games/matches', createGameMatchSchema, gameClient, accessVerifier, GAME_DOWN);
  registerProtectedGet(
    app,
    '/v1/games/matches',
    gameClient,
    accessVerifier,
    GAME_DOWN,
    (req) => {
      const query = gameListQuerySchema.parse(req.query);
      const cursorQs = buildCursorQuery(query);
      const kindPart = query.kind ? `kind=${encodeURIComponent(query.kind)}&` : '';
      return `/v1/games/matches?${kindPart}${cursorQs.slice(1)}`;
    },
    { querystring: gameListQuerySchema },
  );
  registerProtectedGet(
    app,
    '/v1/games/matches/:matchId',
    gameClient,
    accessVerifier,
    GAME_DOWN,
    (req) => `/v1/games/matches/${gameMatchParamsSchema.parse(req.params).matchId}`,
    { params: gameMatchParamsSchema },
  );
  postDynamic(
    app,
    '/v1/games/matches/:matchId/join',
    gameClient,
    accessVerifier,
    GAME_DOWN,
    (req) => `/v1/games/matches/${gameMatchParamsSchema.parse(req.params).matchId}/join`,
    { params: gameMatchParamsSchema, body: joinGameMatchSchema },
  );
  postDynamic(
    app,
    '/v1/games/matches/:matchId/moves',
    gameClient,
    accessVerifier,
    GAME_DOWN,
    (req) => `/v1/games/matches/${gameMatchParamsSchema.parse(req.params).matchId}/moves`,
    { params: gameMatchParamsSchema, body: gameMoveSchema },
  );
  postDynamic(
    app,
    '/v1/games/matches/:matchId/rematch',
    gameClient,
    accessVerifier,
    GAME_DOWN,
    (req) => `/v1/games/matches/${gameMatchParamsSchema.parse(req.params).matchId}/rematch`,
    { params: gameMatchParamsSchema, body: rematchGameSchema },
  );
  registerProtectedGet(
    app,
    '/v1/games/leaderboards',
    gameClient,
    accessVerifier,
    GAME_DOWN,
    (req) => {
      const query = leaderboardQuerySchema.parse(req.query);
      const cursorQs = buildCursorQuery(query);
      return `/v1/games/leaderboards?kind=${encodeURIComponent(query.kind)}&${cursorQs.slice(1)}`;
    },
    { querystring: leaderboardQuerySchema },
  );

  // Blind-date Matchmaking
  registerProtectedPost(app, '/v1/matchmaking/queue', blindDatePrefsSchema, matchmakingClient, accessVerifier, MATCH_DOWN);
  registerProtectedGet(
    app,
    '/v1/matchmaking/sessions/:sessionId',
    matchmakingClient,
    accessVerifier,
    MATCH_DOWN,
    (req) => `/v1/matchmaking/sessions/${blindDateMatchParamsSchema.parse(req.params).sessionId}`,
    { params: blindDateMatchParamsSchema },
  );
  postDynamic(
    app,
    '/v1/matchmaking/sessions/:sessionId/chat',
    matchmakingClient,
    accessVerifier,
    MATCH_DOWN,
    (req) => `/v1/matchmaking/sessions/${blindDateMatchParamsSchema.parse(req.params).sessionId}/chat`,
    { params: blindDateMatchParamsSchema, body: blindDateChatSchema },
  );
  postDynamic(
    app,
    '/v1/matchmaking/sessions/:sessionId/reveal',
    matchmakingClient,
    accessVerifier,
    MATCH_DOWN,
    (req) => `/v1/matchmaking/sessions/${blindDateMatchParamsSchema.parse(req.params).sessionId}/reveal`,
    { params: blindDateMatchParamsSchema, body: blindDateActionSchema },
  );
  postDynamic(
    app,
    '/v1/matchmaking/sessions/:sessionId/skip',
    matchmakingClient,
    accessVerifier,
    MATCH_DOWN,
    (req) => `/v1/matchmaking/sessions/${blindDateMatchParamsSchema.parse(req.params).sessionId}/skip`,
    { params: blindDateMatchParamsSchema, body: blindDateActionSchema },
  );
};
