import type { Server as HttpServer } from 'node:http';
import { jwtVerify } from 'jose';
import { Server, type Socket } from 'socket.io';
import { z } from 'zod';
import type { MessagingRepository } from './repository.js';

type JoinInput = { conversationId: string };
type TypingInput = { conversationId: string; active: boolean };
type JoinResult = { ok: true } | { ok: false; code: 'CONVERSATION_ACCESS_DENIED' | 'INVALID_INPUT' };
interface ClientEvents {
  'conversation:join': (input: JoinInput, callback: (result: JoinResult) => void) => void;
  'conversation:typing': (input: TypingInput) => void;
}
interface ServerEvents { 'conversation:typing': (input: TypingInput & { userId: string }) => void; }
interface SocketData { userId: string; }

const uuid = z.string().uuid();
const joinSchema = z.object({ conversationId: uuid }).strict();
const typingSchema = z.object({ conversationId: uuid, active: z.boolean() }).strict();
const room = (conversationId: string): string => `conversation:${conversationId}`;

const subjectFrom = async (token: string, secret: string): Promise<string | undefined> => {
  try {
    const verified = await jwtVerify(token, new TextEncoder().encode(secret));
    return typeof verified.payload.sub === 'string' && uuid.safeParse(verified.payload.sub).success ? verified.payload.sub : undefined;
  } catch { return undefined; }
};

const tokenFrom = (socket: Socket): string | undefined => {
  const token = socket.handshake.auth.token;
  if (typeof token === 'string') return token.replace(/^Bearer\s+/i, '');
  const authorization = socket.handshake.headers.authorization;
  return typeof authorization === 'string' ? authorization.replace(/^Bearer\s+/i, '') : undefined;
};

export const attachRealtimeGateway = (server: HttpServer, repository: MessagingRepository, secret: string, webOrigin?: string): Server<ClientEvents, ServerEvents, {}, SocketData> => {
  const io = new Server<ClientEvents, ServerEvents, {}, SocketData>(server, { cors: { origin: webOrigin ?? false } });
  io.use(async (socket, next) => {
    const token = tokenFrom(socket);
    const userId = token ? await subjectFrom(token, secret) : undefined;
    if (!userId) return next(new Error('UNAUTHENTICATED'));
    socket.data.userId = userId;
    next();
  });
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
  });
  return io;
};
