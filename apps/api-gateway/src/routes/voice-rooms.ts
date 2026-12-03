import type { FastifyInstance } from 'fastify';
import {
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
import {
  authorizeVoiceGatewayActor,
  emitVoiceBroadcast,
  registerVoiceProfileGatewayRoutes,
  VOICE_DOWN,
  type VoiceGatewayDeps,
} from './voice-rooms-profile.js';

const leaveBodySchema = z.object({ endForAll: z.boolean().optional() }).strict();
const chatQuerySchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(60) }).strict();

export function registerVoiceRoomsGatewayRoutes(app: FastifyInstance, deps: VoiceGatewayDeps): void {
  registerVoiceProfileGatewayRoutes(app, deps);
  const { voiceClient, messagingClient } = deps;

  app.get('/v1/voice/rooms', { schema: { querystring: voiceLobbyQuerySchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const q = voiceLobbyQuerySchema.parse(request.query);
    const qs = new URLSearchParams({ tab: q.tab, limit: String(q.limit) });
    if (q.q) qs.set('q', q.q);
    if (q.language) qs.set('language', q.language);
    if (q.tag) qs.set('tag', q.tag);
    if (q.cursor) qs.set('cursor', q.cursor);
    try {
      const res = await voiceClient.get(`/v1/voice/rooms?${qs.toString()}`, actor.userId, request.id, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.get('/v1/voice/rankings', { schema: { querystring: voiceRankingQuerySchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const q = voiceRankingQuerySchema.parse(request.query);
    const qs = new URLSearchParams({ window: q.window, kind: q.kind, limit: String(q.limit) });
    try {
      const res = await voiceClient.get(`/v1/voice/rankings?${qs.toString()}`, actor.userId, request.id, actor.headers);
      return reply.code(res.status).send(res.body);
    } catch { return reply.code(503).send({ code: VOICE_DOWN, requestId: request.id }); }
  });

  app.post('/v1/voice/rooms', { schema: { body: voiceRoomCreateSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const res = await voiceClient.request('/v1/voice/rooms', actor.userId, request.id, voiceRoomCreateSchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
        event: 'voice:lobby-event',
        payload: { kind: 'ROOM_CREATED', atMs: Date.now() },
        broadcastLobby: true,
      });
    }
    return reply.code(res.status).send(res.body);
  });

  app.get('/v1/voice/rooms/:roomId', { schema: { params: voiceRoomParamsSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.get(`/v1/voice/rooms/${encodeURIComponent(roomId)}`, actor.userId, request.id, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/join', { schema: { params: voiceRoomParamsSchema, body: voiceRoomJoinSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/join`, actor.userId, request.id, voiceRoomJoinSchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { room?: Record<string, unknown>; joinNotice?: Record<string, unknown> | null; duoAnnouncement?: Record<string, unknown> | null };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:room-state', payload: { room: b.room }, broadcastLobby: true });
      if (b.joinNotice) await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.joinNotice } });
      if (b.duoAnnouncement) await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.duoAnnouncement } });
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/leave', { schema: { params: voiceRoomParamsSchema, body: leaveBodySchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/leave`, actor.userId, request.id, leaveBodySchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { room?: Record<string, unknown>; ended?: boolean };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
        roomId,
        event: b.ended ? 'voice:room-ended' : 'voice:room-state',
        payload: { room: b.room, ended: Boolean(b.ended) },
        broadcastLobby: true,
      });
    }
    return reply.code(res.status).send(res.body);
  });

  app.patch('/v1/voice/rooms/:roomId', { schema: { params: voiceRoomParamsSchema, body: voiceRoomUpdateSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.patch) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.patch(`/v1/voice/rooms/${encodeURIComponent(roomId)}`, actor.userId, request.id, voiceRoomUpdateSchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { room?: Record<string, unknown>; systemMessage?: Record<string, unknown> | null };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:room-state', payload: { room: b.room }, broadcastLobby: true });
      if (b.systemMessage) await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.systemMessage } });
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/seats', { schema: { params: voiceRoomParamsSchema, body: voiceSeatActionSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const body = voiceSeatActionSchema.parse(request.body);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/seats`, actor.userId, request.id, body, false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { room?: Record<string, unknown>; systemMessage?: Record<string, unknown> | null };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
        roomId,
        event: 'voice:room-state',
        payload: { room: b.room },
        ...(body.targetProfileId ? { targetProfileIds: [body.targetProfileId] } : {}),
        broadcastLobby: body.action === 'TAKE' || body.action === 'LEAVE' || body.action === 'REMOVE_FROM_SEAT',
      });
      if (b.systemMessage) await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.systemMessage } });
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/game', { schema: { params: voiceRoomParamsSchema, body: voiceGameActionSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const body = voiceGameActionSchema.parse(request.body);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/game`, actor.userId, request.id, body, false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { room?: Record<string, unknown>; systemMessage?: Record<string, unknown> | null };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:room-state', payload: { room: b.room } });
      if (b.systemMessage) {
        await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.systemMessage } });
      }
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/expression', { schema: { params: voiceRoomParamsSchema, body: voiceSeatExpressionSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/expression`, actor.userId, request.id, voiceSeatExpressionSchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:seat-expression', payload: res.body as Record<string, unknown> });
    }
    return reply.code(res.status).send(res.body);
  });

  app.get('/v1/voice/rooms/:roomId/chat', { schema: { params: voiceRoomParamsSchema, querystring: chatQuerySchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient?.get) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const { limit } = chatQuerySchema.parse(request.query);
    const res = await voiceClient.get(`/v1/voice/rooms/${encodeURIComponent(roomId)}/chat?limit=${limit}`, actor.userId, request.id, actor.headers);
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/chat', { schema: { params: voiceRoomParamsSchema, body: voiceChatCreateSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/chat`, actor.userId, request.id, voiceChatCreateSchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { message?: Record<string, unknown> };
      if (b.message) await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.message } });
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/gifts', { schema: { params: voiceRoomParamsSchema, body: voiceGiftSendSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/gifts`, actor.userId, request.id, voiceGiftSendSchema.parse(request.body), false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { receipt?: { chatMessage?: Record<string, unknown>; recipients?: Array<{ leveledUp?: boolean }> }; room?: Record<string, unknown> };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:gift', payload: { receipt: b.receipt, room: b.room }, broadcastLobby: true });
      if (b.receipt?.chatMessage) {
        await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.receipt.chatMessage } });
      }
      if (b.receipt?.recipients?.some((r) => r.leveledUp)) {
        await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
          roomId,
          event: 'voice:level-up',
          payload: { recipients: b.receipt.recipients.filter((r) => r.leveledUp) },
        });
      }
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/moderate', { schema: { params: voiceRoomParamsSchema, body: voiceModerationSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const body = voiceModerationSchema.parse(request.body);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/moderate`, actor.userId, request.id, body, false, actor.headers);
    if (res.status < 300) {
      const b = res.body as { room?: Record<string, unknown>; systemMessage?: Record<string, unknown> | null; affectedProfileId?: string };
      await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:room-state', payload: { room: b.room } });
      if (body.action === 'CLEAR_CHAT') {
        await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat-cleared', payload: { roomId } });
      }
      if ((body.action === 'KICK' || body.action === 'BAN') && b.affectedProfileId) {
        await emitVoiceBroadcast(messagingClient, actor.userId, request.id, {
          roomId,
          event: 'voice:kicked',
          payload: { roomId, profileId: b.affectedProfileId, action: body.action },
          targetProfileIds: [b.affectedProfileId],
        });
      }
      if (b.systemMessage) await emitVoiceBroadcast(messagingClient, actor.userId, request.id, { roomId, event: 'voice:chat', payload: { message: b.systemMessage } });
    }
    return reply.code(res.status).send(res.body);
  });

  app.post('/v1/voice/rooms/:roomId/audio-token', { schema: { params: voiceRoomParamsSchema } }, async (request, reply) => {
    const actor = await authorizeVoiceGatewayActor(request, reply, deps);
    if (!actor || !voiceClient) return reply;
    const { roomId } = voiceRoomParamsSchema.parse(request.params);
    const res = await voiceClient.request(`/v1/voice/rooms/${encodeURIComponent(roomId)}/audio-token`, actor.userId, request.id, {}, false, actor.headers);
    return reply.code(res.status).send(res.body);
  });
}
