import { describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { buildGateway } from './app.js';
import { AccessVerifier } from './access-verifier.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const subjectId = '123e4567-e89b-12d3-a456-426614174000';
const peerId = '123e4567-e89b-12d3-a456-426614174001';
const convId = '123e4567-e89b-12d3-a456-426614174002';
const msgId = '123e4567-e89b-12d3-a456-426614174003';
const idemKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

const signToken = (accountType: 'NORMAL' | 'ANONYMOUS' = 'NORMAL') =>
  new SignJWT({
    sid: 'session-1',
    acct: accountType,
    ...(accountType === 'ANONYMOUS' ? { eat: new Date(Date.now() + 60 * 60 * 1_000).toISOString() } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(subjectId)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(secret));

const fakeAuth = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
  get: async (path: string) => ({ status: 200, body: { path, showActivityStatus: false } }),
  authenticatedPost: async (_path: string, _userId: string, _reqId: string, body: unknown) => ({
    status: 200,
    body: { ...(typeof body === 'object' && body !== null ? body : {}), updated: true },
  }),
};

describe('gateway DM routes, signing, block checks, uploads, GIF proxy and reports', () => {
  it('signs peer avatars, DM attachments, and shared posts while stripping raw objectKeys', async () => {
    const token = await signToken();
    const signer = { createDownload: (key: string) => `https://cdn.example/${key}?sig=1` };
    let queriedUrl = '';
    const app = buildGateway({
      authClient: fakeAuth,
      accessVerifier: new AccessVerifier(secret),
      mediaUrlSigner: signer,
      messagingClient: {
        request: async () => ({ status: 200, body: {} }),
        get: async (url) => {
          queriedUrl = url;
          if (url.startsWith('/v1/conversations?')) {
            return {
              status: 200,
              body: {
                items: [
                  {
                    id: convId,
                    peer: { id: peerId, username: 'alice', avatarObjectKey: 'avatars/alice.jpg', avatarUrl: null },
                  },
                ],
                unreadRequestsCount: 2,
              },
            };
          }
          return {
            status: 200,
            body: {
              items: [
                {
                  id: msgId,
                  type: 'POST_SHARE',
                  mediaUrls: [{ objectKey: 'dm/u1/img.jpg', contentType: 'image/jpeg' }],
                  sharedPost: { id: 'p1', thumbnailObjectKey: 'posts/p1.jpg', thumbnailUrl: null },
                },
              ],
            },
          };
        },
      },
    });

    const listRes = await app.inject({
      method: 'GET',
      url: '/v1/conversations?folder=requests',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(listRes.statusCode).toBe(200);
    expect(queriedUrl).toContain('folder=requests');
    const listBody = listRes.json() as { items: Array<{ peer: Record<string, unknown> }>; unreadRequestsCount: number };
    expect(listBody.unreadRequestsCount).toBe(2);
    expect(listBody.items[0]?.peer.avatarUrl).toBe('https://cdn.example/avatars/alice.jpg?sig=1');
    expect(listBody.items[0]?.peer).not.toHaveProperty('avatarObjectKey');

    const msgsRes = await app.inject({
      method: 'GET',
      url: `/v1/conversations/${convId}/messages`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(msgsRes.statusCode).toBe(200);
    const msgsBody = msgsRes.json() as {
      items: Array<{ mediaUrls: Array<Record<string, unknown>>; sharedPost: Record<string, unknown> }>;
    };
    expect(msgsBody.items[0]?.mediaUrls[0]?.url).toBe('https://cdn.example/dm/u1/img.jpg?sig=1');
    expect(msgsBody.items[0]?.mediaUrls[0]).not.toHaveProperty('objectKey');
    expect(msgsBody.items[0]?.sharedPost.thumbnailUrl).toBe('https://cdn.example/posts/p1.jpg?sig=1');
    expect(msgsBody.items[0]?.sharedPost).not.toHaveProperty('thumbnailObjectKey');
    await app.close();
  });

  it('rejects anonymous users across DM, call, upload, GIF, block, report, and activity routes', async () => {
    const anonToken = await signToken('ANONYMOUS');
    const app = buildGateway({
      authClient: fakeAuth,
      accessVerifier: new AccessVerifier(secret),
      messagingClient: { request: async () => ({ status: 200, body: {} }), get: async () => ({ status: 200, body: {} }), delete: async () => ({ status: 200, body: {} }) },
      contentClient: { request: async () => ({ status: 201, body: {} }), get: async () => ({ status: 200, body: {} }) },
      userClient: { request: async () => ({ status: 204, body: undefined }), get: async () => ({ status: 200, body: { items: [] } }) },
      trustClient: { request: async () => ({ status: 201, body: {} }) },
      callClient: { request: async () => ({ status: 201, body: {} }), get: async () => ({ status: 200, body: {} }) },
    });

    const checks: Array<{ method: 'GET' | 'POST' | 'DELETE'; url: string; payload?: Record<string, unknown> }> = [
      { method: 'GET', url: '/v1/conversations?folder=inbox' },
      { method: 'POST', url: '/v1/conversations/direct', payload: { recipientId: peerId, type: 'TEXT', text: 'hi' } },
      { method: 'POST', url: '/v1/messages/upload', payload: { filename: 'a.jpg', contentType: 'image/jpeg', contentLength: 100 } },
      { method: 'GET', url: '/v1/gifs/search?q=cat' },
      { method: 'POST', url: `/v1/users/${peerId}/block` },
      { method: 'GET', url: '/v1/users/blocked' },
      { method: 'POST', url: '/v1/reports', payload: { targetUserId: peerId, reason: 'SPAM' } },
      { method: 'POST', url: '/v1/calls', payload: { participantIds: [peerId], mode: 'AUDIO', idempotencyKey: idemKey } },
      { method: 'GET', url: '/v1/me/activity-status' },
    ];
    for (const req of checks) {
      const res = await app.inject({
        method: req.method,
        url: req.url,
        headers: { authorization: `Bearer ${anonToken}` },
        ...(req.payload ? { payload: req.payload } : {}),
      });
      expect(res.statusCode).toBe(403);
    }
    await app.close();
  });

  it('blocks calls when either participant has blocked the other and allows non-blocked calls', async () => {
    const token = await signToken();
    let blocked = true;
    const app = buildGateway({
      authClient: fakeAuth,
      accessVerifier: new AccessVerifier(secret),
      userClient: {
        request: async () => ({ status: 204, body: undefined }),
        get: async () => ({ status: 200, body: { allowed: !blocked } }),
      },
      callClient: { request: async () => ({ status: 201, body: { id: 'call-1', status: 'RINGING' } }) },
    });

    const blockedRes = await app.inject({
      method: 'POST',
      url: '/v1/calls',
      headers: { authorization: `Bearer ${token}` },
      payload: { participantIds: [peerId], mode: 'VIDEO', idempotencyKey: idemKey },
    });
    expect(blockedRes.statusCode).toBe(403);
    expect(blockedRes.json()).toMatchObject({ code: 'RELATIONSHIP_BLOCKED' });

    blocked = false;
    const okRes = await app.inject({
      method: 'POST',
      url: '/v1/calls',
      headers: { authorization: `Bearer ${token}` },
      payload: { participantIds: [peerId], mode: 'AUDIO', idempotencyKey: idemKey },
    });
    expect(okRes.statusCode).toBe(201);
    await app.close();
  });

  it('enforces upload MIME allowlist, attaches signed downloadUrl, and rate-limits at 20/min', async () => {
    const token = await signToken();
    const app = buildGateway({
      authClient: fakeAuth,
      accessVerifier: new AccessVerifier(secret),
      mediaUrlSigner: { createDownload: (key) => `https://cdn.example/${key}` },
      contentClient: {
        request: async () => ({ status: 201, body: { mediaId: 'm1', objectKey: 'media/u/m1/pic.jpg', uploadUrl: 'https://s3/put' } }),
        get: async () => ({ status: 200, body: {} }),
      },
    });

    const badMime = await app.inject({
      method: 'POST',
      url: '/v1/messages/upload',
      headers: { authorization: `Bearer ${token}` },
      payload: { filename: 'bad.exe', contentType: 'application/x-msdownload', contentLength: 100 },
    });
    expect(badMime.statusCode).toBe(400);

    for (let i = 0; i < 20; i += 1) {
      const ok = await app.inject({
        method: 'POST',
        url: '/v1/messages/upload',
        headers: { authorization: `Bearer ${token}` },
        payload: { filename: 'pic.jpg', contentType: 'image/jpeg', contentLength: 1024 },
      });
      expect(ok.statusCode).toBe(201);
      expect(ok.json()).toMatchObject({ downloadUrl: 'https://cdn.example/media/u/m1/pic.jpg' });
    }

    const limited = await app.inject({
      method: 'POST',
      url: '/v1/messages/upload',
      headers: { authorization: `Bearer ${token}` },
      payload: { filename: 'pic.jpg', contentType: 'image/jpeg', contentLength: 1024 },
    });
    expect(limited.statusCode).toBe(429);
    await app.close();
  });

  it('handles unconfigured GIPHY key, block/unblock/blocked list, reports, and activity status', async () => {
    const token = await signToken();
    const forwarded: Array<{ path: string; body: unknown }> = [];
    const app = buildGateway({
      authClient: fakeAuth,
      accessVerifier: new AccessVerifier(secret),
      mediaUrlSigner: { createDownload: (k) => `https://cdn.example/${k}` },
      userClient: {
        request: async (path, _u, _r, body) => {
          forwarded.push({ path, body });
          return { status: 204, body: undefined };
        },
        get: async () => ({
          status: 200,
          body: { items: [{ id: peerId, username: 'alice', name: 'Alice', avatarObjectKey: 'avatars/a.png', blockedAt: '2026-01-01T00:00:00Z' }] },
        }),
      },
      trustClient: {
        request: async (path, _u, _r, body) => {
          forwarded.push({ path, body });
          return { status: 201, body: { id: 'rep-1' } };
        },
      },
    });

    const gifRes = await app.inject({ method: 'GET', url: '/v1/gifs/search?q=wave', headers: { authorization: `Bearer ${token}` } });
    expect(gifRes.statusCode).toBe(200);
    expect(gifRes.json()).toEqual({ items: [], configured: false });

    const blockRes = await app.inject({ method: 'POST', url: `/v1/users/${peerId}/block`, headers: { authorization: `Bearer ${token}` } });
    expect(blockRes.statusCode).toBe(204);

    const unblockRes = await app.inject({ method: 'DELETE', url: `/v1/users/${peerId}/block`, headers: { authorization: `Bearer ${token}` } });
    expect(unblockRes.statusCode).toBe(204);

    const blockedList = await app.inject({ method: 'GET', url: '/v1/users/blocked', headers: { authorization: `Bearer ${token}` } });
    expect(blockedList.statusCode).toBe(200);
    const blockedJson = blockedList.json() as { items: Array<Record<string, unknown>> };
    expect(blockedJson.items[0]?.avatarUrl).toBe('https://cdn.example/avatars/a.png');
    expect(blockedJson.items[0]).not.toHaveProperty('avatarObjectKey');

    const reportRes = await app.inject({
      method: 'POST',
      url: '/v1/reports',
      headers: { authorization: `Bearer ${token}` },
      payload: { targetUserId: peerId, conversationId: convId, reason: 'FAKE_ACCOUNT' },
    });
    expect(reportRes.statusCode).toBe(201);
    expect(forwarded.find((f) => f.path === '/v1/trust/reports')?.body).toMatchObject({
      targetType: 'USER',
      targetId: peerId,
      category: 'IMPERSONATION',
    });

    const actGet = await app.inject({ method: 'GET', url: '/v1/me/activity-status', headers: { authorization: `Bearer ${token}` } });
    expect(actGet.statusCode).toBe(200);
    const actPost = await app.inject({
      method: 'POST',
      url: '/me/activity-status',
      headers: { authorization: `Bearer ${token}` },
      payload: { showActivityStatus: false },
    });
    expect(actPost.statusCode).toBe(200);
    await app.close();
  });
});
