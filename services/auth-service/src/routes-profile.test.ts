import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { UnavailableAuthRepository, UsernameChangeLimitError, UsernameTakenError, type AuthRepository } from './repository.js';

describe('auth profile identity routes', () => {
  it('checks username availability and enforces 14-day rate limits cleanly', async () => {
    const repo: AuthRepository = Object.assign(new UnavailableAuthRepository(), {
      isReady: async () => true,
      checkUsernameAvailable: async (u: string) =>
        u === 'alice_1' ? { valid: true, available: false, reason: 'TAKEN' as const } : { valid: true, available: true },
      getUsernameChangeQuota: async () => ({ remaining: 1, nextAllowedAt: null }),
      updateUsernameAndName: async (_userId: string, name: string, username: string) => {
        if (username === 'taken_name') throw new UsernameTakenError();
        if (username === 'limit_hit') throw new UsernameChangeLimitError(new Date('2026-12-10T00:00:00.000Z'));
        return {
          user: {
            id: '11111111-1111-4111-8111-111111111111',
            username,
            accountType: 'NORMAL' as const,
            name,
            email: 'a@test.com',
            emailVerified: false,
            dob: new Date('1998-01-01'),
            expiresAt: null,
            createdAt: new Date('2026-01-01'),
            isTeen: false,
          },
          usernameChanged: true,
          remainingChanges: 1,
          nextAllowedAt: null,
        };
      },
    });
    const app = buildApp({ repository: repo });

    const avail = await app.inject({ method: 'GET', url: '/v1/usernames/available?u=alice_1' });
    expect(avail.statusCode).toBe(200);
    expect(avail.json()).toEqual({ valid: true, available: false, reason: 'TAKEN' });

    const taken = await app.inject({
      method: 'POST',
      url: '/v1/auth/profile-identity',
      headers: { 'x-genx-user-id': '11111111-1111-4111-8111-111111111111' },
      payload: { name: 'Alice', username: 'taken_name' },
    });
    expect(taken.statusCode).toBe(409);

    const limited = await app.inject({
      method: 'POST',
      url: '/v1/auth/profile-identity',
      headers: { 'x-genx-user-id': '11111111-1111-4111-8111-111111111111' },
      payload: { name: 'Alice', username: 'limit_hit' },
    });
    expect(limited.statusCode).toBe(429);

    const guestBlocked = await app.inject({
      method: 'POST',
      url: '/v1/auth/profile-identity',
      headers: { 'x-genx-user-id': '11111111-1111-4111-8111-111111111111', 'x-genx-account-type': 'ANONYMOUS' },
      payload: { name: 'Alice', username: 'new_alice' },
    });
    expect(guestBlocked.statusCode).toBe(403);
    await app.close();
  });
});
