import type { FastifyInstance } from 'fastify';
import {
  callHistoryQuerySchema,
  callParamsSchema,
  callSignalSchema,
  createCallSchema,
  createLiveStreamSchema,
  createWatchPartySchema,
  liveStreamChatSchema,
  liveStreamParamsSchema,
  respondCallSchema,
  watchPartyChatSchema,
  watchPartyParamsSchema,
  watchPartyPlaybackSchema,
} from '@genx/shared-types';
import type { AccessVerifier } from '../access-verifier.js';
import type { ServiceResult } from '../http-utils.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, type ServiceForwardClient } from './helpers.js';

export type MediaRealtimeClients = {
  callClient?: ServiceForwardClient | undefined;
  liveClient?: ServiceForwardClient | undefined;
  watchClient?: ServiceForwardClient | undefined;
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

export const registerMediaRealtimeRoutes = (
  app: FastifyInstance,
  { callClient, liveClient, watchClient, accessVerifier }: MediaRealtimeClients,
): void => {
  const CALL_DOWN = 'CALL_SERVICE_UNAVAILABLE';
  const LIVE_DOWN = 'LIVE_SERVICE_UNAVAILABLE';
  const WATCH_DOWN = 'WATCH_SERVICE_UNAVAILABLE';

  // Calls & TURN
  registerProtectedGet(app, '/v1/calls/ice-config', callClient, accessVerifier, CALL_DOWN, () => '/v1/calls/ice-config');
  registerProtectedPost(app, '/v1/calls', createCallSchema, callClient, accessVerifier, CALL_DOWN);
  registerProtectedGet(
    app,
    '/v1/calls',
    callClient,
    accessVerifier,
    CALL_DOWN,
    (req) => `/v1/calls?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { querystring: callHistoryQuerySchema },
  );
  postDynamic(app, '/v1/calls/:callId/respond', callClient, accessVerifier, CALL_DOWN, (req) => `/v1/calls/${encodeURIComponent(callParamsSchema.parse(req.params).callId)}/respond`, { params: callParamsSchema, body: respondCallSchema });
  postDynamic(app, '/v1/calls/:callId/signal', callClient, accessVerifier, CALL_DOWN, (req) => `/v1/calls/${encodeURIComponent(callParamsSchema.parse(req.params).callId)}/signal`, { params: callParamsSchema, body: callSignalSchema });
  registerProtectedGet(
    app,
    '/v1/calls/:callId/signals',
    callClient,
    accessVerifier,
    CALL_DOWN,
    (req) => {
      const id = encodeURIComponent(callParamsSchema.parse(req.params).callId);
      const after = typeof (req.query as { after?: unknown })?.after === 'string' ? `?after=${encodeURIComponent((req.query as { after: string }).after)}` : '';
      return `/v1/calls/${id}/signals${after}`;
    },
    { params: callParamsSchema },
  );
  postDynamic(app, '/v1/calls/:callId/livekit-token', callClient, accessVerifier, CALL_DOWN, (req) => `/v1/calls/${encodeURIComponent(callParamsSchema.parse(req.params).callId)}/livekit-token`, { params: callParamsSchema });

  // Live Streaming
  registerProtectedPost(app, '/v1/live/streams', createLiveStreamSchema, liveClient, accessVerifier, LIVE_DOWN);
  registerProtectedGet(
    app,
    '/v1/live/streams',
    liveClient,
    accessVerifier,
    LIVE_DOWN,
    (req) => `/v1/live/streams?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { querystring: callHistoryQuerySchema },
  );
  postDynamic(app, '/v1/live/streams/:streamId/join', liveClient, accessVerifier, LIVE_DOWN, (req) => `/v1/live/streams/${encodeURIComponent(liveStreamParamsSchema.parse(req.params).streamId)}/join`, { params: liveStreamParamsSchema });
  postDynamic(app, '/v1/live/streams/:streamId/end', liveClient, accessVerifier, LIVE_DOWN, (req) => `/v1/live/streams/${encodeURIComponent(liveStreamParamsSchema.parse(req.params).streamId)}/end`, { params: liveStreamParamsSchema });
  postDynamic(app, '/v1/live/streams/:streamId/chat', liveClient, accessVerifier, LIVE_DOWN, (req) => `/v1/live/streams/${encodeURIComponent(liveStreamParamsSchema.parse(req.params).streamId)}/chat`, { params: liveStreamParamsSchema, body: liveStreamChatSchema });
  registerProtectedGet(
    app,
    '/v1/live/streams/:streamId/chat',
    liveClient,
    accessVerifier,
    LIVE_DOWN,
    (req) => `/v1/live/streams/${encodeURIComponent(liveStreamParamsSchema.parse(req.params).streamId)}/chat?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { params: liveStreamParamsSchema, querystring: callHistoryQuerySchema },
  );

  // Watch Parties
  registerProtectedPost(app, '/v1/watch/parties', createWatchPartySchema, watchClient, accessVerifier, WATCH_DOWN);
  registerProtectedGet(
    app,
    '/v1/watch/parties',
    watchClient,
    accessVerifier,
    WATCH_DOWN,
    (req) => `/v1/watch/parties?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { querystring: callHistoryQuerySchema },
  );
  registerProtectedGet(
    app,
    '/v1/watch/parties/:partyId',
    watchClient,
    accessVerifier,
    WATCH_DOWN,
    (req) => `/v1/watch/parties/${encodeURIComponent(watchPartyParamsSchema.parse(req.params).partyId)}`,
    { params: watchPartyParamsSchema },
  );
  postDynamic(app, '/v1/watch/parties/:partyId/join', watchClient, accessVerifier, WATCH_DOWN, (req) => `/v1/watch/parties/${encodeURIComponent(watchPartyParamsSchema.parse(req.params).partyId)}/join`, { params: watchPartyParamsSchema });
  postDynamic(app, '/v1/watch/parties/:partyId/sync', watchClient, accessVerifier, WATCH_DOWN, (req) => `/v1/watch/parties/${encodeURIComponent(watchPartyParamsSchema.parse(req.params).partyId)}/sync`, { params: watchPartyParamsSchema, body: watchPartyPlaybackSchema });
  postDynamic(app, '/v1/watch/parties/:partyId/chat', watchClient, accessVerifier, WATCH_DOWN, (req) => `/v1/watch/parties/${encodeURIComponent(watchPartyParamsSchema.parse(req.params).partyId)}/chat`, { params: watchPartyParamsSchema, body: watchPartyChatSchema });
  registerProtectedGet(
    app,
    '/v1/watch/parties/:partyId/chat',
    watchClient,
    accessVerifier,
    WATCH_DOWN,
    (req) => `/v1/watch/parties/${encodeURIComponent(watchPartyParamsSchema.parse(req.params).partyId)}/chat?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { params: watchPartyParamsSchema, querystring: callHistoryQuerySchema },
  );
};
