import Fastify from 'fastify';
import { serializerCompiler, validatorCompiler, type ZodTypeProvider } from '@fastify/type-provider-zod';
import {
  callHistoryQuerySchema,
  watchCreateRoomSchema,
  watchEffectSchema,
  watchInviteParamsSchema,
  watchJoinRoomSchema,
  watchLeaveRoomSchema,
  watchMediaStateSchema,
  watchModerationSchema,
  watchPartyParamsSchema,
  watchPostChatSchema,
  watchPublicQuerySchema,
  watchQueueMutationSchema,
  watchRaiseHandSchema,
  watchReactionSchema,
  watchRespondInviteSchema,
  watchSendInvitesSchema,
  watchSyncPlaybackSchema,
  watchUpdateSettingsSchema,
  watchYoutubeSearchQuerySchema,
} from '@genx/shared-types';
import { createLogger } from '@genx/logger';
import { z } from 'zod';
import type { WatchLiveKitTokenService } from './livekit.js';
import { WatchRateLimiter } from './rate-limit.js';
import {
  InvalidWatchSourceError,
  InviteExpiredError,
  InviteNotFoundError,
  MediaLimitError,
  PartyAccountTooNewError,
  PartyBannedError,
  PartyChatMutedError,
  PartyEndedError,
  PartyFriendsOnlyError,
  PartyFullError,
  PartyHostOnlyError,
  PartyInviteRequiredError,
  PartyLockedError,
  PartyModeratorOnlyError,
  PartyNotFoundError,
  PartyPublicLimitError,
  PartySlowModeError,
  PartyVersionConflictError,
  PartyViewOnlyError,
  PartyVoicePermissionError,
  type WatchRepository,
  type WatchViewerContext,
} from './repository.js';
import { searchYouTubeVideos } from './youtube-search.js';

const caller = (value: string | string[] | undefined): string | undefined =>
  typeof value === 'string' && /^[0-9a-f-]{36}$/i.test(value) ? value : undefined;

const parseUuidCsv = (value: string | string[] | undefined): string[] => {
  if (typeof value !== 'string' || !value.trim()) return [];
  return value.split(',').map((s) => s.trim()).filter((s) => /^[0-9a-f-]{36}$/i.test(s));
};

const extractViewerCtx = (headers: Record<string, string | string[] | undefined>): WatchViewerContext => {
  const createdRaw = typeof headers['x-genx-account-created-ms'] === 'string' ? Number(headers['x-genx-account-created-ms']) : NaN;
  return {
    friendHostIds: parseUuidCsv(headers['x-genx-friend-host-ids']),
    blockedUserIds: parseUuidCsv(headers['x-genx-blocked-ids']),
    isAnonymous: headers['x-genx-account-type'] === 'ANONYMOUS',
    ...(Number.isFinite(createdRaw) && createdRaw > 0 ? { accountCreatedAtMs: createdRaw } : {}),
  };
};

const inviteRefsSchema = z.object({
  dmConversationId: z.string().uuid().optional(),
  dmMessageId: z.string().uuid().optional(),
  notificationId: z.string().uuid().optional(),
}).strict();

