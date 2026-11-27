import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

const databaseUrl = process.env.AUTH_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);
const secret = 'a-long-development-secret-that-is-not-for-production';
const cronSecret = 'test-cron-secret-value-123';

suite('simplified auth end-to-end persistence', () => {
  const createdIds: string[] = [];
  const tokens = new TokenService(secret);
  const repository = prisma ? new PrismaAuthRepository(prisma) : undefined!;
  const sessions = new SessionService(repository, tokens);

  const app = buildApp({
    repository,
    tokens,
    sessions,
    cronSecret,
  });

  afterAll(async () => {
    if (prisma && createdIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdIds } } }).catch(() => undefined);
    }
    await app.close();
    await prisma?.$disconnect();
  });

  it('supports instant normal signup -> /auth/me -> login via username & email, plus duplicate and wrong-password rejections', { timeout: 25_000 }, async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 8);
    const username = `Normal_${suffix}`;
    const userEmail = `normal.${suffix}@example.test`;
    const password = 'StrongPassword#2026';

    // Underage DOB rejected
    const underage = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Young User',
        username: `young_${suffix}`,
        dob: new Date(Date.now() - 10 * 365 * 86_400_000).toISOString().slice(0, 10),
        email: `young.${suffix}@example.test`,
        password,
        confirmPassword: password,
      },
    });
    expect(underage.statusCode).toBe(400);

    // Successful normal signup immediately creates accountType=NORMAL and logs in
    const signup = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Alice Example',
        username,
        dob: '1998-05-10',
        email: userEmail,
        password,
        confirmPassword: password,
      },
    });
    expect(signup.statusCode).toBe(201);
    const signupJson = signup.json() as {
      accessToken: string;
      user: { id: string; username: string; accountType: string; expiresAt: string | null };
    };
    createdIds.push(signupJson.user.id);
    expect(signupJson.accessToken).toBeTruthy();
    expect(signupJson.user.username).toBe(username.toLowerCase());
    expect(signupJson.user.accountType).toBe('NORMAL');
    expect(signupJson.user.expiresAt).toBeNull();

    const signupCookies = signup.headers['set-cookie'];
    const sessionCookie = (Array.isArray(signupCookies) ? signupCookies : [String(signupCookies)])
      .find((c) => c.startsWith('genx_session='))!
      .split(';')[0]!;

    // /auth/me via HttpOnly cookie returns sanitized user without passwordHash
    const me = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie: sessionCookie } });
    expect(me.statusCode).toBe(200);
    expect(me.json()).not.toHaveProperty('user.passwordHash');
    expect((me.json() as { user: { id: string } }).user.id).toBe(signupJson.user.id);

    // Duplicate username rejected (case-insensitive)
    const dupUser = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Dup',
        username: username.toUpperCase(),
        dob: '1998-05-10',
        email: `other.${suffix}@example.test`,
        password,
        confirmPassword: password,
      },
    });
    expect(dupUser.statusCode).toBe(409);

    // Duplicate email rejected (case-insensitive)
    const dupEmail = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Dup',
        username: `other_${suffix}`,
        dob: '1998-05-10',
        email: userEmail.toUpperCase(),
        password,
        confirmPassword: password,
      },
    });
    expect(dupEmail.statusCode).toBe(409);

    // Wrong password -> generic "Invalid credentials"
    const wrongPass = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { identifier: username, password: 'WrongPassword1!' },
    });
    expect(wrongPass.statusCode).toBe(401);
    expect((wrongPass.json() as { message: string }).message).toBe('Invalid credentials');

    // Unknown user -> same generic "Invalid credentials"
    const unknownUser = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { identifier: `missing_${suffix}`, password },
    });
    expect(unknownUser.statusCode).toBe(401);
    expect((unknownUser.json() as { message: string }).message).toBe('Invalid credentials');

    // Login with mixed-case username
    const loginUsername = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { identifier: username.toUpperCase(), password },
    });
    expect(loginUsername.statusCode).toBe(200);

    // Login with mixed-case email
    const loginEmail = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { identifier: userEmail.toUpperCase(), password },
    });
    expect(loginEmail.statusCode).toBe(200);
  });

  it('upgrades anonymous account in one transaction preserving id/username and cleans up expired guests without deleting upgraded users', { timeout: 25_000 }, async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 8);
    const anonUsername = `anon_${suffix}`;
    const expiredUsername = `exp_${suffix}`;

    const anonRes = await app.inject({
      method: 'POST',
      url: '/auth/anonymous',
      payload: { username: anonUsername },
    });
    expect(anonRes.statusCode).toBe(201);
    const anonBody = anonRes.json() as { accessToken: string; user: { id: string; accountType: string; expiresAt: string } };
    createdIds.push(anonBody.user.id);
    expect(anonBody.user.accountType).toBe('ANONYMOUS');
    expect(anonBody.user.expiresAt).toBeTruthy();

    // Shared namespace blocks creating normal account with anonymous username
    const sharedDup = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Dup',
        username: anonUsername,
        dob: '1998-01-01',
        email: `dup.${suffix}@example.test`,
        password: 'Password123!',
        confirmPassword: 'Password123!',
      },
    });
    expect(sharedDup.statusCode).toBe(409);

    // Upgrade via complete-account in ONE transaction without OTP
    const upgradeEmail = `upgrade.${suffix}@example.test`;
    const upgradePassword = 'UpgradedPassword1!';
    const upgradedRes = await app.inject({
      method: 'POST',
      url: '/auth/complete-account',
      headers: { authorization: `Bearer ${anonBody.accessToken}` },
      payload: {
        name: 'Upgraded User',
        dob: '1997-02-02',
        email: upgradeEmail,
        password: upgradePassword,
      },
    });
    expect(upgradedRes.statusCode).toBe(200);
    const upgraded = (upgradedRes.json() as {
      upgraded: boolean;
      user: { id: string; username: string; accountType: string; expiresAt: string | null };
    });
    expect(upgraded.upgraded).toBe(true);
    expect(upgraded.user.id).toBe(anonBody.user.id);
    expect(upgraded.user.username).toBe(anonUsername);
    expect(upgraded.user.accountType).toBe('NORMAL');
    expect(upgraded.user.expiresAt).toBeNull();

    // Can now log in as upgraded user with username or email
    const loginAfterUpgrade = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { identifier: upgradeEmail, password: upgradePassword },
    });
    expect(loginAfterUpgrade.statusCode).toBe(200);

    // Create a second anonymous user and backdate expiresAt to simulate 24h expiry
    const expRes = await app.inject({
      method: 'POST',
      url: '/auth/anonymous',
      payload: { username: expiredUsername },
    });
    expect(expRes.statusCode).toBe(201);
    const expBody = expRes.json() as { accessToken: string; user: { id: string } };
    createdIds.push(expBody.user.id);
    await prisma!.user.update({
      where: { id: expBody.user.id },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });

    // /auth/me on expired anonymous user returns 401 and clears cookie
    const expiredMe = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { authorization: `Bearer ${expBody.accessToken}` },
    });
    expect(expiredMe.statusCode).toBe(401);
    expect(String(expiredMe.headers['set-cookie'])).toContain('Max-Age=0');

    // Unauthorized cron call rejected
    expect((await app.inject({ method: 'POST', url: '/auth/cron/cleanup-anonymous' })).statusCode).toBe(401);

    // Authorized cron cleanup deletes expired guest ONLY, upgraded user survives
    const cleanup = await app.inject({
      method: 'POST',
      url: '/auth/cron/cleanup-anonymous',
      headers: { 'x-cron-secret': cronSecret },
    });
    expect(cleanup.statusCode).toBe(200);
    expect(await prisma!.user.findUnique({ where: { id: expBody.user.id } })).toBeNull();
    expect(await prisma!.user.findUnique({ where: { id: anonBody.user.id } })).not.toBeNull();
  });
});
