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
    expect((await app.inject({ method: 'GET', url: '/v1/explore/trending?type=photos&window=day&limit=18', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/explore/trending', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: '/v1/explore/seen', headers: { authorization: `Bearer ${token}` }, payload: { postIds: [targetId] } })).statusCode).toBe(404);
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

  it('routes nearby & location endpoints, signs avatars, rejects guests, and rate-limits updates', async () => {
    const token = await signToken();
    const guestToken = await new SignJWT({
      sid: 'guest-sid',
      teen: false,
      acct: 'ANONYMOUS',
      eat: new Date(Date.now() + 3_600_000).toISOString(),
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(targetId)
      .setExpirationTime('15m')
      .sign(new TextEncoder().encode(secret));
    const authCalls: string[] = [];

    const app = buildGateway({
      authClient: {
        ...authClient,
        get: async (path) => {
          authCalls.push(`GET:${path}`);
          if (path.startsWith('/v1/explore/nearby')) {
            return {
              status: 200,
              body: {
                under18: false,
                hasLocation: true,
                showNearby: true,
                items: [{
                  id: targetId,
                  username: 'zara',
                  name: 'Zara',
                  avatarUrl: null,
                  avatarObjectKey: 'avatars/zara.png',
                  mutualCount: 2,
                  distanceLabel: 'Within 5 km',
                  verifiedBadge: true,
                  isFollowing: false,
                }],
              },
            };
          }
          return { status: 200, body: { showNearby: true, hasLocation: true, locationUpdatedAt: null, isUnder18: false } };
        },
        authenticatedPost: async (path) => {
          authCalls.push(`POST:${path}`);
          return { status: 200, body: { enabled: true, showNearby: true, hasLocation: true, locationUpdatedAt: new Date().toISOString() } };
        },
        delete: async (path) => {
          authCalls.push(`DELETE:${path}`);
          return { status: 200, body: { cleared: true, showNearby: false, hasLocation: false } };
        },
      },
      mediaUrlSigner: { createDownload: (key) => `https://cdn.example/${key}` },
      accessVerifier: new AccessVerifier(secret),
    });

    expect((await app.inject({ method: 'GET', url: '/v1/explore/nearby', headers: { authorization: `Bearer ${guestToken}` } })).statusCode).toBe(403);
    expect((await app.inject({ method: 'POST', url: '/v1/me/location', headers: { authorization: `Bearer ${guestToken}` }, payload: { lat: 28.61, lng: 77.2 } })).statusCode).toBe(403);

    const nearby = await app.inject({ method: 'GET', url: '/explore/nearby?limit=10', headers: { authorization: `Bearer ${token}` } });
    expect(nearby.statusCode).toBe(200);
    expect(nearby.json().items[0].avatarUrl).toBe('https://cdn.example/avatars/zara.png');
    expect(nearby.json().items[0].avatarObjectKey).toBeUndefined();

    expect((await app.inject({ method: 'GET', url: '/v1/me/location', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: '/v1/me/location/visibility', headers: { authorization: `Bearer ${token}` }, payload: { showNearby: false } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'DELETE', url: '/me/location', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);

    for (let i = 0; i < 6; i += 1) {
      expect((await app.inject({ method: 'POST', url: '/v1/me/location', headers: { authorization: `Bearer ${token}` }, payload: { lat: 28.61, lng: 77.21 } })).statusCode).toBe(200);
    }
    expect((await app.inject({ method: 'POST', url: '/me/location', headers: { authorization: `Bearer ${token}` }, payload: { lat: 28.61, lng: 77.21 } })).statusCode).toBe(429);

    expect(authCalls).toContain('GET:/v1/explore/nearby?limit=10');
    expect(authCalls).toContain('DELETE:/v1/me/location');
    await app.close();
  });
});
