import { createHash, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import type { RegisterRequest } from '@genx/shared-types';
import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { OAuthStarts } from './oauth.js';
import {
  DuplicateAccountError,
  DuplicatePasskeyError,
  InvalidPasskeyChallengeError,
  RefreshTokenReuseError,
  UnavailableAuthRepository,
  type AuthRepository,
  type AuthenticatedUser,
  type DeviceSession,
  type LoginAlertInput,
  type NewSession,
  type OAuthAccountInput,
  type PasskeyChallengeInput,
  type PasskeyCredentialRecord,
  type PasskeyLoginFinishInput,
  type PasskeyRegistrationInput
} from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import { WebAuthnService } from './webauthn.js';

const secret = 'a-long-development-secret-that-is-not-for-production';

class InMemoryAuthRepository implements AuthRepository {
  users = new Map<string, AuthenticatedUser & { password?: string }>();
  oauthLinks = new Map<string, string>();
  sessions = new Map<string, NewSession>();
  challenges = new Map<string, PasskeyChallengeInput & { id: string; createdAt: Date }>();
  passkeys = new Map<string, PasskeyCredentialRecord>();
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
  async verifyEmail() {}
  async listSessions(): Promise<DeviceSession[]> { return []; }
  async revokeSession() { return false; }
  async saveTotpSecret() {}
  async getTotpSecret() { return null; }
  async verifyTotp() {}
  async findOrCreateOAuthUser(input: OAuthAccountInput) {
    const key = `${input.provider}:${input.providerAccountId}`;
    const existingId = this.oauthLinks.get(key);
    if (existingId) {
      const user = this.users.get(existingId)!;
      return { id: user.id, email: user.email, username: user.username, isTeen: user.isTeen };
    }
    const byEmail = [...this.users.values()].find((u) => u.email === input.email);
    if (byEmail) {
      this.oauthLinks.set(key, byEmail.id);
      return { id: byEmail.id, email: byEmail.email, username: byEmail.username, isTeen: byEmail.isTeen };
    }
    const id = randomUUID();
    const user = { id, email: input.email, username: `oauth_${id.slice(0, 8)}`, isTeen: false };
    this.users.set(id, user);
    this.oauthLinks.set(key, id);
    this.outbox.push({ topic: 'identity.user.registered.v1', aggregateId: id, payload: { userId: id, email: user.email, username: user.username } });
    return user;
  }
  async createPasskeyChallenge(input: PasskeyChallengeInput) {
    this.challenges.set(input.challenge, { ...input, id: randomUUID(), createdAt: new Date() });
  }
  async registerPasskeyCredential(input: PasskeyRegistrationInput) {
    const registerChallenge = [...this.challenges.values()].find((c) => c.userId === input.userId && c.type === 'REGISTER' && c.expiresAt > new Date());
    if (!registerChallenge) throw new InvalidPasskeyChallengeError();
    this.challenges.delete(registerChallenge.challenge);
    if (this.passkeys.has(input.credentialId)) throw new DuplicatePasskeyError();
    const record: PasskeyCredentialRecord = {
      id: randomUUID(),
      userId: input.userId,
      credentialId: input.credentialId,
      publicKey: input.publicKey,
      counter: 0,
      deviceName: input.deviceName ?? null,
      createdAt: new Date()
    };
    this.passkeys.set(input.credentialId, record);
    this.outbox.push({
      topic: 'identity.passkey.registered.v1',
      aggregateId: input.userId,
      payload: { userId: input.userId, credentialId: input.credentialId, deviceName: record.deviceName }
    });
    return record;
  }
  async listPasskeyCredentialsByEmail(email: string) {
    const user = [...this.users.values()].find((u) => u.email === email);
    if (!user) return null;
    const credentialIds = [...this.passkeys.values()].filter((c) => c.userId === user.id).map((c) => c.credentialId);
    return { userId: user.id, credentialIds };
  }
  async getPasskeyCredential(credentialId: string) {
    const credential = this.passkeys.get(credentialId);
    if (!credential) return null;
    const user = this.users.get(credential.userId)!;
    return { credential, user: { id: user.id, email: user.email, username: user.username, isTeen: user.isTeen } };
  }
  async completePasskeyLogin(input: PasskeyLoginFinishInput) {
    const challengeRow = this.challenges.get(input.challenge);
    if (!challengeRow || challengeRow.type !== 'LOGIN' || challengeRow.expiresAt <= new Date()) return false;
    if (challengeRow.userId && challengeRow.userId !== input.userId) return false;
    this.challenges.delete(input.challenge);
    const cred = this.passkeys.get(input.credentialId);
    if (!cred || cred.userId !== input.userId || cred.counter !== input.previousCounter) return false;
    this.passkeys.set(input.credentialId, { ...cred, counter: input.nextCounter });
    return true;
  }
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
    expect(login.headers['set-cookie']).toContain('__Host-genx_refresh=');
    expect(repository.outbox).toContainEqual(expect.objectContaining({
      topic: 'identity.login.alert.v1',
      payload: expect.objectContaining({ method: 'PASSWORD', userAgent: 'GenX-Test-Browser/1.0' })
    }));
    await app.close();
  });

  it('still returns 201 when verification email delivery fails after user creation', async () => {
    const repository = new InMemoryAuthRepository();
    const tokens = new TokenService(secret);
    const app = buildApp({
      repository,
      tokens,
      email: {
        send: async () => {
          throw new Error('EMAIL_DELIVERY_FAILED');
        }
      }
    });
    const res = await app.inject({
      method: 'POST',
      url: '/v1/auth/register',
      payload: { email: 'noemail@example.com', username: 'noemailuser', dateOfBirth: '1998-01-01', password: 'correct-horse-battery', idempotencyKey: randomUUID() }
    });
    expect(res.statusCode).toBe(201);
    expect(res.json()).toMatchObject({ email: 'noemail@example.com', username: 'noemailuser' });
    await app.close();
  });

  it('handles OAuth start and callback via mock OAuth flow and rejects invalid state', async () => {
    const repository = new InMemoryAuthRepository();
    const tokens = new TokenService(secret);
    const sessions = new SessionService(repository, tokens);
    const oauth = new OAuthStarts({
      google: { clientId: 'mock-client', authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth', redirectUri: 'http://localhost:3000/v1/auth/oauth/google/callback' }
    }, { enableMockOAuth: true });
    const app = buildApp({ repository, tokens, sessions, oauth });

    const start = await app.inject({ method: 'GET', url: '/v1/auth/oauth/google/start' });
    expect(start.statusCode).toBe(302);
    const state = new URL(start.headers.location as string).searchParams.get('state')!;
    const callback = await app.inject({ method: 'GET', url: `/v1/auth/oauth/google/callback?code=demo-1&state=${encodeURIComponent(state)}` });
    expect(callback.statusCode).toBe(200);
    expect(callback.json()).toHaveProperty('accessToken');
    expect(callback.headers['set-cookie']).toContain('__Host-genx_refresh=');

    const repeat = await app.inject({ method: 'GET', url: `/v1/auth/oauth/google/callback?code=demo-1&state=${encodeURIComponent(state)}` });
    expect(repeat.statusCode).toBe(200);
    expect((repeat.json() as { user: { id: string } }).user.id).toBe((callback.json() as { user: { id: string } }).user.id);

    const badState = await app.inject({ method: 'GET', url: '/v1/auth/oauth/google/callback?code=demo-1&state=tampered' });
    expect(badState.statusCode).toBe(400);
    const wrongProvider = await app.inject({ method: 'GET', url: `/v1/auth/oauth/github/callback?code=demo-1&state=${encodeURIComponent(state)}` });
    expect(wrongProvider.statusCode).toBe(400);
    await app.close();
  });

  it('gates passkeys behind ENABLE_WEBAUTHN and completes registration and assertion login', async () => {
    const repository = new InMemoryAuthRepository();
    const tokens = new TokenService(secret);
    const sessions = new SessionService(repository, tokens);

    const disabledApp = buildApp({ repository, tokens, sessions });
    const disabledRes = await disabledApp.inject({ method: 'POST', url: '/v1/auth/passkeys/login/start', payload: {} });
    expect(disabledRes.statusCode).toBe(503);
    await disabledApp.close();

    const webauthn = new WebAuthnService({ rpId: 'localhost', origin: 'http://localhost:3000' });
    const app = buildApp({ repository, tokens, sessions, webauthn });
    const regRes = await app.inject({
      method: 'POST',
      url: '/v1/auth/register',
      payload: { email: 'pk@example.com', username: 'passkeyuser', dateOfBirth: '1992-05-01', password: 'correct-horse-battery', idempotencyKey: randomUUID() }
    });
    const userId = (regRes.json() as { id: string }).id;

    const unauth = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/register/start' });
    expect(unauth.statusCode).toBe(401);

    const regStart = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/register/start', headers: { 'x-genx-user-id': userId } });
    expect(regStart.statusCode).toBe(200);
    expect(regStart.json()).toHaveProperty('challenge');

    const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
    const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' }) as string;
    const credentialId = Buffer.from(randomUUID()).toString('base64url');
    const regFinish = await app.inject({
      method: 'POST',
      url: '/v1/auth/passkeys/register/finish',
      headers: { 'x-genx-user-id': userId },
      payload: { credentialId, publicKey: publicKeyPem, transports: ['internal'], deviceName: 'MacBook TouchID' }
    });
    expect(regFinish.statusCode).toBe(201);
    expect(repository.outbox).toContainEqual(expect.objectContaining({
      topic: 'identity.passkey.registered.v1',
      payload: { userId, credentialId, deviceName: 'MacBook TouchID' }
    }));

    const loginStart = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/login/start', payload: { email: 'pk@example.com' } });
    expect(loginStart.statusCode).toBe(200);
    const { challenge } = loginStart.json() as { challenge: string; allowCredentials: Array<{ id: string }> };

    const clientDataBytes = Buffer.from(JSON.stringify({ type: 'webauthn.get', challenge, origin: 'http://localhost:3000' }), 'utf8');
    const rpIdHash = createHash('sha256').update('localhost').digest();
    const tail = Buffer.alloc(5);
    tail.writeUInt8(0x01, 0);
    tail.writeUInt32BE(1, 1);
    const authData = Buffer.concat([rpIdHash, tail]);
    const signature = sign('sha256', Buffer.concat([authData, createHash('sha256').update(clientDataBytes).digest()]), privateKey);

    const assertionPayload = {
      credentialId,
      challenge,
      clientDataJson: clientDataBytes.toString('base64url'),
      authenticatorData: authData.toString('base64url'),
      signature: signature.toString('base64url')
    };
    const loginFinish = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/login/finish', payload: assertionPayload });
    expect(loginFinish.statusCode).toBe(200);
    expect(loginFinish.json()).toHaveProperty('accessToken');
    expect(loginFinish.headers['set-cookie']).toContain('__Host-genx_refresh=');
    expect(repository.passkeys.get(credentialId)?.counter).toBe(1);

    const replay = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/login/finish', payload: assertionPayload });
    expect(replay.statusCode).toBe(401);
    await app.close();
  });
});
