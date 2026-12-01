import type { Socket } from 'socket.io';
import { z } from 'zod';

export const voiceRoomChannel = (roomId: string): string => `voice:${roomId}`;
export const voiceProfileChannel = (profileId: string): string => `voice-profile:${profileId}`;
export const VOICE_LOBBY_CHANNEL = 'voice:lobby';

export type VoiceRealtimeEventType =
  | 'voice:lobby-event'
  | 'voice:room-state'
  | 'voice:chat'
  | 'voice:chat-cleared'
  | 'voice:seat-expression'
  | 'voice:gift'
  | 'voice:level-up'
  | 'voice:bond-event'
  | 'voice:kicked'
  | 'voice:room-ended'
  | 'voice:avatar-move'
  | 'voice:avatar-emote';

export type VoiceAuthorizer = (
  userId: string,
  roomId?: string,
) => Promise<{ allowed: boolean; profileId?: string; code?: string }>;

export type VoiceDisconnectNotifier = (userId: string, roomId: string) => Promise<void>;

const joinRoomSchema = z.object({ roomId: z.string().uuid() }).strict();
const avatarMoveSchema = z
  .object({
    roomId: z.string().uuid(),
    x: z.number().min(-18).max(18),
    y: z.number().min(-2).max(4),
    z: z.number().min(-18).max(18),
    rotY: z.number().min(-15).max(15),
    speed: z.number().min(0).max(10),
    animState: z.enum(['IDLE', 'WALK', 'TURN', 'SIT', 'STAND', 'REACT']),
    seatIndex: z.number().int().nullable(),
    micOn: z.boolean(),
    speaking: z.boolean(),
  })
  .strict();
const avatarEmoteSchema = z
  .object({
    roomId: z.string().uuid(),
    emote: z.enum(['WAVE', 'CLAP', 'CHEER', 'BOW', 'HEART']),
  })
  .strict();

export const createHttpVoiceAuthorizer = (voiceServiceUrl: string | undefined): VoiceAuthorizer => {
  const base = voiceServiceUrl?.replace(/\/+$/, '');
  return async (userId: string, roomId?: string) => {
    if (!base) return { allowed: false, code: 'VOICE_SERVICE_UNAVAILABLE' };
    try {
      const qs = roomId ? `?roomId=${encodeURIComponent(roomId)}` : '';
      const res = await fetch(`${base}/v1/voice/socket-authorize${qs}`, {
        method: 'GET',
        headers: { 'x-genx-user-id': userId },
        signal: AbortSignal.timeout(4_000),
      });
      const body = (await res.json().catch(() => ({}))) as { allowed?: boolean; profileId?: string; code?: string };
      return {
        allowed: res.ok && Boolean(body.allowed),
        ...(body.profileId ? { profileId: body.profileId } : {}),
        ...(body.code ? { code: body.code } : {}),
      };
    } catch {
      return { allowed: false, code: 'VOICE_SERVICE_UNAVAILABLE' };
    }
  };
};

export const createHttpVoiceDisconnectNotifier = (voiceServiceUrl: string | undefined): VoiceDisconnectNotifier => {
  const base = voiceServiceUrl?.replace(/\/+$/, '');
  return async (userId: string, roomId: string) => {
    if (!base) return;
    try {
      await fetch(`${base}/v1/voice/rooms/${encodeURIComponent(roomId)}/disconnect`, {
        method: 'POST',
        headers: { 'x-genx-user-id': userId },
        signal: AbortSignal.timeout(3_000),
      });
    } catch { /* best-effort grace trigger */ }
  };
};

