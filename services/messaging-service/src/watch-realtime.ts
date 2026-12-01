import type { Socket } from 'socket.io';
import { z } from 'zod';

export const WATCH_LOBBY_ROOM = 'watch:lobby';
export const watchRoom = (partyId: string): string => `watch:${partyId}`;

export type WatchRealtimeEventType =
  | 'watch:state'
  | 'watch:chat'
  | 'watch:chat-cleared'
  | 'watch:reaction'
  | 'watch:effect'
  | 'watch:member-joined'
  | 'watch:member-left'
  | 'watch:member-media'
  | 'watch:hand-updated'
  | 'watch:queue-updated'
  | 'watch:settings-updated'
  | 'watch:privacy-updated'
  | 'watch:host-transferred'
  | 'watch:kicked'
  | 'watch:muted-by-host'
  | 'watch:room-ended'
  | 'watch:invite-updated'
  | 'watch:lobby-event';

export type WatchRoomAuthorizer = (userId: string, partyId: string) => Promise<boolean>;

const watchRoomJoinSchema = z.object({ partyId: z.string().uuid() }).strict();

export const createHttpWatchAuthorizer = (watchServiceUrl: string | undefined): WatchRoomAuthorizer => {
  const base = watchServiceUrl?.replace(/\/+$/, '');
  return async (userId: string, partyId: string): Promise<boolean> => {
    if (!base) return false;
    try {
      const res = await fetch(`${base}/v1/watch/parties/${encodeURIComponent(partyId)}`, {
        method: 'GET',
        headers: { 'x-genx-user-id': userId },
      });
      return res.ok;
    } catch {
      return false;
    }
  };
};

export const bindWatchSocketHandlers = (
  socket: Socket,
  authorizer: WatchRoomAuthorizer | undefined,
): void => {
  socket.on('watch:lobby-subscribe', async () => {
    await socket.join(WATCH_LOBBY_ROOM);
  });

  socket.on('watch:lobby-unsubscribe', async () => {
    await socket.leave(WATCH_LOBBY_ROOM);
  });

  socket.on('watch:join', async (input: unknown, callback?: (result: { ok: boolean; code?: string }) => void) => {
    const parsed = watchRoomJoinSchema.safeParse(input);
    if (!parsed.success) {
      callback?.({ ok: false, code: 'INVALID_INPUT' });
      return;
    }
    const userId = (socket.data as { userId?: string }).userId;
    if (!userId) {
      callback?.({ ok: false, code: 'UNAUTHENTICATED' });
      return;
    }
    const allowed = authorizer ? await authorizer(userId, parsed.data.partyId).catch(() => false) : true;
    if (!allowed) {
      callback?.({ ok: false, code: 'WATCH_INVITE_REQUIRED' });
      return;
    }
    await socket.join(watchRoom(parsed.data.partyId));
    callback?.({ ok: true });
  });

  socket.on('watch:leave', async (input: unknown) => {
    const parsed = watchRoomJoinSchema.safeParse(input);
    if (parsed.success) {
      await socket.leave(watchRoom(parsed.data.partyId));
    }
  });
};

export interface WatchSocketBroadcaster {
  to(room: string): { emit(event: string, payload: unknown): boolean };
}

export const broadcastWatchEvent = (
  io: WatchSocketBroadcaster,
  partyId: string,
  event: WatchRealtimeEventType,
  payload: Record<string, unknown>,
  extraRooms: readonly string[] = [],
): void => {
  const seen = new Set<string>();
  const rooms = partyId ? [watchRoom(partyId), ...extraRooms] : [...extraRooms];
  for (const r of rooms) {
    if (!r || seen.has(r)) continue;
    seen.add(r);
    io.to(r).emit(event, payload);
  }
};
