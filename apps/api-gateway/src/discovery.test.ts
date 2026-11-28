import { describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { buildGateway } from './app.js';
import { AccessVerifier } from './access-verifier.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const subjectId = '123e4567-e89b-12d3-a456-426614174000';
const targetId = '123e4567-e89b-12d3-a456-426614174001';
const idempotencyKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

const signToken = () =>
  new SignJWT({ sid: 'session-1' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(subjectId)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(secret));

const authClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

describe('gateway Phase 06 discovery routes', () => {
  it('enriches story feed reads with relationship context headers and routes stories/reels/explore/search', async () => {
    const token = await signToken();
    const contentGets: Array<{ path: string; extra?: Record<string, string> | undefined }> = [];
    const contentPosts: string[] = [];
    const searchGets: string[] = [];

    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      userClient: {
        request: async () => ({ status: 204, body: undefined }),
        get: async (path) => ({
          status: 200,
          body: path.includes('CLOSE_FRIEND') ? { items: [{ userId: targetId }] } : { items: [{ userId: targetId }] },
        }),
      },
      contentClient: {
        request: async (path) => { contentPosts.push(path); return { status: 201, body: { id: targetId } }; },
        get: async (path, _u, _r, extra) => { contentGets.push({ path, extra }); return { status: 200, body: { items: [] } }; },
      },
      searchClient: {
        request: async () => ({ status: 202, body: { indexed: true } }),
        get: async (path) => { searchGets.push(path); return { status: 200, body: { items: [] } }; },
      },
    });

    const storyFeed = await app.inject({ method: 'GET', url: '/v1/stories/feed?limit=10', headers: { authorization: `Bearer ${token}` } });
    expect(storyFeed.statusCode).toBe(200);
    expect(contentGets[0]?.extra).toEqual({ 'x-genx-following': targetId, 'x-genx-close-friends': targetId });

    expect((await app.inject({ method: 'POST', url: `/v1/stories/${targetId}/view`, headers: { authorization: `Bearer ${token}` }, payload: { idempotencyKey } })).statusCode).toBe(201);
    expect((await app.inject({ method: 'POST', url: '/v1/reels', headers: { authorization: `Bearer ${token}` }, payload: { idempotencyKey, mediaId: targetId, durationMs: 12000 } })).statusCode).toBe(201);
    expect((await app.inject({ method: 'GET', url: '/v1/explore?topic=neon&limit=10', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/v1/hashtags/trending', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/v1/search/autocomplete?q=zara&type=USERS&limit=5', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/v1/search?q=tokyo&type=ALL&limit=10', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/search?q=tokyo&type=hashtags&limit=10', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);

    expect(contentPosts).toEqual([`/v1/stories/${targetId}/view`, '/v1/reels']);
    expect(searchGets).toEqual([
      '/v1/search/autocomplete?q=zara&type=USERS&limit=5',
      '/v1/search?q=tokyo&type=ALL&limit=10',
      '/v1/search?q=tokyo&type=HASHTAGS&limit=10',
    ]);
    await app.close();
  });

  it('rate limits excessive search queries to 30 requests per minute', async () => {
    const token = await signToken();
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      searchClient: {
        request: async () => ({ status: 202, body: { indexed: true } }),
        get: async () => ({ status: 200, body: { items: [], users: [], hashtags: [], posts: [], nextCursor: null } }),
      },
    });

    for (let i = 0; i < 30; i += 1) {
      const ok = await app.inject({ method: 'GET', url: `/v1/search?q=user${i}`, headers: { authorization: `Bearer ${token}` } });
      expect(ok.statusCode).toBe(200);
    }
    const throttled = await app.inject({ method: 'GET', url: '/v1/search?q=excess', headers: { authorization: `Bearer ${token}` } });
    expect(throttled.statusCode).toBe(429);
    expect(throttled.json().code).toBe('RATE_LIMITED');
    expect(throttled.headers['retry-after']).toBeDefined();
    await app.close();
  });
});