export const bindVoiceSocketHandlers = (
  socket: Socket,
  authorizer: VoiceAuthorizer | undefined,
  onDisconnectFromRoom?: VoiceDisconnectNotifier,
): void => {
  const joinedRooms = new Set<string>();
  let voiceProfileId: string | null = null;
  let lastMoveAt = 0;

  socket.on('voice:lobby-subscribe', async (callback?: (res: { ok: boolean; code?: string }) => void) => {
    const userId = (socket.data as { userId?: string }).userId;
    if (!userId) { callback?.({ ok: false, code: 'UNAUTHENTICATED' }); return; }
    if (authorizer) {
      const auth = await authorizer(userId);
      if (!auth.allowed) { callback?.({ ok: false, code: auth.code ?? 'VOICE_ACCESS_DENIED' }); return; }
      if (auth.profileId) {
        voiceProfileId = auth.profileId;
        await socket.join(voiceProfileChannel(auth.profileId));
      }
    }
    await socket.join(VOICE_LOBBY_CHANNEL);
    callback?.({ ok: true });
  });

  socket.on('voice:lobby-unsubscribe', async () => {
    await socket.leave(VOICE_LOBBY_CHANNEL);
  });

  socket.on('voice:join', async (input: unknown, callback?: (res: { ok: boolean; code?: string }) => void) => {
    const parsed = joinRoomSchema.safeParse(input);
    if (!parsed.success) { callback?.({ ok: false, code: 'INVALID_INPUT' }); return; }
    const userId = (socket.data as { userId?: string }).userId;
    if (!userId) { callback?.({ ok: false, code: 'UNAUTHENTICATED' }); return; }
    if (authorizer) {
      const auth = await authorizer(userId, parsed.data.roomId);
      if (!auth.allowed) { callback?.({ ok: false, code: auth.code ?? 'VOICE_ACCESS_DENIED' }); return; }
      if (auth.profileId) {
        voiceProfileId = auth.profileId;
        await socket.join(voiceProfileChannel(auth.profileId));
      }
    }
    joinedRooms.add(parsed.data.roomId);
    await socket.join(voiceRoomChannel(parsed.data.roomId));
    callback?.({ ok: true });
  });

  socket.on('voice:avatar-move', (input: unknown) => {
    const now = Date.now();
    if (now - lastMoveAt < 38) return;
    const parsed = avatarMoveSchema.safeParse(input);
    if (!parsed.success || !voiceProfileId || !joinedRooms.has(parsed.data.roomId)) return;
    lastMoveAt = now;
    socket.to(voiceRoomChannel(parsed.data.roomId)).emit('voice:avatar-move', {
      ...parsed.data,
      profileId: voiceProfileId,
      atMs: now,
    });
  });

  socket.on('voice:avatar-emote', (input: unknown) => {
    const parsed = avatarEmoteSchema.safeParse(input);
    if (!parsed.success || !voiceProfileId || !joinedRooms.has(parsed.data.roomId)) return;
    socket.to(voiceRoomChannel(parsed.data.roomId)).emit('voice:avatar-emote', {
      ...parsed.data,
      profileId: voiceProfileId,
      atMs: Date.now(),
    });
  });

  socket.on('voice:leave', async (input: unknown) => {
    const parsed = joinRoomSchema.safeParse(input);
    if (parsed.success) {
      joinedRooms.delete(parsed.data.roomId);
      await socket.leave(voiceRoomChannel(parsed.data.roomId));
    }
  });

  socket.on('disconnect', () => {
    const userId = (socket.data as { userId?: string }).userId;
    if (!userId || !onDisconnectFromRoom) return;
    for (const roomId of joinedRooms) {
      void onDisconnectFromRoom(userId, roomId).catch(() => undefined);
    }
    joinedRooms.clear();
  });
};

export interface VoiceSocketBroadcaster {
  to(room: string): { emit(event: string, payload: unknown): boolean };
}

export const broadcastVoiceEvent = (
  io: VoiceSocketBroadcaster,
  roomId: string,
  event: VoiceRealtimeEventType,
  payload: Record<string, unknown>,
  extraRooms: readonly string[] = [],
): void => {
  const seen = new Set<string>();
  const targets = roomId ? [voiceRoomChannel(roomId), ...extraRooms] : [...extraRooms];
  for (const r of targets) {
    if (!r || seen.has(r)) continue;
    seen.add(r);
    io.to(r).emit(event, payload);
  }
};
