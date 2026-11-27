import type { Server as HttpServer } from 'node:http';
import { jwtVerify } from 'jose';
import { Server, type Socket } from 'socket.io';
import { z } from 'zod';
import type { PresenceRecord, PresenceStatus, PresenceStore, PresenceVisibilityCheck } from './presence.js';
import type { MessageRecord, MessagingRepository } from './repository.js';

type JoinInput = { conversationId: string };
type TypingInput = { conversationId: string; active: boolean };
type HeartbeatInput = { status: PresenceStatus };
type JoinResult = { ok: true } | { ok: false; code: 'CONVERSATION_ACCESS_DENIED' | 'INVALID_INPUT' };
type HeartbeatResult = { ok: true } | { ok: false; code: 'INVALID_INPUT' };

interface ClientEvents {
  'conversation:join': (input: JoinInput, callback: (result: JoinResult) => void) => void;
  'conversation:typing': (input: TypingInput) => void;
  'presence:heartbeat': (input: HeartbeatInput, callback?: (result: HeartbeatResult) => void) => void;
}
export type RealtimeMessage = Omit<MessageRecord, 'createdAt' | 'editedAt' | 'unsentAt' | 'vanishAt'> & {
  createdAt: string;
  editedAt: string | null;
  unsentAt: string | null;
  vanishAt: string | null;
};
interface ServerEvents {
  'conversation:typing': (input: TypingInput & { userId: string }) => void;
  'conversation:message': (input: RealtimeMessage) => void;
  'presence:update': (input: PresenceRecord) => void;
}
interface SocketData { userId: string; }

export type RealtimeGatewayOptions = {
  presenceStore?: PresenceStore | undefined;
  presenceVisibilityCheck?: PresenceVisibilityCheck | undefined;
};

const uuid = z.string().uuid();
const joinSchema = z.object({ conversationId: uuid }).strict();
const typingSchema = z.object({ conversationId: uuid, active: z.boolean() }).strict();
const heartbeatSchema = z.object({ status: z.enum(['ONLINE', 'AWAY', 'OFFLINE']) }).strict();
const room = (conversationId: string): string => `conversation:${conversationId}`;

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

const authFrom = async (
  token: string,
  secret: string
): Promise<{ userId: string } | { error: 'UNAUTHENTICATED' | 'FORBIDDEN_ANONYMOUS' }> => {
  try {
    const verified = await jwtVerify(token, new TextEncoder().encode(secret));
    const sub = verified.payload.sub;
    if (typeof sub !== 'string' || !uuid.safeParse(sub).success) return { error: 'UNAUTHENTICATED' };
    if (verified.payload.acct === 'ANONYMOUS') return { error: 'FORBIDDEN_ANONYMOUS' };
    if (typeof verified.payload.eat === 'string') {
      const expiresMs = Date.parse(verified.payload.eat);
      if (Number.isNaN(expiresMs) || expiresMs <= Date.now()) return { error: 'UNAUTHENTICATED' };
    }
    return { userId: sub };
  } catch {
    return { error: 'UNAUTHENTICATED' };
  }
};

const tokenFrom = (socket: Socket): string | undefined => {
  const token = socket.handshake.auth.token;
  if (typeof token === 'string' && token.trim().length > 0) return token.replace(/^Bearer\s+/i, '');
  const authorization = socket.handshake.headers.authorization;
  if (typeof authorization === 'string' && authorization.trim().length > 0) return authorization.replace(/^Bearer\s+/i, '');
  const cookieHeader = socket.handshake.headers.cookie;
  const sessionCookie = cookieHeader
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('genx_session='))
    ?.slice('genx_session='.length);
  if (!sessionCookie) return undefined;
  try {
    return decodeURIComponent(sessionCookie);
  } catch {
    return sessionCookie;
  }
};

export const attachRealtimeGateway = (
  server: HttpServer,
  repository: MessagingRepository,
  secret: string,
  webOrigin?: string,
  presenceOrOptions?: PresenceStore | RealtimeGatewayOptions,
): Server<ClientEvents, ServerEvents, {}, SocketData> => {
  const options: RealtimeGatewayOptions = isPresenceStore(presenceOrOptions)
    ? { presenceStore: presenceOrOptions }
    : (presenceOrOptions ?? {});
  const { presenceStore, presenceVisibilityCheck } = options;

  const io = new Server<ClientEvents, ServerEvents, {}, SocketData>(server, { cors: { origin: webOrigin ?? false, credentials: true } });
  io.use(async (socket, next) => {
    const token = tokenFrom(socket);
    if (!token) return next(new Error('UNAUTHENTICATED'));
    const result = await authFrom(token, secret);
    if ('error' in result) return next(new Error(result.error));
    socket.data.userId = result.userId;
    next();
  });

  const publishPresence = async (userId: string, status: PresenceStatus): Promise<void> => {
    if (!presenceStore) return;
    const record = await presenceStore.heartbeat(userId, status);
    await broadcastPresence(io, record, presenceStore, presenceVisibilityCheck);
  };

  io.on('connection', (socket) => {
    socket.on('conversation:join', async (input, callback) => {
      const parsed = joinSchema.safeParse(input);
      if (!parsed.success) return callback({ ok: false, code: 'INVALID_INPUT' });
      if (!await repository.isMember(socket.data.userId, parsed.data.conversationId)) return callback({ ok: false, code: 'CONVERSATION_ACCESS_DENIED' });
      await socket.join(room(parsed.data.conversationId));
      callback({ ok: true });
    });

    socket.on('conversation:typing', (input) => {
      const parsed = typingSchema.safeParse(input);
      if (!parsed.success || !socket.rooms.has(room(parsed.data.conversationId))) return;
      socket.to(room(parsed.data.conversationId)).emit('conversation:typing', { ...parsed.data, userId: socket.data.userId });
    });

    socket.on('presence:heartbeat', async (input, callback) => {
      if (!presenceStore) return;
      const parsed = heartbeatSchema.safeParse(input);
      if (!parsed.success) {
        if (typeof callback === 'function') callback({ ok: false, code: 'INVALID_INPUT' });
        return;
      }
      await publishPresence(socket.data.userId, parsed.data.status).catch(() => undefined);
      if (typeof callback === 'function') callback({ ok: true });
    });

    socket.on('disconnect', () => {
      if (!presenceStore) return;
      const hasOtherSocket = [...io.sockets.sockets.values()].some(
        (other) => other.id !== socket.id && other.data.userId === socket.data.userId,
      );
      if (!hasOtherSocket) {
        void publishPresence(socket.data.userId, 'OFFLINE').catch(() => undefined);
      }
    });

    if (presenceStore) {
      void publishPresence(socket.data.userId, 'ONLINE').catch(() => undefined);
    }
  });

  return io;
};
