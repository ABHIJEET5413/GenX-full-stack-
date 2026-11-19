import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import type { UserRepository } from './repository.js';
import { UnavailableUserRepository } from './repository.js';

class UserFake implements UserRepository {
  followedBy = '';
  async isReady() { return true; }
  async updateProfile() {}
  async getProfile() { return null; }
  async getProfileForViewer() { return null; }
  async follow(sourceUserId: string) { this.followedBy = sourceUserId; return 'FOLLOWING' as const; }
  async block() {}
  async listFollowers() { return { items: [] }; }
  async listFollowing() { return { items: [] }; }
  async setPreference() {}
}

describe('user service', () => {
  it('is live', async () => { const app = buildApp({ repository: new UnavailableUserRepository() }); expect((await app.inject('/health/live')).statusCode).toBe(200); await app.close(); });
  it('requires gateway identity and passes it to follow mutations', async () => {
    const repository = new UserFake(); const app = buildApp({ repository });
    const payload = { targetUserId: '123e4567-e89b-12d3-a456-426614174001', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' };
    expect((await app.inject({ method: 'POST', url: '/v1/relationships/follow', payload })).statusCode).toBe(401);
    const response = await app.inject({ method: 'POST', url: '/v1/relationships/follow', headers: { 'x-genx-user-id': '123e4567-e89b-12d3-a456-426614174000' }, payload });
    expect(response.statusCode).toBe(201);
    expect(repository.followedBy).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
});
