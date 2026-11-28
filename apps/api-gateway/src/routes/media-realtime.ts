import type { FastifyInstance } from 'fastify';
import {
  callBeaconEndSchema,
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
import type { MessagingServiceClient } from '../messaging-client.js';
import { buildCursorQuery, registerProtectedGet, registerProtectedPost, requireNormalUser, type ServiceForwardClient } from './helpers.js';

export type MediaRealtimeClients = {
  callClient?: ServiceForwardClient | undefined;
  liveClient?: ServiceForwardClient | undefined;
  watchClient?: ServiceForwardClient | undefined;
  userClient?: ServiceForwardClient | undefined;
  messagingClient?: MessagingServiceClient | undefined;
  accessVerifier?: AccessVerifier | undefined;
};

const syncMessagingCall = async (
  messagingClient: MessagingServiceClient | undefined,
  callId: string | undefined,
  userId: string,
  requestId: string,
): Promise<void> => {
  if (!messagingClient || !callId) return;
  await messagingClient.request('/internal/calls/sync', userId, requestId, { callId, actorId: userId }).catch(() => undefined);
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
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    try {
      const result: ServiceResult = await client.request(buildUpstream(request), identity.userId, request.id, request.body);
      return reply.code(result.status).send(result.body);
    } catch { return reply.code(503).send({ code: unavailableCode, requestId: request.id }); }
  });
};

export const registerMediaRealtimeRoutes = (
  app: FastifyInstance,
  { callClient, liveClient, watchClient, userClient, messagingClient, accessVerifier }: MediaRealtimeClients,
): void => {
  const CALL_DOWN = 'CALL_SERVICE_UNAVAILABLE';
  const LIVE_DOWN = 'LIVE_SERVICE_UNAVAILABLE';
  const WATCH_DOWN = 'WATCH_SERVICE_UNAVAILABLE';

  // Calls & TURN
  registerProtectedGet(app, '/v1/calls/ice-config', callClient, accessVerifier, CALL_DOWN, () => '/v1/calls/ice-config');
  app.post('/v1/calls', { schema: { body: createCallSchema } }, async (request, reply) => {
    if (!callClient || !accessVerifier) {
      return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
    }
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = createCallSchema.parse(request.body);
    if (userClient?.get) {
      for (const participantId of input.participantIds) {
        if (participantId === identity.userId) continue;
        try {
          const policy = await userClient.get(`/v1/relationships/can-interact/${encodeURIComponent(participantId)}`, identity.userId, request.id);
          if (policy.status === 200 && typeof policy.body === 'object' && policy.body !== null && (policy.body as { allowed?: boolean }).allowed === false) {
            return reply.code(403).send({ code: 'RELATIONSHIP_BLOCKED', message: 'Cannot call a blocked user.', requestId: request.id });
          }
        } catch {
          return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
        }
      }
    }
    try {
      const result = await callClient.request('/v1/calls', identity.userId, request.id, input);
      if (result.status >= 200 && result.status < 300 && typeof result.body === 'object' && result.body !== null && typeof (result.body as { id?: unknown }).id === 'string') {
        void syncMessagingCall(messagingClient, (result.body as { id: string }).id, identity.userId, request.id);
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
    }
  });
  registerProtectedGet(
    app,
    '/v1/calls',
    callClient,
    accessVerifier,
    CALL_DOWN,
    (req) => `/v1/calls?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { querystring: callHistoryQuerySchema },
  );
  app.post('/v1/calls/:callId/respond', { schema: { params: callParamsSchema, body: respondCallSchema } }, async (request, reply) => {
    if (!callClient || !accessVerifier) return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { callId } = callParamsSchema.parse(request.params);
    try {
      const result = await callClient.request(`/v1/calls/${encodeURIComponent(callId)}/respond`, identity.userId, request.id, request.body);
      if (result.status >= 200 && result.status < 300) {
        await syncMessagingCall(messagingClient, callId, identity.userId, request.id);
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
    }
  });
  postDynamic(app, '/v1/calls/:callId/heartbeat', callClient, accessVerifier, CALL_DOWN, (req) => `/v1/calls/${encodeURIComponent(callParamsSchema.parse(req.params).callId)}/heartbeat`, { params: callParamsSchema });
  app.post('/v1/calls/:callId/beacon-end', { schema: { params: callParamsSchema } }, async (request, reply) => {
    if (!callClient || !accessVerifier) return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { callId } = callParamsSchema.parse(request.params);
    let parsedBody: unknown = {};
    if (typeof request.body === 'string' && request.body.trim().length > 0) {
      try {
        parsedBody = JSON.parse(request.body);
      } catch {
        parsedBody = {};
      }
    } else if (typeof request.body === 'object' && request.body !== null) {
      parsedBody = request.body;
    }
    const safeBody = callBeaconEndSchema.safeParse(parsedBody);
    try {
      const result = await callClient.request(
        `/v1/calls/${encodeURIComponent(callId)}/beacon-end`,
        identity.userId,
        request.id,
        safeBody.success ? safeBody.data : {},
      );
      if (result.status >= 200 && result.status < 300) {
        await syncMessagingCall(messagingClient, callId, identity.userId, request.id);
      }
      return reply.code(result.status).send(result.body);
    } catch {
      return reply.code(503).send({ code: CALL_DOWN, requestId: request.id });
    }
  });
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
