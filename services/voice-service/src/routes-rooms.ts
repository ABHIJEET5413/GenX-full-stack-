import type { FastifyInstance } from 'fastify';
import {
  VOICE_SEAT_EXPRESSIONS,
  voiceChatCreateSchema,
  voiceGameActionSchema,
  voiceGiftSendSchema,
  voiceLobbyQuerySchema,
  voiceModerationSchema,
  voiceRankingQuerySchema,
  voiceRoomCreateSchema,
  voiceRoomJoinSchema,
  voiceRoomParamsSchema,
  voiceRoomUpdateSchema,
  voiceSeatActionSchema,
  voiceSeatExpressionSchema,
} from '@genx/shared-types';
import { z } from 'zod';
import type { VoiceLiveKitTokenService } from './livekit.js';
import type { VoiceRateLimiter } from './rate-limit.js';
import type { VoiceRepository } from './repository.js';
import type { VoiceRouteHelpers } from './routes-profile.js';

const leaveBodySchema = z.object({ endForAll: z.boolean().optional() }).strict();
const chatQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(60) }).strict();
const socketAuthQuerySchema = z.object({ roomId: z.string().uuid().optional() }).strict();

export function registerVoiceRoomRoutes(
  app: FastifyInstance,
  repository: VoiceRepository,
  rateLimiter: VoiceRateLimiter,
  livekit: VoiceLiveKitTokenService | undefined,
  { requireVoiceActor, handleVoiceErr }: VoiceRouteHelpers,
): void {
  app.get('/v1/voice/socket-authorize', { schema: { querystring: socketAuthQuerySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const gate = await repository.checkAccess(actor.userId, actor.accountAgeYears);
      if (!gate.allowed) return reply.code(403).send({ allowed: false, code: gate.code });
      const { roomId } = socketAuthQuerySchema.parse(request.query);
      const auth = await repository.isUserAuthorizedForRoomSocket(actor.userId, roomId);
      return reply.code(auth.allowed ? 200 : 403).send(auth);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.get('/v1/voice/rooms', { schema: { querystring: voiceLobbyQuerySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const q = voiceLobbyQuerySchema.parse(request.query);
      return await repository.listLobbyRooms(actor.userId, {
        tab: q.tab,
        ...(q.q ? { q: q.q } : {}),
        ...(q.language ? { language: q.language } : {}),
        ...(q.tag ? { tag: q.tag } : {}),
        ...(q.cursor ? { cursor: q.cursor } : {}),
        limit: q.limit,
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.get('/v1/voice/rankings', { schema: { querystring: voiceRankingQuerySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const q = voiceRankingQuerySchema.parse(request.query);
      return await repository.getRankings(actor.userId, q);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms', { schema: { body: voiceRoomCreateSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    const rl = await rateLimiter.consume(`create:${actor.userId}`, repository.economyConfig.roomCreateLimitPerHour, 3600);
    if (!rl.allowed) return reply.code(429).header('retry-after', String(rl.retryAfterSeconds)).send({ code: 'RATE_LIMITED', message: 'Too many rooms created recently.', retryAfterSeconds: rl.retryAfterSeconds });
    try {
      const body = voiceRoomCreateSchema.parse(request.body);
      const room = await repository.createRoom(actor.userId, {
        title: body.title,
        ...(body.topic !== undefined ? { topic: body.topic } : {}),
        roomType: body.roomType,
        seatCount: body.seatCount,
        partnerSeatEnabled: body.partnerSeatEnabled,
        seatApprovalRequired: body.seatApprovalRequired,
        background: body.background,
        privacy: body.privacy,
        ...(body.passcode !== undefined ? { passcode: body.passcode } : {}),
        language: body.language,
        tags: body.tags,
        idempotencyKey: body.idempotencyKey,
      });
      return reply.code(201).send({ room });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.get('/v1/voice/rooms/:roomId', { schema: { params: voiceRoomParamsSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      return { room: await repository.getRoom(actor.userId, roomId) };
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/join', { schema: { params: voiceRoomParamsSchema, body: voiceRoomJoinSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceRoomJoinSchema.parse(request.body);
      return await repository.joinRoom(actor.userId, roomId, body.passcode);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/leave', { schema: { params: voiceRoomParamsSchema, body: leaveBodySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = leaveBodySchema.parse(request.body);
      return await repository.leaveRoom(actor.userId, roomId, Boolean(body.endForAll));
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/disconnect', { schema: { params: voiceRoomParamsSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const room = await repository.markDisconnected(actor.userId, roomId);
      return { room };
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.patch('/v1/voice/rooms/:roomId', { schema: { params: voiceRoomParamsSchema, body: voiceRoomUpdateSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceRoomUpdateSchema.parse(request.body);
      return await repository.updateRoom(actor.userId, roomId, {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.topic !== undefined ? { topic: body.topic } : {}),
        ...(body.background !== undefined ? { background: body.background } : {}),
        ...(body.privacy !== undefined ? { privacy: body.privacy } : {}),
        ...(body.passcode !== undefined ? { passcode: body.passcode } : {}),
        ...(body.seatCount !== undefined ? { seatCount: body.seatCount } : {}),
        ...(body.partnerSeatEnabled !== undefined ? { partnerSeatEnabled: body.partnerSeatEnabled } : {}),
        ...(body.seatApprovalRequired !== undefined ? { seatApprovalRequired: body.seatApprovalRequired } : {}),
        ...(body.slowModeSec !== undefined ? { slowModeSec: body.slowModeSec } : {}),
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/seats', { schema: { params: voiceRoomParamsSchema, body: voiceSeatActionSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceSeatActionSchema.parse(request.body);
      return await repository.seatAction(actor.userId, roomId, {
        action: body.action,
        ...(body.seatIndex !== undefined ? { seatIndex: body.seatIndex } : {}),
        ...(body.targetProfileId !== undefined ? { targetProfileId: body.targetProfileId } : {}),
        ...(body.micOn !== undefined ? { micOn: body.micOn } : {}),
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/game', { schema: { params: voiceRoomParamsSchema, body: voiceGameActionSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceGameActionSchema.parse(request.body);
      return await repository.gameAction(actor.userId, roomId, body);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/expression', { schema: { params: voiceRoomParamsSchema, body: voiceSeatExpressionSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    const rl = await rateLimiter.consume(`expr:${actor.userId}`, 10, 15);
    if (!rl.allowed) return reply.code(429).send({ code: 'RATE_LIMITED', retryAfterSeconds: rl.retryAfterSeconds });
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceSeatExpressionSchema.parse(request.body);
      const room = await repository.getRoom(actor.userId, roomId);
      const profile = await repository.getSelfProfile(actor.userId);
      const spec = VOICE_SEAT_EXPRESSIONS.find((e) => e.id === body.expressionId)!;
      return {
        roomId: room.id,
        profileId: profile?.profileId,
        seatIndex: room.mySeatIndex,
        expressionId: spec.id,
        emoji: spec.emoji,
        label: spec.label,
        atMs: Date.now(),
      };
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.get('/v1/voice/rooms/:roomId/chat', { schema: { params: voiceRoomParamsSchema, querystring: chatQuerySchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const { limit } = chatQuerySchema.parse(request.query);
      return await repository.listChat(actor.userId, roomId, limit);
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/chat', { schema: { params: voiceRoomParamsSchema, body: voiceChatCreateSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    const rl = await rateLimiter.consume(`chat:${actor.userId}`, repository.economyConfig.chatRateLimitPerWindow, repository.economyConfig.chatRateWindowSeconds);
    if (!rl.allowed) return reply.code(429).header('retry-after', String(rl.retryAfterSeconds)).send({ code: 'CHAT_RATE_LIMITED', message: 'Slow down a moment.', retryAfterSeconds: rl.retryAfterSeconds });
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceChatCreateSchema.parse(request.body);
      return reply.code(201).send(await repository.sendChat(actor.userId, roomId, body.body, body.idempotencyKey));
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/gifts', { schema: { params: voiceRoomParamsSchema, body: voiceGiftSendSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    const rl = await rateLimiter.consume(`gift:${actor.userId}`, repository.economyConfig.giftRateLimitPerWindow, repository.economyConfig.giftRateWindowSeconds);
    if (!rl.allowed) return reply.code(429).header('retry-after', String(rl.retryAfterSeconds)).send({ code: 'GIFT_RATE_LIMITED', message: 'Too many gifts too quickly.', retryAfterSeconds: rl.retryAfterSeconds });
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceGiftSendSchema.parse(request.body);
      return reply.code(201).send(
        await repository.sendGift(actor.userId, roomId, {
          giftId: body.giftId,
          quantity: body.quantity,
          targetMode: body.targetMode,
          ...(body.recipientProfileId !== undefined ? { recipientProfileId: body.recipientProfileId } : {}),
          idempotencyKey: body.idempotencyKey,
        }),
      );
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/moderate', { schema: { params: voiceRoomParamsSchema, body: voiceModerationSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const body = voiceModerationSchema.parse(request.body);
      return await repository.moderateRoom(actor.userId, roomId, {
        action: body.action,
        ...(body.targetProfileId !== undefined ? { targetProfileId: body.targetProfileId } : {}),
        ...(body.slowModeSec !== undefined ? { slowModeSec: body.slowModeSec } : {}),
        ...(body.reason !== undefined ? { reason: body.reason } : {}),
      });
    } catch (err) { return handleVoiceErr(reply, err); }
  });

  app.post('/v1/voice/rooms/:roomId/audio-token', { schema: { params: voiceRoomParamsSchema } }, async (request, reply) => {
    const actor = requireVoiceActor(request, reply);
    if (!actor) return reply;
    try {
      const { roomId } = voiceRoomParamsSchema.parse(request.params);
      const room = await repository.getRoom(actor.userId, roomId);
      const profile = await repository.getSelfProfile(actor.userId);
      if (!profile) return reply.code(403).send({ code: 'VOICE_PROFILE_REQUIRED' });
      const mySeat = room.seats.find((s) => s.occupant?.profileId === profile.profileId);
      const isInHall = room.members.some((m) => m.profile.profileId === profile.profileId);
      const canPublish = Boolean(isInHall && !mySeat?.mutedByHost);
      if (!livekit) {
        return { configured: false, url: '', roomName: `voice-realm-${room.id}`, token: '', canPublish, expiresAt: new Date(Date.now() + 3600_000).toISOString() };
      }
      return await livekit.createAudioToken(profile.profileId, profile.displayName, `voice-realm-${room.id}`, canPublish);
    } catch (err) { return handleVoiceErr(reply, err); }
  });
}