function mapWatchError(err: unknown): { status: number; code: string; message: string; retryAfterSeconds?: number } | null {
  if (err instanceof PartyNotFoundError) return { status: 404, code: 'PARTY_NOT_FOUND', message: err.message };
  if (err instanceof PartyInviteRequiredError) return { status: 403, code: 'ROOM_INVITE_REQUIRED', message: err.message };
  if (err instanceof PartyFriendsOnlyError) return { status: 403, code: 'ROOM_FRIENDS_ONLY', message: err.message };
  if (err instanceof PartyBannedError) return { status: 403, code: 'ROOM_BANNED', message: err.message };
  if (err instanceof PartyLockedError) return { status: 403, code: 'ROOM_LOCKED', message: err.message };
  if (err instanceof PartyFullError) return { status: 409, code: 'ROOM_FULL', message: err.message };
  if (err instanceof PartyEndedError) return { status: 410, code: 'ROOM_ENDED', message: err.message };
  if (err instanceof PartyHostOnlyError) return { status: 403, code: 'PARTY_HOST_ONLY', message: err.message };
  if (err instanceof PartyModeratorOnlyError) return { status: 403, code: 'PARTY_MOD_ONLY', message: err.message };
  if (err instanceof PartyViewOnlyError) return { status: 403, code: 'VIEW_ONLY_GUEST', message: err.message };
  if (err instanceof PartyVoicePermissionError) return { status: 403, code: 'VOICE_PERMISSION_REQUIRED', message: err.message };
  if (err instanceof PartyChatMutedError) return { status: 403, code: 'CHAT_MUTED', message: err.message };
  if (err instanceof PartySlowModeError) return { status: 429, code: 'SLOW_MODE_ACTIVE', message: err.message, retryAfterSeconds: err.retryAfterSeconds };
  if (err instanceof PartyAccountTooNewError) return { status: 403, code: 'ACCOUNT_TOO_NEW_FOR_PUBLIC_ROOM', message: err.message };
  if (err instanceof PartyPublicLimitError) return { status: 409, code: 'PUBLIC_ROOM_LIMIT_REACHED', message: err.message };
  if (err instanceof PartyVersionConflictError) return { status: 409, code: 'VERSION_CONFLICT', message: err.message };
  if (err instanceof InviteNotFoundError) return { status: 404, code: 'INVITE_NOT_FOUND', message: err.message };
  if (err instanceof InviteExpiredError) return { status: 410, code: 'INVITE_EXPIRED', message: err.message };
  if (err instanceof MediaLimitError) return { status: 409, code: err.kind === 'CAMERA' ? 'CAMERA_LIMIT_REACHED' : 'MIC_LIMIT_REACHED', message: err.message };
  if (err instanceof InvalidWatchSourceError) return { status: 400, code: 'INVALID_YOUTUBE_URL', message: err.message };
  return null;
}

