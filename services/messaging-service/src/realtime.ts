import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { z } from 'zod';
import type { DmPresenceHelper } from './dm-presence.js';
import { authFromSocketToken, extractSocketToken, type RealtimeSessionValidator } from './realtime-auth.js';
import type { DmMessageView } from './dm-types.js';
import type { SentDmEventPayload } from './dm-service.js';
import type { DmCallCoordinator } from './call-realtime.js';
import { canViewerJoinPostRoom, postRoom, type PostRealtimeEventType } from './post-realtime.js';
import { bindWatchSocketHandlers, type WatchRoomAuthorizer } from './watch-realtime.js';
import { bindVoiceSocketHandlers, type VoiceAuthorizer, type VoiceDisconnectNotifier } from './voice-realtime.js';
import type { DmReadService } from './dm-read-queries.js';
import type { PrismaClient } from './generated/prisma/index.js';
import type { PresenceRecord, PresenceStatus, PresenceStore, PresenceVisibilityCheck } from './presence.js';
import type { MessageRecord, MessagingRepository } from './repository.js';

type JoinInput = { conversationId: string };
type ActiveConvInput = { conversationId: string | null };
type TypingInput = { conversationId: string; active: boolean };
type ConvIdInput = { conversationId: string };
type HeartbeatInput = { status: PresenceStatus };
type JoinResult = { ok: true } | { ok: false; code: 'CONVERSATION_ACCESS_DENIED' | 'INVALID_INPUT' };
type HeartbeatResult = { ok: true } | { ok: false; code: 'INVALID_INPUT' | 'SESSION_EXPIRED' };

interface ClientEvents {
  'conversation:join': (input: JoinInput, callback: (result: JoinResult) => void) => void;
  'conversation:active': (input: ActiveConvInput) => void;
  'conversation:typing': (input: TypingInput) => void;
  'typing:start': (input: ConvIdInput) => void;
  'typing:stop': (input: ConvIdInput) => void;
  'presence:heartbeat': (input: HeartbeatInput, callback?: (result: HeartbeatResult) => void) => void;
  'post:join': (input: { postId: string }, callback?: (result: { ok: boolean }) => void) => void;
  'post:leave': (input: { postId: string }) => void;
}
export type RealtimeMessage = Omit<MessageRecord, 'createdAt' | 'editedAt' | 'unsentAt' | 'vanishAt'> & {
  createdAt: string;
  editedAt: string | null;
  unsentAt: string | null;
  vanishAt: string | null;
};
interface ServerEvents {
  'conversation:typing': (input: TypingInput & { userId: string }) => void;
  'typing:start': (input: ConvIdInput & { userId: string }) => void;
  'typing:stop': (input: ConvIdInput & { userId: string }) => void;
  'conversation:message': (input: RealtimeMessage) => void;
  'message:new': (input: DmMessageView & { conversationStatus?: string }) => void;
  'message:unsent': (input: { messageId: string; conversationId: string; unsentAt: string }) => void;
  'message:reaction': (input: { messageId: string; conversationId: string; userId: string; emoji: string; reactions: Array<{ userId: string; emoji: string; createdAt: string }> }) => void;
  'conversation:read': (input: { conversationId: string; userId: string; readAt: string }) => void;
  'conversation:accepted': (input: { conversationId: string; acceptedBy: string; systemMessage: DmMessageView }) => void;
  'notification:new': (input: { notification: unknown; unreadCount: number; pendingFollowRequestsCount?: number }) => void;
  'notification:updated': (input: {
    notification?: unknown;
    deletedId?: string;
    readIds?: string[];
    readAll?: boolean;
    unreadCount: number;
    pendingFollowRequestsCount?: number;
  }) => void;
  'follow:accepted': (input: { targetUserId: string; targetUsername?: string }) => void;
  'session:expired': (input: { code: string }) => void;
  'presence:update': (input: PresenceRecord) => void;
  'presence:online': (input: { userId: string; online: true; lastActiveAt: string }) => void;
  'presence:offline': (input: { userId: string; online: false; lastActiveAt: string }) => void;
  'comment-new': (payload: Record<string, unknown>) => void;
  'comment-deleted': (payload: Record<string, unknown>) => void;
  'comment-like': (payload: Record<string, unknown>) => void;
}
interface SocketData {
  userId: string;
  sessionId?: string | undefined;
  activeConversationId?: string | null | undefined;
}

export type { RealtimeSessionValidator } from './realtime-auth.js';

export type RealtimeGatewayOptions = {
  presenceStore?: PresenceStore | undefined;
  presenceVisibilityCheck?: PresenceVisibilityCheck | undefined;
  dmPresence?: DmPresenceHelper | undefined;
  dmReader?: DmReadService | undefined;
  prisma?: PrismaClient | undefined;
  callCoordinator?: DmCallCoordinator | undefined;
  sessionValidator?: RealtimeSessionValidator | undefined;
  watchAuthorizer?: WatchRoomAuthorizer | undefined;
  voiceAuthorizer?: VoiceAuthorizer | undefined;
  voiceDisconnectNotifier?: VoiceDisconnectNotifier | undefined;
};

