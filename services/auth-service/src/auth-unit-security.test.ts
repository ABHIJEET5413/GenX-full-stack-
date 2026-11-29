import { describe, expect, it } from 'vitest';
import { runAnonymousCleanupOnce } from './cleanup-job.js';
import { InMemoryRateLimiter } from '@genx/resilience';
import { UnavailableAuthRepository, type AuthRepository } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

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
