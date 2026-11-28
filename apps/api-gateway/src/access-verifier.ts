import type { FastifyReply, FastifyRequest } from 'fastify';
import { jwtVerify } from 'jose';

export type AccountType = 'ANONYMOUS' | 'NORMAL';

export type VerifiedIdentity = {
  userId: string;
  isTeen: boolean;
  accountType: AccountType;
  expiresAt: string | null;
  sessionId?: string | undefined;
  issuedAtMs?: number | undefined;
};

export type SessionValidateInput = {
  sessionId: string;
  issuedAtMs?: number | undefined;
  userAgent?: string | undefined;
  ip?: string | undefined;
  requestId?: string | undefined;
};

export type SessionValidateOutput =
  | { valid: true; setCookies?: string[] | undefined }
  | { valid: false; code?: string | undefined };

export type SessionValidator = (input: SessionValidateInput) => Promise<SessionValidateOutput>;

export type RequestVerification =
  | { status: 'OK'; identity: VerifiedIdentity }
  | { status: 'EXPIRED' }
  | { status: 'UNAUTHENTICATED' };

const SESSION_COOKIE = 'genx_session';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const pendingAuthCookies = new WeakMap<FastifyRequest, string[]>();

export const getPendingAuthCookies = (request: FastifyRequest): string[] | undefined =>
  pendingAuthCookies.get(request);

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
  const sameSitePref = process.env.AUTH_COOKIE_SAMESITE?.trim().toLowerCase();
  const sameSite = sameSitePref === 'none' && isSecure ? 'None' : sameSitePref === 'strict' ? 'Strict' : 'Lax';
  const secureFlag = isSecure ? '; Secure' : '';
  reply.header('set-cookie', [
    `genx_session=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSite}${secureFlag}`,
    `genx_refresh=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSite}${secureFlag}`,
    `__Host-genx_refresh=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSite}${secureFlag}`,
  ]);
};

export class AccessVerifier {
  private readonly key: Uint8Array;
  private sessionValidator: SessionValidator | undefined;

  constructor(secret: string, sessionValidator?: SessionValidator) {
    if (secret.length < 32) throw new Error('AUTH_JWT_SECRET must be at least 32 characters');
    this.key = new TextEncoder().encode(secret);
    this.sessionValidator = sessionValidator;
  }

  setSessionValidator(validator: SessionValidator): void {
    this.sessionValidator = validator;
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
    const verified = await this.verifyToken(token);
    if (verified.status !== 'OK') return verified;
    const sid = verified.identity.sessionId;
    if (this.sessionValidator && sid && UUID_RE.test(sid)) {
      const userAgent = typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'].slice(0, 256) : undefined;
      const xff = typeof request.headers['x-forwarded-for'] === 'string'
        ? request.headers['x-forwarded-for'].split(',')[0]?.trim().slice(0, 128)
        : request.ip?.slice(0, 128);
      try {
        const result = await this.sessionValidator({
          sessionId: sid,
          issuedAtMs: verified.identity.issuedAtMs,
          userAgent,
          ip: xff,
          requestId: request.id,
        });
        if (!result.valid) {
          return { status: 'EXPIRED' };
        }
        if (result.setCookies && result.setCookies.length > 0) {
          pendingAuthCookies.set(request, result.setCookies);
        }
      } catch {
        // Ignore transient upstream validator network errors; explicit revocations return valid: false.
      }
    }
    return verified;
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
      const sessionId = typeof payload.sid === 'string' ? payload.sid : undefined;
      const issuedAtMs = typeof payload.iat === 'number' ? payload.iat * 1000 : undefined;
      return {
        status: 'OK',
        identity: {
          userId: payload.sub,
          isTeen: typeof payload.teen === 'boolean' ? payload.teen : false,
          accountType,
          expiresAt,
          ...(sessionId ? { sessionId } : {}),
          ...(issuedAtMs !== undefined ? { issuedAtMs } : {}),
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