const uuid = z.string().uuid();
const joinSchema = z.object({ conversationId: uuid }).strict();
const activeConvSchema = z.object({ conversationId: uuid.nullable() }).strict();
const typingSchema = z.object({ conversationId: uuid, active: z.boolean() }).strict();
const heartbeatSchema = z.object({ status: z.enum(['ONLINE', 'AWAY', 'OFFLINE']) }).strict();
const room = (conversationId: string): string => `conversation:${conversationId}`;
const userRoom = (userId: string): string => `user:${userId}`;

export type MessagingRealtimeServer = Server<ClientEvents, ServerEvents, {}, SocketData>;

const emitToTargets = <K extends keyof ServerEvents>(
  io: MessagingRealtimeServer,
  conversationId: string,
  memberIds: readonly string[],
  event: K,
  ...args: Parameters<ServerEvents[K]>
) => {
  let chain = io.to(room(conversationId));
  for (const uid of memberIds) chain = chain.to(userRoom(uid));
  chain.emit(event, ...args);
};

export const broadcastDmSent = (io: MessagingRealtimeServer, payload: SentDmEventPayload): void => {
  if (!payload.messageByRecipient) {
    emitToTargets(io, payload.message.conversationId, payload.memberIds, 'message:new', {
      ...payload.message,
      conversationStatus: payload.conversationStatus,
    });
    return;
  }
  const convRoom = room(payload.message.conversationId);
  io.to(convRoom).emit('message:new', {
    ...payload.message,
    conversationStatus: payload.conversationStatus,
  });
  for (const uid of payload.memberIds) {
    const view = payload.messageByRecipient[uid] ?? payload.message;
    io.to(userRoom(uid)).emit('message:new', {
      ...view,
      conversationStatus: payload.conversationStatus,
    });
  }
};

export const broadcastDmUnsent = (
  io: MessagingRealtimeServer,
  payload: { messageId: string; conversationId: string; memberIds: string[]; unsentAt: string },
): void => {
  emitToTargets(io, payload.conversationId, payload.memberIds, 'message:unsent', {
    messageId: payload.messageId,
    conversationId: payload.conversationId,
    unsentAt: payload.unsentAt,
  });
};

export const broadcastDmReaction = (
  io: MessagingRealtimeServer,
  payload: { messageId: string; conversationId: string; userId: string; emoji: string; memberIds: string[]; reactions: Array<{ userId: string; emoji: string; createdAt: string }> },
): void => {
  emitToTargets(io, payload.conversationId, payload.memberIds, 'message:reaction', {
    messageId: payload.messageId,
    conversationId: payload.conversationId,
    userId: payload.userId,
    emoji: payload.emoji,
    reactions: payload.reactions,
  });
};

export const broadcastDmRead = (
  io: MessagingRealtimeServer,
  payload: { conversationId: string; userId: string; memberIds: string[]; readAt: string },
): void => {
  emitToTargets(io, payload.conversationId, payload.memberIds, 'conversation:read', {
    conversationId: payload.conversationId,
    userId: payload.userId,
    readAt: payload.readAt,
  });
};

export const broadcastDmAccepted = (
  io: MessagingRealtimeServer,
  payload: { conversationId: string; acceptedBy: string; memberIds: string[]; systemMessage: DmMessageView },
): void => {
  emitToTargets(io, payload.conversationId, payload.memberIds, 'conversation:accepted', {
    conversationId: payload.conversationId,
    acceptedBy: payload.acceptedBy,
    systemMessage: payload.systemMessage,
  });
};

export const broadcastNotificationNew = (
  io: MessagingRealtimeServer,
  recipientId: string,
  payload: { notification: unknown; unreadCount: number; pendingFollowRequestsCount?: number },
): void => {
  io.to(userRoom(recipientId)).emit('notification:new', payload);
};

export const broadcastNotificationUpdated = (
  io: MessagingRealtimeServer,
  recipientId: string,
  payload: { notification?: unknown; deletedId?: string; readIds?: string[]; readAll?: boolean; unreadCount: number; pendingFollowRequestsCount?: number },
): void => {
  io.to(userRoom(recipientId)).emit('notification:updated', payload);
};

export const broadcastFollowAccepted = (
  io: MessagingRealtimeServer,
  requesterId: string,
  payload: { targetUserId: string; targetUsername?: string },
): void => {
  io.to(userRoom(requesterId)).emit('follow:accepted', payload);
};

