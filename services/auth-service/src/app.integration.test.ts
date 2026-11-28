import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import { TotpService } from './totp.js';

const databaseUrl = process.env.AUTH_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);
const secret = 'a-long-development-secret-that-is-not-for-production';

suite('auth HTTP persistence', () => {
  const totp = new TotpService(secret);
  let createdUserId: string | undefined;
  const app = buildApp({ repository: new PrismaAuthRepository(prisma!), tokens: new TokenService(secret), totp, sessions: new SessionService(new PrismaAuthRepository(prisma!), new TokenService(secret)) });
  afterAll(async () => {
    if (prisma && createdUserId) {
      await prisma.user.deleteMany({ where: { id: createdUserId } }).catch(() => undefined);
    }
    await app.close();
    await prisma?.$disconnect();
  });

  it('registers, logs in, and rotates a persisted refresh cookie', { timeout: 25_000 }, async () => {
    const idempotencyKey = randomUUID();
    const email = `http-${randomUUID()}@example.test`;
    const username = `user${randomUUID().replaceAll('-', '').slice(0, 20)}`;
    const registration = await app.inject({ method: 'POST', url: '/v1/auth/register', payload: { email, username, dateOfBirth: '1990-01-01', password: 'correct-horse-battery', idempotencyKey } });
    expect(registration.statusCode).toBe(201);
    const userId = (registration.json() as { id: string }).id;
    createdUserId = userId;
    const login = await app.inject({ method: 'POST', url: '/v1/auth/login', payload: { email, password: 'correct-horse-battery' } });
    expect(login.statusCode).toBe(200);
    expect(login.json()).toHaveProperty('accessToken');
    const rawSetCookie = login.headers['set-cookie'];
    const cookie = Array.isArray(rawSetCookie) ? rawSetCookie.map((c) => c.split(';')[0]).join('; ') : String(rawSetCookie);
    expect(cookie).toBeTruthy();
    const refresh = await app.inject({ method: 'POST', url: '/v1/auth/refresh', headers: { cookie } });
    expect(refresh.statusCode).toBe(200);
    const listed = await app.inject({ method: 'GET', url: '/v1/auth/sessions', headers: { 'x-genx-user-id': userId } });
    expect(listed.statusCode).toBe(200);
    const sessionId = ((listed.json() as { items: Array<{ id: string }> }).items[0] as { id: string }).id;
    const revoked = await app.inject({ method: 'POST', url: `/v1/auth/sessions/${sessionId}/revoke`, headers: { 'x-genx-user-id': userId } });
    expect(revoked.statusCode).toBe(204);
    const enrollment = await app.inject({ method: 'POST', url: '/v1/auth/totp/enroll', headers: { 'x-genx-user-id': userId } });
    expect(enrollment.statusCode).toBe(200);
    const enrollmentBody = enrollment.json() as { secret: string };
    const confirm = await app.inject({ method: 'POST', url: '/v1/auth/totp/verify', headers: { 'x-genx-user-id': userId }, payload: { code: totp.code(enrollmentBody.secret) } });
    expect(confirm.statusCode).toBe(204);
    const missingSecondFactor = await app.inject({ method: 'POST', url: '/v1/auth/login', payload: { email, password: 'correct-horse-battery' } });
    expect(missingSecondFactor.statusCode).toBe(401);
    const secondFactorLogin = await app.inject({ method: 'POST', url: '/v1/auth/login', payload: { email, password: 'correct-horse-battery', totpCode: totp.code(enrollmentBody.secret) } });
    expect(secondFactorLogin.statusCode).toBe(200);
  });
});
