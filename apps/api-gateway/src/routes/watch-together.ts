import type { FastifyInstance } from 'fastify';
import {
  callHistoryQuerySchema,
  watchCreateRoomSchema,
  watchMediaStateSchema,
  watchModerationSchema,
  watchPartyParamsSchema,
  watchPostChatSchema,
  watchQueueMutationSchema,
  watchReactionSchema,
  watchSyncPlaybackSchema,
  watchUpdateSettingsSchema,
} from '@genx/shared-types';
import { buildCursorQuery, registerProtectedGet, requireNormalUser } from './helpers.js';
import {
  emitWatchRealtime,
  registerWatchInviteAndLeaveRoutes,
  resolveWatchUserSummary,
  WATCH_DOWN,
  type WatchTogetherClients,
} from './watch-together-invites.js';

export type { WatchTogetherClients } from './watch-together-invites.js';

export const registerWatchTogetherRoutes = (
  app: FastifyInstance,
  clients: WatchTogetherClients,
): void => {
  const { watchClient, userClient, messagingClient, accessVerifier, mediaUrlSigner } = clients;

  registerProtectedGet(app, '/v1/watch/time', watchClient, accessVerifier, WATCH_DOWN, () => '/v1/watch/time');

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

  app.post('/v1/watch/parties', { schema: { body: watchCreateRoomSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = watchCreateRoomSchema.parse(request.body);
    const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
    try {
      const res = await watchClient.request('/v1/watch/parties', identity.userId, request.id, {
        ...input,
        hostUsername: input.hostUsername ?? profile.username,
        hostDisplayName: input.hostDisplayName ?? profile.displayName,
        hostAvatarUrl: input.hostAvatarUrl ?? profile.avatarUrl,
      });
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  registerWatchInviteAndLeaveRoutes(app, clients);

  app.post('/v1/watch/parties/:partyId/join', { schema: { params: watchPartyParamsSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/join`, identity.userId, request.id, profile);
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:member-joined', {
          userId: identity.userId,
          party: res.body,
          serverNowMs: Date.now(),
        });
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:state', {
          party: res.body,
          serverNowMs: Date.now(),
        });
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  const forwardAndBroadcast = (
    path: string,
    schema: { params: unknown; body: unknown },
    event: string,
    upstreamSuffix: string,
  ) => {
    app.post(path, { schema } as Record<string, unknown>, async (request, reply) => {
      if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { partyId } = watchPartyParamsSchema.parse(request.params);
      try {
        const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}${upstreamSuffix}`, identity.userId, request.id, request.body);
        if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, event, {
            party: res.body,
            actorId: identity.userId,
            serverNowMs: Date.now(),
          });
        }
        return reply.code(res.status).send(res.body);
      } catch {
        return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      }
    });
  };

  forwardAndBroadcast('/v1/watch/parties/:partyId/sync', { params: watchPartyParamsSchema, body: watchSyncPlaybackSchema }, 'watch:state', '/sync');
  forwardAndBroadcast('/v1/watch/parties/:partyId/settings', { params: watchPartyParamsSchema, body: watchUpdateSettingsSchema }, 'watch:settings-updated', '/settings');
  forwardAndBroadcast('/v1/watch/parties/:partyId/queue', { params: watchPartyParamsSchema, body: watchQueueMutationSchema }, 'watch:queue-updated', '/queue');
  forwardAndBroadcast('/v1/watch/parties/:partyId/media-state', { params: watchPartyParamsSchema, body: watchMediaStateSchema }, 'watch:member-media', '/media-state');

  app.post('/v1/watch/parties/:partyId/moderate', { schema: { params: watchPartyParamsSchema, body: watchModerationSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const input = watchModerationSchema.parse(request.body);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/moderate`, identity.userId, request.id, input);
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const out = res.body as { party: Record<string, unknown>; systemMessage: Record<string, unknown> | null };
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:state', { party: out.party, serverNowMs: Date.now() });
        if (out.systemMessage) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat', { message: out.systemMessage, serverSentAtMs: Date.now() });
        }
        if (input.action === 'KICK' || input.action === 'BAN') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:kicked', { partyId, targetUserId: input.targetUserId, action: input.action }, [input.targetUserId]);
        } else if (input.action === 'MUTE_VOICE') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:muted-by-host', { partyId, targetUserId: input.targetUserId }, [input.targetUserId]);
        } else if (input.action === 'TRANSFER_HOST') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:host-transferred', { partyId, newHostId: input.targetUserId, party: out.party });
        }
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.post('/v1/watch/parties/:partyId/livekit-token', { schema: { params: watchPartyParamsSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/livekit-token`, identity.userId, request.id, { displayName: profile.displayName });
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.post('/v1/watch/parties/:partyId/reactions', { schema: { params: watchPartyParamsSchema, body: watchReactionSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const input = watchReactionSchema.parse(request.body);
    if (watchClient.get) {
      const check = await watchClient.get(`/v1/watch/parties/${encodeURIComponent(partyId)}`, identity.userId, request.id).catch(() => null);
      if (!check || check.status !== 200) return reply.code(check?.status ?? 403).send(check?.body ?? { code: 'WATCH_INVITE_REQUIRED' });
    }
    const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
    const reaction = { id: crypto.randomUUID(), partyId, userId: identity.userId, displayName: profile.displayName, emoji: input.emoji, createdAtMs: Date.now() };
    await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:reaction', reaction);
    return reply.code(202).send(reaction);
  });

  app.post('/v1/watch/parties/:partyId/chat', { schema: { params: watchPartyParamsSchema, body: watchPostChatSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const input = watchPostChatSchema.parse(request.body);
    const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/chat`, identity.userId, request.id, {
        ...input,
        senderUsername: input.senderUsername ?? profile.username,
        senderDisplayName: input.senderDisplayName ?? profile.displayName,
        senderAvatarUrl: input.senderAvatarUrl ?? profile.avatarUrl,
      });
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat', {
          message: res.body,
          serverSentAtMs: Date.now(),
        });
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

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