export const broadcastPostRealtimeEvent = (
  io: MessagingRealtimeServer,
  type: PostRealtimeEventType,
  postId: string,
  payload: Record<string, unknown>,
): void => {
  io.to(postRoom(postId)).emit(type, payload);
};

export const hasActiveConversationView = (
  io: MessagingRealtimeServer,
  userId: string,
  conversationId: string,
): boolean => {
  for (const sock of io.sockets.sockets.values()) {
    if (sock.data.userId === userId && sock.data.activeConversationId === conversationId) {
      return true;
    }
  }
  return false;
};

const isPresenceStore = (value: PresenceStore | RealtimeGatewayOptions | undefined): value is PresenceStore =>
  Boolean(value && typeof value === 'object' && 'heartbeat' in value && typeof value.heartbeat === 'function');

export const broadcastMessage = (io: Server<ClientEvents, ServerEvents, {}, SocketData>, message: MessageRecord): void => {
  io.to(room(message.conversationId)).emit('conversation:message', {
    ...message,
    createdAt: message.createdAt.toISOString(),
    editedAt: message.editedAt?.toISOString() ?? null,
    unsentAt: message.unsentAt?.toISOString() ?? null,
    vanishAt: message.vanishAt?.toISOString() ?? null,
  });
};

export const broadcastPresence = async (
  io: Server<ClientEvents, ServerEvents, {}, SocketData>,
  record: PresenceRecord,
  presenceStore?: PresenceStore,
  presenceVisibilityCheck?: PresenceVisibilityCheck,
): Promise<void> => {
  if (!presenceVisibilityCheck || !presenceStore) {
    io.emit('presence:update', record);
    return;
  }
  const sockets = [...io.sockets.sockets.values()];
  await Promise.all(
    sockets.map(async (targetSocket) => {
      const viewerId = targetSocket.data.userId;
      if (!viewerId) return;
      if (viewerId === record.userId) {
        targetSocket.emit('presence:update', record);
        return;
      }
      try {
        const decision = await presenceVisibilityCheck(viewerId, record.userId);
        const policy = typeof decision === 'string' ? { visibility: decision } : decision;
        const allowed =
          policy.visibility === 'EVERYONE' ||
          (policy.visibility === 'FOLLOWERS' && policy.isFollower === true);
        if (allowed) {
          targetSocket.emit('presence:update', record);
        }
      } catch {
        // Fail closed on visibility check errors.
      }
    }),
  );
};

