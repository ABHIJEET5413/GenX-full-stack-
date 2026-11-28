import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_SLIDING_SECONDS = 7 * 24 * 60 * 60;
const SOCKET_TOKEN_SECONDS = 5 * 60;
const refreshLifetimeSeconds = SESSION_SLIDING_SECONDS;
const digest = (value: string): string => createHash('sha256').update(value).digest('base64url');

export type CookieSameSite = 'lax' | 'strict' | 'none';
export type AccountTypeClaim = 'ANONYMOUS' | 'NORMAL';
export type AccessClaims = { subject: string; sessionId: string; isTeen: boolean };
export type SessionAccessClaims = AccessClaims & {
  accountType: AccountTypeClaim;
  expiresAt: string | null;
  issuedAtMs: number;
};
export type RefreshToken = { value: string; digest: string; familyId: string; expiresAt: Date };

export const SESSION_COOKIE_NAME = 'genx_session';
export const REFRESH_COOKIE_NAME = '__Host-genx_refresh';
export const DEV_REFRESH_COOKIE_NAME = 'genx_refresh';

export const refreshCookieName = (secure: boolean): string =>
  secure ? REFRESH_COOKIE_NAME : DEV_REFRESH_COOKIE_NAME;

export class TokenService {
  private readonly key: Uint8Array;
  constructor(secret: string) {
    if (secret.length < 32) throw new Error('AUTH_JWT_SECRET must be at least 32 characters');
    this.key = new TextEncoder().encode(secret);
  }
  async issueAccessToken({
    subject,
    sessionId,
    isTeen = false,
    accountType = 'NORMAL',
    expiresAt = null,
    purpose,
  }: Omit<AccessClaims, 'isTeen'> & {
    isTeen?: boolean;
    accountType?: AccountTypeClaim;
    expiresAt?: Date | null;
    purpose?: 'socket';
  }): Promise<string> {
    const jwt = new SignJWT({
      sid: sessionId,
      teen: isTeen,
      acct: accountType,
      ...(expiresAt ? { eat: expiresAt.toISOString() } : {}),
      ...(purpose ? { purpose } : {}),
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(subject)
      .setIssuedAt();

    if (purpose === 'socket') {
      jwt.setExpirationTime(`${SOCKET_TOKEN_SECONDS}s`);
    } else if (accountType === 'ANONYMOUS' && expiresAt) {
      jwt.setExpirationTime(Math.floor(expiresAt.getTime() / 1000));
    } else {
      jwt.setExpirationTime(`${SESSION_SLIDING_SECONDS}s`);
    }
    return jwt.sign(this.key);
  }
  async verifyAccessToken(token: string): Promise<AccessClaims> {
    const claims = await this.verifySessionAccessToken(token);
    return { subject: claims.subject, sessionId: claims.sessionId, isTeen: claims.isTeen };
  }
  async verifySessionAccessToken(token: string): Promise<SessionAccessClaims> {
    const { payload } = await jwtVerify(token, this.key, { algorithms: ['HS256'] });
    if (!payload.sub || typeof payload.sid !== 'string' || typeof payload.teen !== 'boolean') {
      throw new Error('Invalid access-token claims');
    }
    const accountType: AccountTypeClaim = payload.acct === 'ANONYMOUS' ? 'ANONYMOUS' : 'NORMAL';
    const expiresAt = typeof payload.eat === 'string' ? payload.eat : null;
    if (accountType === 'ANONYMOUS') {
      if (!expiresAt) throw new Error('Anonymous token missing expiresAt');
      const parsed = Date.parse(expiresAt);
      if (Number.isNaN(parsed) || parsed <= Date.now()) throw new Error('Anonymous session expired');
    }
    const issuedAtMs = typeof payload.iat === 'number' ? payload.iat * 1000 : Date.now();
    return { subject: payload.sub, sessionId: payload.sid, isTeen: payload.teen, accountType, expiresAt, issuedAtMs };
  }
  createRefreshToken(fixedExpiresAt?: Date): RefreshToken {
    const value = randomBytes(48).toString('base64url');
    return {
      value,
      digest: digest(value),
      familyId: randomUUID(),
      expiresAt: fixedExpiresAt ?? new Date(Date.now() + refreshLifetimeSeconds * 1000),
    };
  }
  digestRefreshToken(value: string): string { return digest(value); }
}

const sameSiteLabel = (sameSite: CookieSameSite, secure: boolean): string => {
  if (sameSite === 'none' && secure) return 'None';
  if (sameSite === 'strict') return 'Strict';
  return 'Lax';
};

export const serializeSessionCookie = (
  value: string,
  secure: boolean,
  maxAgeSeconds = SESSION_SLIDING_SECONDS,
  sameSite: CookieSameSite = secure ? 'none' : 'lax',
): string => {
  const safeMaxAge = Math.max(0, Math.floor(maxAgeSeconds));
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; Max-Age=${safeMaxAge}; Path=/; HttpOnly; SameSite=${sameSiteLabel(sameSite, secure)}${secure ? '; Secure' : ''}`;
};

export const clearSessionCookie = (
  secure: boolean,
  sameSite: CookieSameSite = secure ? 'none' : 'lax',
): string =>
  `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSiteLabel(sameSite, secure)}${secure ? '; Secure' : ''}`;

export const readNamedCookie = (header: string | undefined, name: string): string | undefined => {
  const raw = header
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);
  if (!raw) return undefined;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export const readSessionCookie = (header: string | undefined): string | undefined =>
  readNamedCookie(header, SESSION_COOKIE_NAME);

export const refreshCookie = (value: string, secure: boolean) => ({
  name: refreshCookieName(secure),
  value,
  httpOnly: true,
  secure,
  sameSite: 'strict' as const,
  path: '/',
  maxAge: refreshLifetimeSeconds,
});

export const serializeRefreshCookie = (
  value: string,
  secure: boolean,
  sameSite: CookieSameSite = 'strict',
  maxAgeSeconds = refreshLifetimeSeconds,
): string => {
  const safeMaxAge = Math.max(0, Math.floor(maxAgeSeconds));
  return `${refreshCookieName(secure)}=${encodeURIComponent(value)}; Max-Age=${safeMaxAge}; Path=/; HttpOnly; SameSite=${sameSiteLabel(sameSite, secure)}${secure ? '; Secure' : ''}`;
};

export const readRefreshCookie = (header: string | undefined): string | undefined =>
  readNamedCookie(header, REFRESH_COOKIE_NAME) ?? readNamedCookie(header, DEV_REFRESH_COOKIE_NAME);

export const clearRefreshCookie = (
  secure: boolean,
  sameSite: CookieSameSite = 'strict',
): string =>
  `${refreshCookieName(secure)}=; Max-Age=0; Path=/; HttpOnly; SameSite=${sameSiteLabel(sameSite, secure)}${secure ? '; Secure' : ''}`;
