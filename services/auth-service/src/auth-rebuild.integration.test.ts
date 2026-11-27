import { randomUUID } from 'node:crypto';
import { PrismaClient } from './generated/prisma/index.js';
import { afterAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import type { VerificationEmailDelivery } from './email-delivery.js';
import type { GoogleIdTokenVerifier, VerifiedGoogleIdentity } from './google-id-token.js';
import { PrismaAuthRepository } from './prisma-repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import type { TurnstileVerifier } from './turnstile.js';

const databaseUrl = process.env.AUTH_DATABASE_URL;
const prisma = databaseUrl ? new PrismaClient({ datasourceUrl: databaseUrl }) : undefined;
const suite = describe.skipIf(!prisma);
const secret = 'a-long-development-secret-that-is-not-for-production';
const cronSecret = 'test-cron-secret-value-123';

suite('rebuilt auth end-to-end persistence', () => {
  const createdIds: string[] = [];
  const sentOtps = new Map<string, string>();
  const tokens = new TokenService(secret);
  const repository = prisma ? new PrismaAuthRepository(prisma) : undefined!;
  const sessions = new SessionService(repository, tokens);

  const email: VerificationEmailDelivery = {
    send: async () => undefined,
    sendOtp: async ({ to, code }) => {
      sentOtps.set(to.toLowerCase(), code);
    },
  };

  const turnstile: TurnstileVerifier = {
    enabled: true,
    verify: async (token) => {
      if (!token) return { ok: false, code: 'CAPTCHA_REQUIRED' };
      if (token === 'bad-captcha') return { ok: false, code: 'CAPTCHA_FAILED' };
      return { ok: true };
    },
  };

  const googleIdentities = new Map<string, VerifiedGoogleIdentity>();
  const googleVerifier: GoogleIdTokenVerifier = {
    enabled: true,
    verifyIdToken: async (idToken) => {
      const id = googleIdentities.get(idToken);
      if (!id) throw new Error('Invalid token');
      return id;
    },
  };

  const app = buildApp({
    repository,
    tokens,
    sessions,
    email,
    turnstile,
    googleVerifier,
    cronSecret,
  });

  afterAll(async () => {
    if (prisma && createdIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdIds } } }).catch(() => undefined);
    }
    await app.close();
    await prisma?.$disconnect();
  });

  it('supports normal signup -> OTP verify -> login via username & email, plus negative validation & 5-attempt lockout', { timeout: 25_000 }, async () => {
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
        turnstileToken: 'ok',
      },
    });
    expect(underage.statusCode).toBe(400);

    // Captcha enforced
    const missingCaptcha = await app.inject({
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
    expect(missingCaptcha.statusCode).toBe(400);

    // Successful normal signup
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
        turnstileToken: 'ok',
      },
    });
    expect(signup.statusCode).toBe(201);
    const createdUser = (signup.json() as { user: { id: string; username: string; accountType: string; emailVerified: boolean } }).user;
    createdIds.push(createdUser.id);
    expect(createdUser.username).toBe(username.toLowerCase());
    expect(createdUser.accountType).toBe('NORMAL');
    expect(createdUser.emailVerified).toBe(false);

    // Duplicate username/email rejected (case-insensitive)
    const dup = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Dup',
        username: username.toUpperCase(),
        dob: '1998-05-10',
        email: `other.${suffix}@example.test`,
        password,
        confirmPassword: password,
        turnstileToken: 'ok',
      },
    });
    expect(dup.statusCode).toBe(409);

    // Resend within 60s hits cooldown
    const cooldownRes = await app.inject({
      method: 'POST',
      url: '/auth/resend-otp',
      payload: { email: userEmail },
    });
    expect(cooldownRes.statusCode).toBe(429);

    // Verify valid OTP
    const otp = sentOtps.get(userEmail.toLowerCase())!;
    expect(otp).toMatch(/^\d{6}$/);
    const verified = await app.inject({
      method: 'POST',
      url: '/auth/verify-email',
      payload: { email: userEmail, code: otp },
    });
    expect(verified.statusCode).toBe(200);
    expect((verified.json() as { user: { emailVerified: boolean } }).user.emailVerified).toBe(true);
    const verifyCookies = verified.headers['set-cookie'];
    const sessionCookie = (Array.isArray(verifyCookies) ? verifyCookies : [String(verifyCookies)])
      .find((c) => c.startsWith('genx_session='))!
      .split(';')[0]!;

    // /auth/me via HttpOnly cookie returns sanitized user without passwordHash
    const me = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie: sessionCookie } });
    expect(me.statusCode).toBe(200);
    expect(me.json()).not.toHaveProperty('user.passwordHash');
    expect((me.json() as { user: { id: string } }).user.id).toBe(createdUser.id);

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

    // Login with email
    const loginEmail = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { identifier: userEmail.toUpperCase(), password },
    });
    expect(loginEmail.statusCode).toBe(200);

    // 5-attempt OTP lockout check on a second normal user
    const lockEmail = `lock.${suffix}@example.test`;
    const lockSignup = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Lock User',
        username: `lock_${suffix}`,
        dob: '1995-01-01',
        email: lockEmail,
        password,
        confirmPassword: password,
        turnstileToken: 'ok',
      },
    });
    expect(lockSignup.statusCode).toBe(201);
    createdIds.push((lockSignup.json() as { user: { id: string } }).user.id);
    const realLockOtp = sentOtps.get(lockEmail)!;
    const wrongCode = realLockOtp === '000000' ? '111111' : '000000';
    for (let i = 1; i <= 4; i += 1) {
      const attempt = await app.inject({ method: 'POST', url: '/auth/verify-email', payload: { email: lockEmail, code: wrongCode } });
      expect(attempt.statusCode).toBe(400);
    }
    const fifth = await app.inject({ method: 'POST', url: '/auth/verify-email', payload: { email: lockEmail, code: wrongCode } });
    expect(fifth.statusCode).toBe(429);
    const evenValidAfterLockout = await app.inject({ method: 'POST', url: '/auth/verify-email', payload: { email: lockEmail, code: realLockOtp } });
    expect(evenValidAfterLockout.statusCode).toBe(429);
  });

  it('upgrades anonymous account preserving id/username and cleans up expired guests without deleting upgraded users', { timeout: 25_000 }, async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 8);
    const anonUsername = `anon_${suffix}`;
    const expiredUsername = `exp_${suffix}`;

    const anonRes = await app.inject({
      method: 'POST',
      url: '/auth/anonymous',
      payload: { username: anonUsername, turnstileToken: 'ok' },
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
        turnstileToken: 'ok',
      },
    });
    expect(sharedDup.statusCode).toBe(409);

    // Upgrade via complete-account (step 1: send OTP)
    const upgradeEmail = `upgrade.${suffix}@example.test`;
    const step1 = await app.inject({
      method: 'POST',
      url: '/auth/complete-account',
      headers: { authorization: `Bearer ${anonBody.accessToken}` },
      payload: {
        name: 'Upgraded User',
        dob: '1997-02-02',
        email: upgradeEmail,
        password: 'UpgradedPassword1!',
        confirmPassword: 'UpgradedPassword1!',
      },
    });
    expect(step1.statusCode).toBe(202);
    const upgradeOtp = sentOtps.get(upgradeEmail)!;

    // Step 2: verify OTP & upgrade atomically
    const step2 = await app.inject({
      method: 'POST',
      url: '/auth/complete-account',
      headers: { authorization: `Bearer ${anonBody.accessToken}` },
      payload: {
        name: 'Upgraded User',
        dob: '1997-02-02',
        email: upgradeEmail,
        password: 'UpgradedPassword1!',
        confirmPassword: 'UpgradedPassword1!',
        otpCode: upgradeOtp,
      },
    });
    expect(step2.statusCode).toBe(200);
    const upgraded = (step2.json() as { user: { id: string; username: string; accountType: string; expiresAt: string | null } }).user;
    expect(upgraded.id).toBe(anonBody.user.id);
    expect(upgraded.username).toBe(anonUsername);
    expect(upgraded.accountType).toBe('NORMAL');
    expect(upgraded.expiresAt).toBeNull();

    // Create a second anonymous user and backdate expiresAt to simulate 24h expiry
    const expRes = await app.inject({
      method: 'POST',
      url: '/auth/anonymous',
      payload: { username: expiredUsername, turnstileToken: 'ok' },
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

  it('handles Google new user onboarding, existing email linking, and in-place anonymous upgrade', { timeout: 25_000 }, async () => {
    const suffix = randomUUID().replaceAll('-', '').slice(0, 8);
    const brandNewToken = `tok-new-${suffix}`;
    googleIdentities.set(brandNewToken, {
      googleId: `g-new-${suffix}`,
      email: `gnew.${suffix}@example.test`,
      emailVerified: true,
      name: 'Google Newcomer',
    });

    // 1. Brand-new Google user -> needsOnboarding = true
    const gNew = await app.inject({ method: 'POST', url: '/auth/google', payload: { idToken: brandNewToken } });
    expect(gNew.statusCode).toBe(200);
    const gNewBody = gNew.json() as { accessToken: string; needsOnboarding: boolean; user: { id: string; emailVerified: boolean; accountType: string } };
    createdIds.push(gNewBody.user.id);
    expect(gNewBody.needsOnboarding).toBe(true);
    expect(gNewBody.user.emailVerified).toBe(true);
    expect(gNewBody.user.accountType).toBe('NORMAL');

    const onboarded = await app.inject({
      method: 'POST',
      url: '/auth/google/onboarding',
      headers: { authorization: `Bearer ${gNewBody.accessToken}` },
      payload: { username: `google_${suffix}`, dob: '1999-03-03' },
    });
    expect(onboarded.statusCode).toBe(200);
    expect((onboarded.json() as { user: { username: string; needsOnboarding: boolean } }).user).toMatchObject({
      username: `google_${suffix}`,
      needsOnboarding: false,
    });

    // 2. Existing verified email user logs in with Google -> links googleId
    const existingEmail = `existing.${suffix}@example.test`;
    const regExisting = await app.inject({
      method: 'POST',
      url: '/auth/signup',
      payload: {
        name: 'Existing User',
        username: `exist_${suffix}`,
        dob: '1994-07-07',
        email: existingEmail,
        password: 'Password123!',
        confirmPassword: 'Password123!',
        turnstileToken: 'ok',
      },
    });
    const existingId = (regExisting.json() as { user: { id: string } }).user.id;
    createdIds.push(existingId);
    const existingLinkToken = `tok-exist-${suffix}`;
    googleIdentities.set(existingLinkToken, {
      googleId: `g-exist-${suffix}`,
      email: existingEmail,
      emailVerified: true,
      name: 'Existing User',
    });
    const gExisting = await app.inject({ method: 'POST', url: '/auth/google', payload: { idToken: existingLinkToken } });
    expect(gExisting.statusCode).toBe(200);
    expect((gExisting.json() as { user: { id: string; googleLinked: boolean } }).user).toMatchObject({
      id: existingId,
      googleLinked: true,
    });

    // 3. Active anonymous user upgrades in place via Google
    const anonUpgradeName = `ganon_${suffix}`;
    const anonRes = await app.inject({
      method: 'POST',
      url: '/auth/anonymous',
      payload: { username: anonUpgradeName, turnstileToken: 'ok' },
    });
    const anonData = anonRes.json() as { accessToken: string; user: { id: string } };
    createdIds.push(anonData.user.id);
    const anonGoogleToken = `tok-anon-${suffix}`;
    googleIdentities.set(anonGoogleToken, {
      googleId: `g-anon-${suffix}`,
      email: `ganon.${suffix}@example.test`,
      emailVerified: true,
      name: 'Upgraded Guest',
    });

    const missingDob = await app.inject({
      method: 'POST',
      url: '/auth/google',
      headers: { authorization: `Bearer ${anonData.accessToken}` },
      payload: { idToken: anonGoogleToken },
    });
    expect(missingDob.statusCode).toBe(400);

    const gUpgrade = await app.inject({
      method: 'POST',
      url: '/auth/google',
      headers: { authorization: `Bearer ${anonData.accessToken}` },
      payload: { idToken: anonGoogleToken, dob: '1996-08-08' },
    });
    expect(gUpgrade.statusCode).toBe(200);
    expect(gUpgrade.json()).toMatchObject({
      upgraded: true,
      user: {
        id: anonData.user.id,
        username: anonUpgradeName,
        accountType: 'NORMAL',
        expiresAt: null,
        googleLinked: true,
      },
    });
  });
});
