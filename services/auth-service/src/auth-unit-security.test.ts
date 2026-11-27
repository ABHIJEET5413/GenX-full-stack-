import { describe, expect, it } from 'vitest';
import { runAnonymousCleanupOnce } from './cleanup-job.js';
import { OTP_MAX_ATTEMPTS, generateOtpCode, hashOtpCode, verifyOtpCodeHash } from './otp.js';
import { InMemoryRateLimiter } from './rate-limit.js';
import { UnavailableAuthRepository, type AuthRepository } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';
import { CloudflareTurnstileVerifier } from './turnstile.js';

const secret = 'a-long-development-secret-that-is-not-for-production';

describe('rebuilt auth unit security controls', () => {
  it('binds anonymous session JWT expiry to fixed expiresAt and blocks sliding refresh', async () => {
    const tokens = new TokenService(secret);
    const repo = new UnavailableAuthRepository();
    repo.createSession = async () => undefined;
    repo.rotateSession = async () => ({
      id: '11111111-1111-4111-8111-111111111111',
      email: '',
      username: 'guest_one',
      isTeen: false,
      accountType: 'ANONYMOUS',
      expiresAt: new Date(Date.now() + 60_000),
    });

    const sessions = new SessionService(repo, tokens);
    const fixedExpiry = new Date(Date.now() + 3600_000);
    const pair = await sessions.issueForUser({
      id: '11111111-1111-4111-8111-111111111111',
      email: '',
      username: 'guest_one',
      isTeen: false,
      accountType: 'ANONYMOUS',
      expiresAt: fixedExpiry,
    });

    const claims = await tokens.verifySessionAccessToken(pair.accessToken);
    expect(claims.accountType).toBe('ANONYMOUS');
    expect(claims.expiresAt).toBe(fixedExpiry.toISOString());
    await expect(sessions.refresh('raw-refresh')).rejects.toThrow('ANONYMOUS_NO_SLIDING_REFRESH');
  });

  it('rejects expired anonymous tokens immediately', async () => {
    const tokens = new TokenService(secret);
    const expiredToken = await tokens.issueAccessToken({
      subject: '11111111-1111-4111-8111-111111111111',
      sessionId: '22222222-2222-4222-8222-222222222222',
      accountType: 'ANONYMOUS',
      expiresAt: new Date(Date.now() - 5_000),
    });
    await expect(tokens.verifySessionAccessToken(expiredToken)).rejects.toThrow();
  });

  it('generates and verifies 6-digit argon2 OTPs including email binding', async () => {
    expect(OTP_MAX_ATTEMPTS).toBe(5);
    const code = generateOtpCode();
    expect(code).toMatch(/^\d{6}$/);
    const hash = await hashOtpCode(code, 'user@example.com');
    await expect(verifyOtpCodeHash(hash, code, 'USER@example.com')).resolves.toBe(true);
    await expect(verifyOtpCodeHash(hash, code, 'other@example.com')).resolves.toBe(false);
    await expect(verifyOtpCodeHash(hash, '000000', 'user@example.com')).resolves.toBe(false);
  });

  it('enforces Turnstile token requirement when secret key is configured', async () => {
    const disabled = new CloudflareTurnstileVerifier(undefined);
    expect(disabled.enabled).toBe(false);
    await expect(disabled.verify(undefined)).resolves.toEqual({ ok: true });

    const enabled = new CloudflareTurnstileVerifier('turnstile-secret-123');
    expect(enabled.enabled).toBe(true);
    await expect(enabled.verify('')).resolves.toEqual({ ok: false, code: 'CAPTCHA_REQUIRED' });
  });

  it('rate limits excessive attempts by key and invokes cleanup repository', async () => {
    const limiter = new InMemoryRateLimiter();
    for (let i = 0; i < 3; i += 1) {
      expect((await limiter.consume('ip:1.2.3.4', 3, 60_000)).allowed).toBe(true);
    }
    expect((await limiter.consume('ip:1.2.3.4', 3, 60_000)).allowed).toBe(false);

    const repo: AuthRepository = new UnavailableAuthRepository();
    repo.deleteExpiredAnonymousUsers = async () => ({ deletedCount: 4, deletedUserIds: [] });
    await expect(runAnonymousCleanupOnce(repo)).resolves.toBe(4);
  });
});
