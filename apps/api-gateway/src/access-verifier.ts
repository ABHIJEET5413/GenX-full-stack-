import type { FastifyReply, FastifyRequest } from 'fastify';
import { jwtVerify } from 'jose';

export type AccountType = 'ANONYMOUS' | 'NORMAL';

export type VerifiedIdentity = {
  userId: string;
  isTeen: boolean;
  accountType: AccountType;
  expiresAt: string | null;
};

export type RequestVerification =
  | { status: 'OK'; identity: VerifiedIdentity }
  | { status: 'EXPIRED' }
  | { status: 'UNAUTHENTICATED' };

const SESSION_COOKIE = 'genx_session';

const readCookieValue = (cookieHeader: string | undefined, name: string): string | undefined => {
  const part = cookieHeader
    ?.split(';')
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${name}=`));
  if (!part) return undefined;
  const raw = part.slice(name.length + 1);
  if (!raw) return undefined;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export const clearGatewayAuthCookies = (reply: FastifyReply, isSecure = process.env.NODE_ENV === 'production'): void => {
  const sameSite = isSecure ? 'None' : 'Lax';
  const secureFlag = isSecure ? '; Secure' : '';
  reply.header('set-cookie', [
    `genx_session=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSite}${secureFlag}`,
    `__Host-genx_refresh=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSite}${secureFlag}`,
  ]);
};

export class AccessVerifier {
  private readonly key: Uint8Array;

  constructor(secret: string) {
    if (secret.length < 32) throw new Error('AUTH_JWT_SECRET must be at least 32 characters');
    this.key = new TextEncoder().encode(secret);
  }

  async subject(authorization: string | undefined): Promise<string | undefined> {
    const result = await this.identity(authorization);
    return result?.userId;
  }

  async identity(authorization: string | undefined): Promise<{ userId: string; isTeen: boolean } | undefined> {
    if (!authorization?.startsWith('Bearer ')) return undefined;
    const verified = await this.verifyToken(authorization.slice(7).trim());
    if (verified.status !== 'OK') return undefined;
    return { userId: verified.identity.userId, isTeen: verified.identity.isTeen };
  }

  async verifyRequest(request: FastifyRequest): Promise<RequestVerification> {
    const authHeader = request.headers.authorization;
    const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
    const cookieToken = readCookieValue(request.headers.cookie, SESSION_COOKIE);
    const token = bearer || cookieToken;
    if (!token) return { status: 'UNAUTHENTICATED' };
    return this.verifyToken(token);
  }

  private async verifyToken(token: string): Promise<RequestVerification> {
    try {
      const { payload } = await jwtVerify(token, this.key, { algorithms: ['HS256'] });
      if (typeof payload.sub !== 'string') return { status: 'UNAUTHENTICATED' };
      const accountType: AccountType = payload.acct === 'ANONYMOUS' ? 'ANONYMOUS' : 'NORMAL';
      const expiresAt = typeof payload.eat === 'string' ? payload.eat : null;
      if (accountType === 'ANONYMOUS') {
        if (!expiresAt) return { status: 'EXPIRED' };
        const expMs = Date.parse(expiresAt);
        if (Number.isNaN(expMs) || expMs <= Date.now()) return { status: 'EXPIRED' };
      }
      return {
        status: 'OK',
        identity: {
          userId: payload.sub,
          isTeen: typeof payload.teen === 'boolean' ? payload.teen : false,
          accountType,
          expiresAt,
        },
      };
    } catch (error: unknown) {
      if (error instanceof Error && (error.name === 'JWTExpired' || (error as { code?: unknown }).code === 'ERR_JWT_EXPIRED')) {
        return { status: 'EXPIRED' };
      }
      return { status: 'UNAUTHENTICATED' };
    }
  }
}