export const buildApp = ({
  repository,
  livekit,
  rateLimiter = new WatchRateLimiter(),
}: {
  repository: WatchRepository;
  livekit?: WatchLiveKitTokenService | undefined;
  rateLimiter?: WatchRateLimiter;
}) => {
  const logger = createLogger({ service: 'watch-service' });
  const app = Fastify({ loggerInstance: logger, genReqId: () => crypto.randomUUID() }).withTypeProvider<ZodTypeProvider>();
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  const handleErr = (reply: { code: (n: number) => { send: (b: unknown) => unknown } }, err: unknown) => {
    const mapped = mapWatchError(err);
    if (mapped) return reply.code(mapped.status).send(mapped);
    return reply.code(503).send({ code: 'WATCH_PERSISTENCE_UNAVAILABLE', message: 'Watch service unavailable' });
  };

  app.get('/health/live', async () => ({ status: 'ok' }));
  app.get('/health/ready', async (_req, reply) =>
    (await repository.isReady()) ? { status: 'ok' } : reply.code(503).send({ code: 'NOT_READY' }));
  app.get('/v1/watch/time', async () => ({ serverNowMs: Date.now() }));

  app.get('/v1/watch/youtube/search', { schema: { querystring: watchYoutubeSearchQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const rl = await rateLimiter.consume(`ytsearch:${userId}`, 30, 60_000);
    if (!rl.allowed) return reply.code(429).send({ code: 'RATE_LIMITED', retryAfterSeconds: rl.retryAfterSeconds });
    const q = watchYoutubeSearchQuerySchema.parse(request.query);
    return searchYouTubeVideos(q.q, q.limit);
  });

  app.get('/v1/watch/lobby', async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    try { return await repository.getLobby(userId, extractViewerCtx(request.headers)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.get('/v1/watch/public', { schema: { querystring: watchPublicQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = watchPublicQuerySchema.parse(request.query);
    try { return await repository.listPublicParties(userId, query, extractViewerCtx(request.headers)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties', { schema: { body: watchCreateRoomSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = watchCreateRoomSchema.parse(request.body);
    const rl = await rateLimiter.consume(body.privacy === 'PUBLIC' ? `createpub:${userId}` : `create:${userId}`, body.privacy === 'PUBLIC' ? 5 : 10, 3_600_000);
    if (!rl.allowed) return reply.code(429).send({ code: 'RATE_LIMITED', message: 'Too many rooms created. Please wait before creating another.', retryAfterSeconds: rl.retryAfterSeconds });
    try { return reply.code(201).send(await repository.createParty(userId, body, extractViewerCtx(request.headers))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.get('/v1/watch/parties', { schema: { querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listParties(userId, query.cursor, query.limit, extractViewerCtx(request.headers)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.get('/v1/watch/parties/:partyId', { schema: { params: watchPartyParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const shareCode = typeof request.headers['x-genx-share-code'] === 'string' ? request.headers['x-genx-share-code'] : undefined;
    try {
      const party = await repository.getParty(userId, partyId, extractViewerCtx(request.headers), shareCode);
      return party ? party : reply.code(404).send({ code: 'PARTY_NOT_FOUND' });
    } catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/join', { schema: { params: watchPartyParamsSchema, body: watchJoinRoomSchema.optional() } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const body = request.body ? watchJoinRoomSchema.parse(request.body) : undefined;
    try { return reply.code(200).send(await repository.joinParty(userId, partyId, body, extractViewerCtx(request.headers))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/leave', { schema: { params: watchPartyParamsSchema, body: watchLeaveRoomSchema.optional() } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const body = request.body ? watchLeaveRoomSchema.parse(request.body) : {};
    try { return reply.code(200).send(await repository.leaveParty(userId, partyId, Boolean(body.endRoomForAll))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/invites', { schema: { params: watchPartyParamsSchema, body: watchSendInvitesSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const body = watchSendInvitesSchema.parse(request.body);
    const rl = await rateLimiter.consume(`invite:${userId}`, 15, 600_000);
    if (!rl.allowed) return reply.code(429).send({ code: 'RATE_LIMITED', message: 'Invite limit reached. Please slow down.', retryAfterSeconds: rl.retryAfterSeconds });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(201).send(await repository.createInvites(userId, partyId, body.recipientIds)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/invites/:inviteId/refs', { schema: { params: watchInviteParamsSchema, body: inviteRefsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { inviteId } = watchInviteParamsSchema.parse(request.params);
    const refs = inviteRefsSchema.parse(request.body);
    try {
      await repository.attachInviteDeliveryRefs(inviteId, {
        ...(refs.dmConversationId ? { dmConversationId: refs.dmConversationId } : {}),
        ...(refs.dmMessageId ? { dmMessageId: refs.dmMessageId } : {}),
        ...(refs.notificationId ? { notificationId: refs.notificationId } : {}),
      });
      return { ok: true };
    } catch (err) { return handleErr(reply, err); }
  });

  app.get('/v1/watch/invites/:inviteId', { schema: { params: watchInviteParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { inviteId } = watchInviteParamsSchema.parse(request.params);
    try {
      const found = await repository.getInvite(userId, inviteId);
      return found ? found : reply.code(404).send({ code: 'INVITE_NOT_FOUND' });
    } catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/invites/:inviteId/respond', { schema: { params: watchInviteParamsSchema, body: watchRespondInviteSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { inviteId } = watchInviteParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.respondInvite(userId, inviteId, watchRespondInviteSchema.parse(request.body))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/sync', { schema: { params: watchPartyParamsSchema, body: watchSyncPlaybackSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.syncPlayback(userId, partyId, watchSyncPlaybackSchema.parse(request.body))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/settings', { schema: { params: watchPartyParamsSchema, body: watchUpdateSettingsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.updateSettings(userId, partyId, watchUpdateSettingsSchema.parse(request.body), extractViewerCtx(request.headers))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/queue', { schema: { params: watchPartyParamsSchema, body: watchQueueMutationSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.mutateQueue(userId, partyId, watchQueueMutationSchema.parse(request.body))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/moderate', { schema: { params: watchPartyParamsSchema, body: watchModerationSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.moderateMember(userId, partyId, watchModerationSchema.parse(request.body))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/media-state', { schema: { params: watchPartyParamsSchema, body: watchMediaStateSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(200).send(await repository.updateMediaState(userId, partyId, watchMediaStateSchema.parse(request.body))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/hand', { schema: { params: watchPartyParamsSchema, body: watchRaiseHandSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const { raised } = watchRaiseHandSchema.parse(request.body);
    try { return reply.code(200).send(await repository.setHandRaised(userId, partyId, raised)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/effects', { schema: { params: watchPartyParamsSchema, body: watchEffectSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const rl = await rateLimiter.consume(`effect:${userId}`, 3, 15_000);
    if (!rl.allowed) return reply.code(429).send({ code: 'EFFECT_RATE_LIMITED', message: `Give the sparkles a moment! Try again in ${rl.retryAfterSeconds}s.`, retryAfterSeconds: rl.retryAfterSeconds });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const body = watchEffectSchema.parse(request.body);
    try { return reply.code(201).send(await repository.triggerEffect(userId, partyId, body)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/livekit-token', { schema: { params: watchPartyParamsSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try {
      const party = await repository.getParty(userId, partyId, extractViewerCtx(request.headers));
      if (!party) return reply.code(404).send({ code: 'PARTY_NOT_FOUND' });
      if (party.roomState !== 'ACTIVE') return reply.code(410).send({ code: 'ROOM_ENDED' });
      const member = party.members.find((m) => m.userId === userId);
      if (!member) return reply.code(403).send({ code: 'ROOM_INVITE_REQUIRED' });
      if (!livekit) {
        return { configured: false, url: null, roomName: party.livekitRoomName ?? `genx-watch-${party.id}`, token: null, expiresAt: null, reason: 'LIVEKIT_NOT_CONFIGURED' };
      }
      return await livekit.createJoinToken(userId, member.displayName, party.livekitRoomName ?? `genx-watch-${party.id}`);
    } catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/reactions', { schema: { params: watchPartyParamsSchema, body: watchReactionSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const rl = await rateLimiter.consume(`react:${userId}`, 12, 10_000);
    if (!rl.allowed) return reply.code(429).send({ code: 'RATE_LIMITED', retryAfterSeconds: rl.retryAfterSeconds });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const { emoji } = watchReactionSchema.parse(request.body);
    try {
      const party = await repository.getParty(userId, partyId, extractViewerCtx(request.headers));
      if (!party || party.roomState !== 'ACTIVE') return reply.code(410).send({ code: 'ROOM_ENDED' });
      return { ok: true, partyId, userId, emoji, createdAt: new Date().toISOString() };
    } catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/parties/:partyId/chat', { schema: { params: watchPartyParamsSchema, body: watchPostChatSchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const rl = await rateLimiter.consume(`chat:${userId}`, 20, 10_000);
    if (!rl.allowed) return reply.code(429).send({ code: 'RATE_LIMITED', message: 'Slow down! Too many chat messages.', retryAfterSeconds: rl.retryAfterSeconds });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    try { return reply.code(201).send(await repository.postChat(userId, partyId, watchPostChatSchema.parse(request.body))); }
    catch (err) { return handleErr(reply, err); }
  });

  app.get('/v1/watch/parties/:partyId/chat', { schema: { params: watchPartyParamsSchema, querystring: callHistoryQuerySchema } }, async (request, reply) => {
    const userId = caller(request.headers['x-genx-user-id']);
    if (!userId) return reply.code(401).send({ code: 'UNAUTHENTICATED' });
    const { partyId } = watchPartyParamsSchema.parse(request.params);
    const query = callHistoryQuerySchema.parse(request.query);
    try { return await repository.listChat(userId, partyId, query.cursor, query.limit, extractViewerCtx(request.headers)); }
    catch (err) { return handleErr(reply, err); }
  });

  app.post('/v1/watch/sweep', async () => repository.sweepInactiveRooms());

  return app;
};
