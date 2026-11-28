import { SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import { AccessVerifier } from './access-verifier.js';
import { buildGateway } from './app.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const anonId = '123e4567-e89b-12d3-a456-426614174010';
const postId = '123e4567-e89b-12d3-a456-426614174011';
const targetId = '123e4567-e89b-12d3-a456-426614174012';
const authorId = '123e4567-e89b-12d3-a456-426614174099';
const idempotencyKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

const signAnonToken = (expiresAt: Date) =>
  new SignJWT({ sid: 'anon-sess-1', teen: false, acct: 'ANONYMOUS', eat: expiresAt.toISOString() })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(anonId)
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(new TextEncoder().encode(secret));

const authClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
  get: async () => ({ status: 200, body: { items: [] } }),
  authenticatedPost: async () => ({ status: 200, body: {} }),
};

const forwardStub = {
  request: async () => ({ status: 201, body: { ok: true } }),
  get: async () => ({ status: 200, body: { items: [] } }),
};

describe('anonymous access control and public post serializer', () => {
  it('allows anonymous viewers on public feed/explore/reels and strips author identity to "GenX user"', async () => {
    const token = await signAnonToken(new Date(Date.now() + 3600_000));
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      contentClient: {
        request: async () => ({ status: 201, body: {} }),
        get: async (path) => {
          if (path.startsWith('/v1/posts/')) {
            return {
              status: 200,
              body: {
                id: postId,
                authorId,
                username: 'real_creator',
                avatarUrl: 'https://cdn.example/avatar.png',
                caption: 'Public drop',
                location: null,
                createdAt: new Date().toISOString(),
                media: [],
              },
            };
          }
          return {
            status: 200,
            body: {
              items: [
                {
                  id: postId,
                  authorId,
                  username: 'real_creator',
                  avatarUrl: 'https://cdn.example/avatar.png',
                  caption: 'Public post',
                  location: null,
                  createdAt: new Date().toISOString(),
                  media: [],
                },
              ],
            },
          };
        },
      },
    });

    for (const path of ['/v1/feed', '/v1/explore', '/v1/reels', `/v1/posts/${postId}`]) {
      const res = await app.inject({
        method: 'GET',
        url: path,
        headers: { cookie: `genx_session=${encodeURIComponent(token)}` },
      });
      expect(res.statusCode).toBe(200);
      const json = res.json() as Record<string, unknown>;
      const item = Array.isArray(json.items) ? (json.items[0] as Record<string, unknown>) : json;
      expect(item).not.toHaveProperty('authorId');
      expect(item).not.toHaveProperty('username');
      expect(item).not.toHaveProperty('avatarUrl');
      expect(item.author).toEqual({ name: 'GenX user' });
    }
    await app.close();
  });

  it('rejects ANONYMOUS users with 403 on write and social/private routes', async () => {
    const token = await signAnonToken(new Date(Date.now() + 3600_000));
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      userClient: forwardStub,
      contentClient: forwardStub,
      messagingClient: forwardStub,
      searchClient: forwardStub,
      callClient: forwardStub,
      liveClient: forwardStub,
      watchClient: forwardStub,
      gameClient: forwardStub,
      matchmakingClient: forwardStub,
      communityClient: forwardStub,
      recommendationClient: forwardStub,
      trustClient: forwardStub,
    });

    const restrictedRequests: Array<{ method: 'GET' | 'POST'; url: string; payload?: Record<string, unknown> }> = [
      { method: 'POST', url: '/v1/posts', payload: { idempotencyKey, mediaIds: [postId] } },
      { method: 'POST', url: '/v1/posts/like', payload: { postId, idempotencyKey } },
      { method: 'POST', url: '/v1/comments', payload: { postId, body: 'hi', idempotencyKey } },
      { method: 'POST', url: '/v1/relationships/follow', payload: { targetUserId: targetId, idempotencyKey } },
      { method: 'POST', url: '/v1/profiles/me', payload: { displayName: 'Anon', isPrivate: false } },
      { method: 'GET', url: '/v1/profiles/me' },
      { method: 'POST', url: '/v1/messages', payload: { conversationId: targetId, body: 'hi', idempotencyKey } },
      { method: 'GET', url: '/v1/conversations' },
      { method: 'GET', url: '/v1/notifications' },
      { method: 'GET', url: '/v1/calls' },
      { method: 'POST', url: '/v1/live/streams', payload: { title: 'Live', idempotencyKey } },
      { method: 'GET', url: '/v1/watch/parties' },
      { method: 'GET', url: '/v1/games/matches' },
      { method: 'POST', url: '/v1/matchmaking/queue', payload: { interests: ['music'], age: 21, minAge: 18, maxAge: 30, idempotencyKey } },
      { method: 'GET', url: '/v1/communities' },
      { method: 'GET', url: '/v1/events' },
      { method: 'GET', url: '/v1/marketplace/listings' },
      { method: 'GET', url: '/v1/stories/feed' },
      { method: 'POST', url: '/v1/trust/reports', payload: { targetType: 'POST', targetId: postId, category: 'SPAM', details: 'spam post', idempotencyKey } },
      { method: 'GET', url: '/v1/auth/sessions' },
    ];

    for (const req of restrictedRequests) {
      const res = await app.inject({
        method: req.method,
        url: req.url,
        headers: { authorization: `Bearer ${token}` },
        ...(req.payload ? { payload: req.payload } : {}),
      });
      expect(res.statusCode).toBe(403);
      expect((res.json() as { code: string }).code).toBe('NORMAL_ACCOUNT_REQUIRED');
    }
    await app.close();
  });

  it('allows ANONYMOUS users to search public posts/hashtags while stripping users and author identity', async () => {
    const token = await signAnonToken(new Date(Date.now() + 3600_000));
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      searchClient: {
        request: async () => ({ status: 202, body: { indexed: true } }),
        get: async () => ({
          status: 200,
          body: {
            query: 'genx',
            type: 'ALL',
            users: [{ id: targetId, username: 'devil', name: 'Devil', avatarUrl: null, isFollowing: false, isPrivate: false, verifiedBadge: false }],
            hashtags: [{ tag: 'genx', postCount: 2 }],
            posts: [{
              id: postId,
              kind: 'POST',
              caption: 'Hello #genx',
              createdAt: '2026-11-28T00:00:00.000Z',
              tags: ['genx'],
              thumbnailUrl: null,
              thumbnailType: null,
              author: { id: targetId, username: 'devil', name: 'Devil' },
            }],
            items: [],
            nextCursor: null,
          },
        }),
      },
    });

    const res = await app.inject({
      method: 'GET',
      url: '/v1/search?q=genx&type=all',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(200);
    const json = res.json() as { users: unknown[]; hashtags: unknown[]; posts: Array<Record<string, unknown>> };
    expect(json.users).toEqual([]);
    expect(json.hashtags).toHaveLength(1);
    expect(json.posts[0]?.author).toEqual({ name: 'GenX user' });
    await app.close();
  });

  it('returns 401 and clears cookies when anonymous expiresAt has elapsed even on public endpoints', async () => {
    const expiredToken = await signAnonToken(new Date(Date.now() - 10_000));
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      contentClient: forwardStub,
    });

    const res = await app.inject({
      method: 'GET',
      url: '/v1/feed',
      headers: { cookie: `genx_session=${encodeURIComponent(expiredToken)}` },
    });
    expect(res.statusCode).toBe(401);
    expect((res.json() as { code: string }).code).toBe('ANONYMOUS_SESSION_EXPIRED');
    expect(String(res.headers['set-cookie'])).toContain('genx_session=; Max-Age=0');
    await app.close();
  });
});
