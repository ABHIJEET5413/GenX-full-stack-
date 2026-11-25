import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

const accessLifetime = '15m';
const refreshLifetimeSeconds = 60 * 60 * 24 * 30;
const digest = (value: string): string => createHash('sha256').update(value).digest('base64url');

export type AccessClaims = { subject: string; sessionId: string; isTeen: boolean };
export type RefreshToken = { value: string; digest: string; familyId: string; expiresAt: Date };

export class TokenService {
  private readonly key: Uint8Array;
  constructor(secret: string) {
    if (secret.length < 32) throw new Error('AUTH_JWT_SECRET must be at least 32 characters');
    this.key = new TextEncoder().encode(secret);
  }
  async issueAccessToken({ subject, sessionId, isTeen = false }: Omit<AccessClaims, 'isTeen'> & { isTeen?: boolean }): Promise<string> {
    return new SignJWT({ sid: sessionId, teen: isTeen }).setProtectedHeader({ alg: 'HS256' }).setSubject(subject).setIssuedAt().setExpirationTime(accessLifetime).sign(this.key);
  }
  async verifyAccessToken(token: string): Promise<AccessClaims> {
    const { payload } = await jwtVerify(token, this.key, { algorithms: ['HS256'] });
    if (!payload.sub || typeof payload.sid !== 'string' || typeof payload.teen !== 'boolean') throw new Error('Invalid access-token claims');
    return { subject: payload.sub, sessionId: payload.sid, isTeen: payload.teen };
  }
  async issueEmailVerificationToken(userId: string): Promise<string> {
    return new SignJWT({ purpose: 'email-verification' }).setProtectedHeader({ alg: 'HS256' }).setSubject(userId).setIssuedAt().setExpirationTime('24h').sign(this.key);
  }
  async verifyEmailVerificationToken(token: string): Promise<string> {
    const { payload } = await jwtVerify(token, this.key, { algorithms: ['HS256'] });
    if (!payload.sub || payload.purpose !== 'email-verification') throw new Error('Invalid verification token');
    return payload.sub;
  }
  async issueOAuthStateToken(provider: string): Promise<string> {
    return new SignJWT({ purpose: 'oauth-state', provider }).setProtectedHeader({ alg: 'HS256' }).setSubject(`oauth:${provider}:${randomUUID()}`).setIssuedAt().setExpirationTime('10m').sign(this.key);
  }
  async verifyOAuthStateToken(token: string, expectedProvider: string): Promise<string> {
    const { payload } = await jwtVerify(token, this.key, { algorithms: ['HS256'] });
    if (!payload.sub || payload.purpose !== 'oauth-state' || payload.provider !== expectedProvider) throw new Error('Invalid OAuth state token');
    return payload.sub;
  }
  createRefreshToken(): RefreshToken {
    const value = randomBytes(48).toString('base64url');
    return { value, digest: digest(value), familyId: randomUUID(), expiresAt: new Date(Date.now() + refreshLifetimeSeconds * 1000) };
  }
  digestRefreshToken(value: string): string { return digest(value); }
}

export const refreshCookie = (value: string, secure: boolean) => ({
  name: '__Host-genx_refresh', value, httpOnly: true, secure, sameSite: 'strict' as const, path: '/', maxAge: refreshLifetimeSeconds
});
export const serializeRefreshCookie = (value: string, secure: boolean): string =>
  `__Host-genx_refresh=${encodeURIComponent(value)}; Max-Age=${refreshLifetimeSeconds}; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;

export const readRefreshCookie = (header: string | undefined): string | undefined =>
  header?.split(';').map((part) => part.trim()).find((part) => part.startsWith('__Host-genx_refresh='))?.slice('__Host-genx_refresh='.length);

export const clearRefreshCookie = (secure: boolean): string =>
  `__Host-genx_refresh=; Max-Age=0; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
