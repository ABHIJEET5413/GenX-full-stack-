import type { FastifyInstance } from 'fastify';
import {
  callHistoryQuerySchema,
  watchCreateRoomSchema,
  watchEffectSchema,
  watchJoinRoomSchema,
  watchMediaStateSchema,
  watchModerationSchema,
  watchPartyParamsSchema,
  watchPostChatSchema,
  watchQueueMutationSchema,
  watchRaiseHandSchema,
  watchReactionSchema,
  watchSyncPlaybackSchema,
  watchUpdateSettingsSchema,
} from '@genx/shared-types';
import { buildCursorQuery, registerProtectedGet, requireNormalUser, requirePublicPostViewer } from './helpers.js';
import {
  buildWatchContextHeaders,
  registerWatchDiscoveryRoutes,
  resolveWatchGraphContext,
} from './watch-together-discovery.js';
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

  registerProtectedGet(app, '/v1/watch/time', watchClient, accessVerifier, WATCH_DOWN, () => '/v1/watch/time', undefined, { allowAnonymous: true });
  registerProtectedGet(
    app,
    '/v1/watch/parties',
    watchClient,
    accessVerifier,
    WATCH_DOWN,
    (req) => `/v1/watch/parties?${buildCursorQuery(callHistoryQuerySchema.parse(req.query))}`,
    { querystring: callHistoryQuerySchema },
  );

  registerWatchDiscoveryRoutes(app, clients);

  app.post('/v1/watch/parties', { schema: { body: watchCreateRoomSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const input = watchCreateRoomSchema.parse(request.body);
    const [profile, graph] = await Promise.all([
      resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id),
      resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id),
    ]);
    try {
      const res = await watchClient.request(
        '/v1/watch/parties',
        identity.userId,
        request.id,
        {
          ...input,
          hostUsername: input.hostUsername ?? profile.username,
          hostDisplayName: input.hostDisplayName ?? profile.displayName,
          hostAvatarUrl: input.hostAvatarUrl ?? profile.avatarUrl,
        },
        identity.isTeen,
        buildWatchContextHeaders(identity.accountType, graph),
      );
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const created = res.body as { id?: string; privacy?: string };
        if (created.id && created.privacy === 'PUBLIC') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId: created.id, privacy: 'PUBLIC', atMs: Date.now() }, undefined, true);
        } else if (created.id && created.privacy === 'FRIENDS' && graph.followingIds.length > 0) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId: created.id, privacy: 'FRIENDS', atMs: Date.now() }, graph.followingIds.slice(0, 50), false);
        }
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  registerWatchInviteAndLeaveRoutes(app, clients);

  app.post('/v1/watch/parties/:partyId/join', { schema: { params: watchPartyParamsSchema, body: watchJoinRoomSchema.optional() } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const body = request.body ? watchJoinRoomSchema.parse(request.body) : {};
    const [profile, graph] = await Promise.all([
      identity.accountType === 'ANONYMOUS'
        ? Promise.resolve({ username: `guest_${identity.userId.slice(0, 6)}`, displayName: 'Guest Viewer', avatarUrl: null })
        : resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id),
      resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id),
    ]);
    try {
      const res = await watchClient.request(
        `/v1/watch/parties/${encodeURIComponent(partyId)}/join`,
        identity.userId,
        request.id,
        { ...body, username: body.username ?? profile.username, displayName: body.displayName ?? profile.displayName, avatarUrl: body.avatarUrl ?? profile.avatarUrl },
        identity.isTeen,
        buildWatchContextHeaders(identity.accountType, graph, { shareCode: body.shareCode }),
      );
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const joined = res.body as { privacy?: string };
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:member-joined', { userId: identity.userId, party: res.body, serverNowMs: Date.now() });
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:state', { party: res.body, serverNowMs: Date.now() });
        if (joined.privacy === 'PUBLIC') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId, atMs: Date.now() }, undefined, true);
        }
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  const forwardAndBroadcast = (path: string, schema: { params: unknown; body: unknown }, event: string, upstreamSuffix: string, alsoLobby = false) => {
    app.post(path, { schema } as Record<string, unknown>, async (request, reply) => {
      if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      const identity = await requireNormalUser(request, reply, accessVerifier);
      if (!identity) return reply;
      const { partyId } = watchPartyParamsSchema.parse(request.params);
      try {
        const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}${upstreamSuffix}`, identity.userId, request.id, request.body);
        if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, event, { party: res.body, actorId: identity.userId, serverNowMs: Date.now() });
          if (alsoLobby) {
            await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId, atMs: Date.now() }, undefined, true);
          }
        }
        return reply.code(res.status).send(res.body);
      } catch {
        return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
      }
    });
  };

  forwardAndBroadcast('/v1/watch/parties/:partyId/sync', { params: watchPartyParamsSchema, body: watchSyncPlaybackSchema }, 'watch:state', '/sync', true);
  forwardAndBroadcast('/v1/watch/parties/:partyId/queue', { params: watchPartyParamsSchema, body: watchQueueMutationSchema }, 'watch:queue-updated', '/queue', true);
  forwardAndBroadcast('/v1/watch/parties/:partyId/media-state', { params: watchPartyParamsSchema, body: watchMediaStateSchema }, 'watch:member-media', '/media-state');
  forwardAndBroadcast('/v1/watch/parties/:partyId/hand', { params: watchPartyParamsSchema, body: watchRaiseHandSchema }, 'watch:hand-updated', '/hand');

  app.post('/v1/watch/parties/:partyId/settings', { schema: { params: watchPartyParamsSchema, body: watchUpdateSettingsSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const graph = await resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id);
    try {
      const res = await watchClient.request(
        `/v1/watch/parties/${encodeURIComponent(partyId)}/settings`,
        identity.userId,
        request.id,
        request.body,
        identity.isTeen,
        buildWatchContextHeaders(identity.accountType, graph, { useFollowingAsFriends: true }),
      );
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const out = res.body as { party?: Record<string, unknown>; evictedUserIds?: string[]; systemMessage?: Record<string, unknown> | null };
        const partyObj = out.party ?? (res.body as Record<string, unknown>);
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:settings-updated', { party: partyObj, actorId: identity.userId, serverNowMs: Date.now() });
        if (out.systemMessage) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat', { message: out.systemMessage, serverSentAtMs: Date.now() });
        }
        if (out.evictedUserIds?.length) {
          for (const uid of out.evictedUserIds) {
            await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:kicked', { partyId, targetUserId: uid, action: 'PRIVACY_EVICT' }, [uid]);
          }
        }
        await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId, atMs: Date.now() }, undefined, true);
        return reply.code(res.status).send(partyObj);
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.post('/v1/watch/parties/:partyId/moderate', { schema: { params: watchPartyParamsSchema, body: watchModerationSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const input = watchModerationSchema.parse(request.body);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/moderate`, identity.userId, request.id, input);
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const out = res.body as { party: Record<string, unknown>; systemMessage: Record<string, unknown> | null; clearedChat?: boolean };
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:state', { party: out.party, serverNowMs: Date.now() });
        if (out.clearedChat) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat-cleared', { partyId, clearedAtMs: Date.now() });
        }
        if (out.systemMessage) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat', { message: out.systemMessage, serverSentAtMs: Date.now() });
        }
        if ((input.action === 'KICK' || input.action === 'BAN') && input.targetUserId) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:kicked', { partyId, targetUserId: input.targetUserId, action: input.action }, [input.targetUserId]);
          await emitWatchRealtime(messagingClient, identity.userId, request.id, '', 'watch:lobby-event', { kind: 'UPSERT', partyId, atMs: Date.now() }, undefined, true);
        } else if ((input.action === 'MUTE_VOICE' || input.action === 'REVOKE_SPEAKER') && input.targetUserId) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:muted-by-host', { partyId, targetUserId: input.targetUserId, action: input.action }, [input.targetUserId]);
        } else if (input.action === 'TRANSFER_HOST' && input.targetUserId) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:host-transferred', { partyId, newHostId: input.targetUserId, party: out.party });
        }
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.post('/v1/watch/parties/:partyId/effects', { schema: { params: watchPartyParamsSchema, body: watchEffectSchema } }, async (request, reply) => {
    if (!watchClient || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requireNormalUser(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const input = watchEffectSchema.parse(request.body);
    const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
    try {
      const res = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/effects`, identity.userId, request.id, {
        ...input,
        senderUsername: profile.username,
        senderDisplayName: profile.displayName,
      });
      if (res.status >= 200 && res.status < 300 && res.body && typeof res.body === 'object') {
        const eff = res.body as { chatMessage?: Record<string, unknown> } & Record<string, unknown>;
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:effect', eff);
        if (eff.chatMessage) {
          await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat', { message: eff.chatMessage, serverSentAtMs: Date.now() });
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
    try {
      const check = await watchClient.request(`/v1/watch/parties/${encodeURIComponent(partyId)}/reactions`, identity.userId, request.id, input);
      if (check.status < 200 || check.status >= 300) return reply.code(check.status).send(check.body);
      const profile = await resolveWatchUserSummary(userClient, mediaUrlSigner, identity.userId, request.id);
      const reaction = { id: crypto.randomUUID(), partyId, userId: identity.userId, displayName: profile.displayName, emoji: input.emoji, createdAtMs: Date.now() };
      await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:reaction', reaction);
      return reply.code(202).send(reaction);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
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
        await emitWatchRealtime(messagingClient, identity.userId, request.id, partyId, 'watch:chat', { message: res.body, serverSentAtMs: Date.now() });
      }
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });

  app.get('/v1/watch/parties/:partyId/chat', { schema: { params: watchPartyParamsSchema, querystring: callHistoryQuerySchema } }, async (request, reply) => {
    if (!watchClient?.get || !accessVerifier) return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    const identity = await requirePublicPostViewer(request, reply, accessVerifier);
    if (!identity) return reply;
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const graph = await resolveWatchGraphContext(userClient, identity.userId, identity.accountType, request.id);
    try {
      const res = await watchClient.get(
        `/v1/watch/parties/${encodeURIComponent(partyId)}/chat?${buildCursorQuery(callHistoryQuerySchema.parse(request.query))}`,
        identity.userId,
        request.id,
        buildWatchContextHeaders(identity.accountType, graph),
      );
      return reply.code(res.status).send(res.body);
    } catch {
      return reply.code(503).send({ code: WATCH_DOWN, requestId: request.id });
    }
  });
};
