import { randomUUID } from 'node:crypto';
import type { RegisterRequest } from '@genx/shared-types';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import {
  DuplicateAccountError,
  RefreshTokenReuseError,
  UnavailableAuthRepository,
  type AuthRepository,
  type AuthenticatedUser,
  type DeviceSession,
  type LoginAlertInput,
  type NewSession,
} from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

const secret = 'a-long-development-secret-that-is-not-for-production';

class InMemoryAuthRepository implements AuthRepository {
  users = new Map<string, AuthenticatedUser & { password?: string }>();
  sessions = new Map<string, NewSession>();
  outbox: Array<{ topic: string; aggregateId: string; payload: Record<string, unknown> }> = [];

  async isReady() { return true; }
  async register(input: RegisterRequest) {
    if ([...this.users.values()].some((u) => u.email === input.email || u.username === input.username)) throw new DuplicateAccountError();
    const user = { id: randomUUID(), email: input.email, username: input.username, isTeen: false, password: input.password };
    this.users.set(user.id, user);
    return { id: user.id, email: user.email, username: user.username, isTeen: user.isTeen };
  }
  async authenticate(email: string, password: string) {
    const user = [...this.users.values()].find((u) => u.email === email && u.password === password);
    return user ? { id: user.id, email: user.email, username: user.username, isTeen: user.isTeen } : null;
  }
  async createSession(session: NewSession) { this.sessions.set(session.refreshTokenHash, session); }
  async rotateSession(previousHash: string, next: Omit<NewSession, 'userId'>) {
    const old = this.sessions.get(previousHash);
    if (!old) throw new RefreshTokenReuseError();
    const user = this.users.get(old.userId)!;
    this.sessions.delete(previousHash);
    this.sessions.set(next.refreshTokenHash, { ...next, userId: old.userId });
    return { id: user.id, email: user.email, username: user.username, isTeen: user.isTeen };
  }
  async listSessions(): Promise<DeviceSession[]> { return []; }
  async revokeSession() { return false; }
  async saveTotpSecret() {}
  async getTotpSecret() { return null; }
  async verifyTotp() {}
  async recordLoginAlert(input: LoginAlertInput) {
    this.outbox.push({ topic: 'identity.login.alert.v1', aggregateId: input.userId, payload: input });
  }
}

describe('auth probes and Phase 02 flows', () => {
  it('reports liveness without persistence', async () => {
    const app = buildApp({ repository: new UnavailableAuthRepository() });
    const response = await app.inject('/health/live');
    expect(response.statusCode).toBe(200);
    await app.close();
  });

  it('emits identity.login.alert.v1 outbox event on password login success', async () => {
    const repository = new InMemoryAuthRepository();
    const tokens = new TokenService(secret);
    const sessions = new SessionService(repository, tokens);
    const app = buildApp({ repository, tokens, sessions });
    await app.inject({
      method: 'POST',
      url: '/v1/auth/register',
      payload: { email: 'alice@example.com', username: 'alice', dateOfBirth: '1995-04-12', password: 'correct-horse-battery', idempotencyKey: randomUUID() }
    });
    const login = await app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      headers: { 'user-agent': 'GenX-Test-Browser/1.0' },
      payload: { email: 'alice@example.com', password: 'correct-horse-battery' }
    });
    expect(login.statusCode).toBe(200);
    expect(String(login.headers['set-cookie'])).toContain('genx_refresh=');
    expect(String(login.headers['set-cookie'])).toContain('genx_session=');
    expect(repository.outbox).toContainEqual(expect.objectContaining({
      topic: 'identity.login.alert.v1',
      payload: expect.objectContaining({ method: 'PASSWORD', userAgent: 'GenX-Test-Browser/1.0' })
    }));
    await app.close();
  });

  it('registers users cleanly without email delivery dependencies', async () => {
    const repository = new InMemoryAuthRepository();
    const tokens = new TokenService(secret);
    const app = buildApp({ repository, tokens });
    const res = await app.inject({
      method: 'POST',
      url: '/v1/auth/register',
      payload: { email: 'noemail@example.com', username: 'noemailuser', dateOfBirth: '1998-01-01', password: 'correct-horse-battery', idempotencyKey: randomUUID() }
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ email: 'noemail@example.com', username: 'noemailuser' });
    await app.close();
  });
});
