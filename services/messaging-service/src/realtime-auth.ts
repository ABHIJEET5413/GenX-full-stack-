import { jwtVerify } from 'jose';
import type { Socket } from 'socket.io';
import { z } from 'zod';

const uuid = z.string().uuid();

export type RealtimeSessionValidator = (sessionId: string) => Promise<{ valid: boolean; code?: string | undefined }>;

export const authFromSocketToken = async (
  token: string,
  secret: string,
  sessionValidator?: RealtimeSessionValidator,
): Promise<{ userId: string; sessionId?: string | undefined } | { error: 'UNAUTHENTICATED' | 'FORBIDDEN_ANONYMOUS' }> => {
  try {
    const verified = await jwtVerify(token, new TextEncoder().encode(secret));
    const sub = verified.payload.sub;
    if (typeof sub !== 'string' || !uuid.safeParse(sub).success) return { error: 'UNAUTHENTICATED' };
    if (verified.payload.acct === 'ANONYMOUS') return { error: 'FORBIDDEN_ANONYMOUS' };
    if (typeof verified.payload.eat === 'string') {
      const expiresMs = Date.parse(verified.payload.eat);
      if (Number.isNaN(expiresMs) || expiresMs <= Date.now()) return { error: 'UNAUTHENTICATED' };
    }
    const sessionId =
      typeof verified.payload.sid === 'string' && uuid.safeParse(verified.payload.sid).success
        ? verified.payload.sid
        : undefined;
    if (sessionValidator && sessionId) {
      const check = await sessionValidator(sessionId).catch(() => ({ valid: true }));
      if (!check.valid) return { error: 'UNAUTHENTICATED' };
    }
    return { userId: sub, sessionId };
  } catch {
    return { error: 'UNAUTHENTICATED' };
  }
};

export const extractSocketToken = (socket: Socket): string | undefined => {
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