export const attachRealtimeGateway = (
  server: HttpServer,
  repository: MessagingRepository,
  secret: string,
  webOrigin?: string | string[],
  presenceOrOptions?: PresenceStore | RealtimeGatewayOptions,
): Server<ClientEvents, ServerEvents, {}, SocketData> => {
  const options: RealtimeGatewayOptions = isPresenceStore(presenceOrOptions)
    ? { presenceStore: presenceOrOptions }
    : (presenceOrOptions ?? {});
  const { presenceStore, presenceVisibilityCheck, dmPresence, dmReader, prisma, callCoordinator, sessionValidator, watchAuthorizer, voiceAuthorizer, voiceDisconnectNotifier } = options;
  const typingThrottle = new Map<string, number>();

  const resolvedOrigin = typeof webOrigin === 'string' && webOrigin.includes(',')
    ? webOrigin.split(',').map((s) => s.trim()).filter(Boolean)
    : (webOrigin ?? false);
  const io = new Server<ClientEvents, ServerEvents, {}, SocketData>(server, { cors: { origin: resolvedOrigin, credentials: true } });
  callCoordinator?.attachIo(io);
  io.use(async (socket, next) => {
    const token = extractSocketToken(socket);
    if (!token) return next(new Error('UNAUTHENTICATED'));
    const result = await authFromSocketToken(token, secret, sessionValidator);
    if ('error' in result) return next(new Error(result.error));
    socket.data.userId = result.userId;
    socket.data.sessionId = result.sessionId;
    next();
  });

  const publishPresence = async (userId: string, status: PresenceStatus): Promise<void> => {
    if (presenceStore) {
      const record = await presenceStore.heartbeat(userId, status);
      if (!dmPresence) await broadcastPresence(io, record, presenceStore, presenceVisibilityCheck);
    }
    if (dmPresence) {
      const { showActivityStatus, lastActiveAt } = await dmPresence.touchLastActive(userId);
      if (!showActivityStatus) return;
      const peers = await dmPresence.activeChattedPeerIds(userId);
      for (const peerId of peers) {
        io.to(userRoom(peerId)).emit(status === 'ONLINE' ? 'presence:online' : 'presence:offline', {
          userId,
          online: status === 'ONLINE',
          lastActiveAt,
        } as never);
        io.to(userRoom(peerId)).emit('presence:update', { userId, status, updatedAt: lastActiveAt });
      }
    }
  };

  io.on('connection', (socket) => {
    void socket.join(userRoom(socket.data.userId));
    callCoordinator?.bindSocket(socket as never);
    bindWatchSocketHandlers(socket as never, watchAuthorizer);
    bindVoiceSocketHandlers(socket as never, voiceAuthorizer, voiceDisconnectNotifier);

    socket.on('conversation:join', async (input, callback) => {
      const parsed = joinSchema.safeParse(input);
      if (!parsed.success) return typeof callback === 'function' ? callback({ ok: false, code: 'INVALID_INPUT' }) : undefined;
      if (!await repository.isMember(socket.data.userId, parsed.data.conversationId)) {
        return typeof callback === 'function' ? callback({ ok: false, code: 'CONVERSATION_ACCESS_DENIED' }) : undefined;
      }
      await socket.join(room(parsed.data.conversationId));
      if (typeof callback === 'function') callback({ ok: true });
    });

    const postJoinSchema = z.object({ postId: z.string().uuid() }).strict();
    socket.on('post:join', async (input, callback) => {
      const parsed = postJoinSchema.safeParse(input);
      if (!parsed.success) {
        if (typeof callback === 'function') callback({ ok: false });
        return;
      }
      const ok = await canViewerJoinPostRoom(prisma, dmReader, socket.data.userId, parsed.data.postId);
      if (!ok) {
        if (typeof callback === 'function') callback({ ok: false });
        return;
      }
      await socket.join(postRoom(parsed.data.postId));
      if (typeof callback === 'function') callback({ ok: true });
    });

    socket.on('post:leave', async (input) => {
      const parsed = postJoinSchema.safeParse(input);
      if (parsed.success) {
        await socket.leave(postRoom(parsed.data.postId));
      }
    });

    socket.on('conversation:active', async (input) => {
      const parsed = activeConvSchema.safeParse(input);
      if (!parsed.success) return;
      if (!parsed.data.conversationId) {
        socket.data.activeConversationId = null;
        return;
      }
      if (await repository.isMember(socket.data.userId, parsed.data.conversationId)) {
        socket.data.activeConversationId = parsed.data.conversationId;
      }
    });

    const emitTyping = async (conversationId: string, active: boolean) => {
      const inRoom = socket.rooms.has(room(conversationId)) || await repository.isMember(socket.data.userId, conversationId);
      if (!inRoom) return;
      if (active) {
        const key = `${socket.data.userId}:${conversationId}`;
        const prev = typingThrottle.get(key) ?? 0;
        const nowMs = Date.now();
        if (nowMs - prev < 1_200) return;
        typingThrottle.set(key, nowMs);
      }
      socket.to(room(conversationId)).emit('conversation:typing', { conversationId, active, userId: socket.data.userId });
      socket.to(room(conversationId)).emit(active ? 'typing:start' : 'typing:stop', { conversationId, userId: socket.data.userId });
    };

    socket.on('conversation:typing', (input) => {
      const parsed = typingSchema.safeParse(input);
      if (!parsed.success) return;
      void emitTyping(parsed.data.conversationId, parsed.data.active);
    });
    socket.on('typing:start', (input) => {
      const parsed = joinSchema.safeParse(input);
      if (parsed.success) void emitTyping(parsed.data.conversationId, true);
    });
    socket.on('typing:stop', (input) => {
      const parsed = joinSchema.safeParse(input);
      if (parsed.success) void emitTyping(parsed.data.conversationId, false);
    });

    socket.on('presence:heartbeat', async (input, callback) => {
      const parsed = heartbeatSchema.safeParse(input);
      if (!parsed.success) {
        if (typeof callback === 'function') callback({ ok: false, code: 'INVALID_INPUT' });
        return;
      }
      if (sessionValidator && socket.data.sessionId) {
        const check = await sessionValidator(socket.data.sessionId).catch(() => ({ valid: true, code: undefined }));
        if (!check.valid) {
          socket.emit('session:expired', { code: check.code ?? 'SESSION_EXPIRED' });
          if (typeof callback === 'function') callback({ ok: false, code: 'SESSION_EXPIRED' });
          socket.disconnect(true);
          return;
        }
      }
      if (presenceStore || dmPresence) {
        await publishPresence(socket.data.userId, parsed.data.status).catch(() => undefined);
      }
      if (typeof callback === 'function') callback({ ok: true });
    });

    socket.on('disconnect', () => {
      if (!presenceStore && !dmPresence) return;
      const hasOtherSocket = [...io.sockets.sockets.values()].some(
        (other) => other.id !== socket.id && other.data.userId === socket.data.userId,
      );
      if (!hasOtherSocket) {
        void publishPresence(socket.data.userId, 'OFFLINE').catch(() => undefined);
      }
    });

    if (presenceStore || dmPresence) {
      void publishPresence(socket.data.userId, 'ONLINE').catch(() => undefined);
    }
  });

  return io;
};
