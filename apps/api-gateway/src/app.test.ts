import { describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { buildGateway } from './app.js';
import { AccessVerifier } from './access-verifier.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const subjectId = '123e4567-e89b-12d3-a456-426614174000';
const targetId = '123e4567-e89b-12d3-a456-426614174001';
const thirdId = '123e4567-e89b-12d3-a456-426614174002';
const idempotencyKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

const signToken = () =>
  new SignJWT({ sid: 'session-1' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(subjectId)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(secret));

const authClient = {
  register: async (input: { email: string }, id: string) => ({ status: 201, body: { id: 'u1', email: input.email, requestId: id } }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} })
};

describe('gateway auth composition', () => {
  it('forwards a validated registration with its request id', async () => {
    let requestId = '';
    const app = buildGateway({ authClient: { ...authClient, register: async (input, id) => { requestId = id; return { status: 201, body: { id: 'u1', email: input.email } }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/auth/register', payload: { email: 'person@example.com', password: 'correct-horse-battery', username: 'person', dateOfBirth: '1990-01-01', idempotencyKey } });
    expect(response.statusCode).toBe(201);
    expect(requestId).not.toBe('');
    await app.close();
  });

  it('forwards the verified subject, never a caller-supplied user header', async () => {
    let forwardedUserId = '';
    const token = await signToken();
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), userClient: { request: async (_path, userId) => { forwardedUserId = userId; return { status: 204, body: undefined }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/relationships/preference', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { targetUserId: targetId, idempotencyKey, preference: 'MUTE' } });
    expect(response.statusCode).toBe(204);
    expect(forwardedUserId).toBe(subjectId);
    await app.close();
  });

  it('forwards the verified subject to content publishing', async () => {
    let forwardedUserId = '';
    let forwardedBody: unknown;
    const token = await signToken();
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async (_path, userId, _requestId, body) => { forwardedUserId = userId; forwardedBody = body; return { status: 201, body: { id: 'post-1' } }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/posts', headers: { authorization: `Bearer ${token}` }, payload: { idempotencyKey, mediaIds: [targetId], mediaAltText: [{ mediaId: targetId, altText: 'A mountain trail' }], tags: ['Travel'] } });
    expect(response.statusCode).toBe(201);
    expect(forwardedUserId).toBe(subjectId);
    expect(forwardedBody).toMatchObject({ tags: ['travel'] });
    await app.close();
  });

  it('forwards a message using the verified subject', async () => {
    let forwardedUserId = '';
    let forwardedPath = '';
    const token = await signToken();
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 201, body: { id: 'message-1' } }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/messages', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { conversationId: targetId, body: 'Hello there', idempotencyKey } });
    expect(response.statusCode).toBe(201);
    expect(forwardedPath).toBe('/v1/messages');
    expect(forwardedUserId).toBe(subjectId);
    await app.close();
  });

  it('checks relationship policy before forwarding a message request', async () => {
    let forwardedPath = '';
    const token = await signToken();
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), userClient: { request: async () => ({ status: 204, body: undefined }), get: async () => ({ status: 200, body: { allowed: true } }) }, messagingClient: { request: async (path) => { forwardedPath = path; return { status: 201, body: { id: 'request-1' } }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/message-requests', headers: { authorization: `Bearer ${token}` }, payload: { recipientId: targetId, body: 'Hello', idempotencyKey } });
    expect(response.statusCode).toBe(201);
    expect(forwardedPath).toBe('/v1/message-requests');
    await app.close();
  });

  it('forwards existing messaging, content, and feed routes with verified subject', async () => {
    const token = await signToken();
    const msgCalls: Array<{ path: string; userId: string }> = [];
    const contentCalls: Array<{ path: string; userId: string }> = [];
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      messagingClient: {
        request: async (path, userId) => { msgCalls.push({ path, userId }); return { status: 204, body: undefined }; },
        get: async (path, userId) => { msgCalls.push({ path, userId }); return { status: 200, body: { items: [] } }; }
      },
      contentClient: {
        request: async (path, userId) => { contentCalls.push({ path, userId }); return { status: 204, body: undefined }; },
        get: async (path, userId) => { contentCalls.push({ path, userId }); return { status: 200, body: { items: [] } }; }
      }
    });

    await app.inject({ method: 'POST', url: '/v1/messages/receipt', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { messageId: targetId, status: 'DELIVERED', idempotencyKey } });
    await app.inject({ method: 'POST', url: '/v1/messages/edit', headers: { authorization: `Bearer ${token}` }, payload: { messageId: targetId, body: 'Edited message', idempotencyKey } });
    await app.inject({ method: 'POST', url: '/v1/messages/reaction', headers: { authorization: `Bearer ${token}` }, payload: { messageId: targetId, emoji: '👍', idempotencyKey } });
    await app.inject({ method: 'POST', url: '/v1/conversations/mute', headers: { authorization: `Bearer ${token}` }, payload: { conversationId: targetId, muted: true, idempotencyKey } });
    await app.inject({ method: 'GET', url: `/v1/messages/search?conversationId=${targetId}&query=hello&limit=10`, headers: { authorization: `Bearer ${token}` } });
    await app.inject({ method: 'GET', url: '/v1/notifications?limit=10', headers: { authorization: `Bearer ${token}` } });
    await app.inject({ method: 'POST', url: '/v1/messages/pin', headers: { authorization: `Bearer ${token}` }, payload: { messageId: targetId, pinned: true, idempotencyKey } });

    await app.inject({ method: 'POST', url: '/v1/posts/like', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { postId: targetId, idempotencyKey } });
    await app.inject({ method: 'POST', url: '/v1/posts/pin', headers: { authorization: `Bearer ${token}` }, payload: { postId: targetId, idempotencyKey } });
    await app.inject({ method: 'POST', url: '/v1/comments', headers: { authorization: `Bearer ${token}` }, payload: { postId: targetId, body: 'Helpful post', idempotencyKey } });
    await app.inject({ method: 'GET', url: `/v1/posts/${targetId}/comments?parentCommentId=${thirdId}&limit=10`, headers: { authorization: `Bearer ${token}` } });
    await app.inject({ method: 'GET', url: '/v1/feed?limit=10', headers: { authorization: `Bearer ${token}` } });
    await app.inject({ method: 'POST', url: '/v1/media/uploads/complete', headers: { authorization: `Bearer ${token}` }, payload: { mediaId: targetId, idempotencyKey } });

    expect(msgCalls.map((c) => c.path)).toEqual([
      '/v1/messages/receipt',
      '/v1/messages/edit',
      '/v1/messages/reaction',
      '/v1/conversations/mute',
      `/v1/messages/search?query=hello&limit=10&conversationId=${targetId}`,
      '/v1/notifications?limit=10',
      '/v1/messages/pin'
    ]);
    expect(msgCalls.every((c) => c.userId === subjectId)).toBe(true);
    expect(contentCalls.map((c) => c.path)).toEqual([
      '/v1/posts/like',
      '/v1/posts/pin',
      '/v1/comments',
      `/v1/posts/${targetId}/comments?limit=10&parentCommentId=${thirdId}`,
      '/v1/feed?limit=10',
      '/v1/media/uploads/complete'
    ]);
    expect(contentCalls.every((c) => c.userId === subjectId)).toBe(true);
    await app.close();
  });
});

describe('gateway wave 1 endpoints', () => {
  it('routes public OAuth, email verification, and passkey login endpoints without requiring a Bearer token', async () => {
    const publicGets: string[] = [];
    const publicPosts: Array<{ path: string; body: unknown }> = [];
    const app = buildGateway({
      authClient: {
        ...authClient,
        getPublic: async (path) => {
          publicGets.push(path);
          return { status: 302, body: undefined, location: 'https://accounts.google.com/o/oauth2/v2/auth?state=s1' };
        },
        oauthCallback: async (provider, query) => {
          publicGets.push(`/v1/auth/oauth/${provider}/callback?code=${query.code}&state=${query.state}`);
          return { status: 200, body: { accessToken: 'tok-1' }, setCookie: '__Host-genx_refresh=r1; Path=/' };
        },
        postPublic: async (path, _requestId, body) => {
          publicPosts.push({ path, body });
          if (path === '/v1/auth/verify-email') return { status: 204, body: undefined };
          if (path === '/v1/auth/passkeys/login/finish') return { status: 200, body: { accessToken: 'pk-tok' }, setCookie: '__Host-genx_refresh=r2; Path=/' };
          return { status: 200, body: { challenge: 'chal-1' } };
        }
      },
      accessVerifier: new AccessVerifier(secret)
    });

    const start = await app.inject({ method: 'GET', url: '/v1/auth/oauth/google/start' });
    expect(start.statusCode).toBe(302);
    expect(start.headers.location).toContain('accounts.google.com');

    const callback = await app.inject({ method: 'GET', url: '/v1/auth/oauth/google/callback?code=c-1&state=s-1' });
    expect(callback.statusCode).toBe(200);
    expect(callback.headers['set-cookie']).toContain('__Host-genx_refresh=r1');

    const verify = await app.inject({ method: 'POST', url: '/v1/auth/verify-email', payload: { token: 'verify-tok' } });
    expect(verify.statusCode).toBe(204);

    const pkStart = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/login/start', payload: { email: 'person@example.com' } });
    expect(pkStart.statusCode).toBe(200);

    const pkFinish = await app.inject({
      method: 'POST',
      url: '/v1/auth/passkeys/login/finish',
      payload: { credentialId: 'cred-1', challenge: 'chal-1', signature: 'sig-1', clientDataJson: 'cdj', authenticatorData: 'ad' }
    });
    expect(pkFinish.statusCode).toBe(200);
    expect(pkFinish.headers['set-cookie']).toContain('__Host-genx_refresh=r2');

    expect(publicGets).toEqual(['/v1/auth/oauth/google/start', '/v1/auth/oauth/google/callback?code=c-1&state=s-1']);
    expect(publicPosts.map((p) => p.path)).toEqual([
      '/v1/auth/verify-email',
      '/v1/auth/passkeys/login/start',
      '/v1/auth/passkeys/login/finish'
    ]);
    await app.close();
  });

  it('enforces Bearer auth and routes passkey registration endpoints', async () => {
    const token = await signToken();
    const calls: Array<{ path: string; userId: string }> = [];
    const app = buildGateway({
      authClient: {
        ...authClient,
        authenticatedPost: async (path, userId) => {
          calls.push({ path, userId });
          return { status: path.endsWith('/finish') ? 201 : 200, body: { ok: true } };
        }
      },
      accessVerifier: new AccessVerifier(secret)
    });

    const unauthStart = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/register/start' });
    const unauthFinish = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/register/finish', payload: { credentialId: 'cred-1', publicKey: 'pk-1' } });
    expect(unauthStart.statusCode).toBe(401);
    expect(unauthFinish.statusCode).toBe(401);

    const regStart = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/register/start', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' } });
    const regFinish = await app.inject({ method: 'POST', url: '/v1/auth/passkeys/register/finish', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { credentialId: 'cred-1', publicKey: 'pk-1', transports: ['internal'], deviceName: 'Laptop' } });
    expect(regStart.statusCode).toBe(200);
    expect(regFinish.statusCode).toBe(201);
    expect(calls).toEqual([
      { path: '/v1/auth/passkeys/register/start', userId: subjectId },
      { path: '/v1/auth/passkeys/register/finish', userId: subjectId }
    ]);
    await app.close();
  });

  it('enforces auth and routes all new Wave 1 user endpoints', async () => {
    const token = await signToken();
    const calls: Array<{ method: string; path: string; userId: string }> = [];
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      userClient: {
        request: async (path, userId) => {
          calls.push({ method: 'POST', path, userId });
          return { status: path.includes('verification-request') ? 201 : path.includes('requests/respond') ? 200 : 204, body: path.includes('verification-request') || path.includes('requests/respond') ? { ok: true } : undefined };
        },
        get: async (path, userId) => {
          calls.push({ method: 'GET', path, userId });
          return { status: 200, body: { items: [] } };
        }
      }
    });

    const cases: Array<{ method: 'GET' | 'POST'; url: string; expectedPath: string; expectedStatus: number; payload?: Record<string, unknown> }> = [
      { method: 'POST', url: '/v1/relationships/unfollow', expectedPath: '/v1/relationships/unfollow', expectedStatus: 204, payload: { targetUserId: targetId, idempotencyKey } },
      { method: 'POST', url: '/v1/relationships/unblock', expectedPath: '/v1/relationships/unblock', expectedStatus: 204, payload: { targetUserId: targetId, idempotencyKey } },
      { method: 'POST', url: '/v1/relationships/preference/remove', expectedPath: '/v1/relationships/preference/remove', expectedStatus: 204, payload: { targetUserId: targetId, preference: 'MUTE', idempotencyKey } },
      { method: 'GET', url: '/v1/relationships/requests?limit=10', expectedPath: '/v1/relationships/requests?limit=10', expectedStatus: 200 },
      { method: 'POST', url: '/v1/relationships/requests/respond', expectedPath: '/v1/relationships/requests/respond', expectedStatus: 200, payload: { requesterId: targetId, action: 'ACCEPT', idempotencyKey } },
      { method: 'GET', url: '/v1/relationships/preferences?preference=CLOSE_FRIEND&limit=15', expectedPath: '/v1/relationships/preferences?preference=CLOSE_FRIEND&limit=15', expectedStatus: 200 },
      { method: 'POST', url: '/v1/profiles/verification-request', expectedPath: '/v1/profiles/verification-request', expectedStatus: 201, payload: { reason: 'Official verified public creator profile', idempotencyKey } },
      { method: 'POST', url: '/v1/profiles/presence-visibility', expectedPath: '/v1/profiles/presence-visibility', expectedStatus: 204, payload: { visibility: 'FOLLOWERS' } },
      { method: 'GET', url: `/v1/profiles/presence-visibility/${targetId}`, expectedPath: `/v1/profiles/presence-visibility/${targetId}`, expectedStatus: 200 }
    ];

    for (const c of cases) {
      const unauth = await app.inject({ method: c.method, url: c.url, ...(c.payload ? { payload: c.payload } : {}) });
      expect(unauth.statusCode).toBe(401);
      const authed = await app.inject({ method: c.method, url: c.url, headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, ...(c.payload ? { payload: c.payload } : {}) });
      expect(authed.statusCode).toBe(c.expectedStatus);
    }

    expect(calls.map((c) => c.path)).toEqual(cases.map((c) => c.expectedPath));
    expect(calls.every((c) => c.userId === subjectId)).toBe(true);
    await app.close();
  });

  it('enforces auth and routes all new Wave 1 content endpoints', async () => {
    const token = await signToken();
    const calls: Array<{ method: string; path: string; userId: string }> = [];
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      contentClient: {
        request: async (path, userId) => {
          calls.push({ method: 'POST', path, userId });
          return { status: path === '/v1/collections' ? 201 : 204, body: path === '/v1/collections' ? { id: targetId } : undefined };
        },
        get: async (path, userId) => {
          calls.push({ method: 'GET', path, userId });
          return { status: 200, body: { items: [] } };
        }
      }
    });

    const cases: Array<{ method: 'GET' | 'POST'; url: string; expectedPath: string; expectedStatus: number; payload?: Record<string, unknown> }> = [
      { method: 'GET', url: `/v1/posts/${targetId}`, expectedPath: `/v1/posts/${targetId}`, expectedStatus: 200 },
      { method: 'GET', url: '/v1/posts/me?limit=5', expectedPath: '/v1/posts/me?limit=5', expectedStatus: 200 },
      { method: 'POST', url: '/v1/posts/unarchive', expectedPath: '/v1/posts/unarchive', expectedStatus: 204, payload: { postId: targetId, idempotencyKey } },
      { method: 'POST', url: '/v1/posts/unpin', expectedPath: '/v1/posts/unpin', expectedStatus: 204, payload: { postId: targetId, idempotencyKey } },
      { method: 'POST', url: '/v1/collections', expectedPath: '/v1/collections', expectedStatus: 201, payload: { name: 'Saved Trips', isPrivate: true, idempotencyKey } },
      { method: 'GET', url: '/v1/collections?limit=10', expectedPath: '/v1/collections?limit=10', expectedStatus: 200 },
      { method: 'POST', url: '/v1/collections/items', expectedPath: '/v1/collections/items', expectedStatus: 204, payload: { collectionId: targetId, postId: thirdId, idempotencyKey } },
      { method: 'POST', url: '/v1/collections/items/remove', expectedPath: '/v1/collections/items/remove', expectedStatus: 204, payload: { collectionId: targetId, postId: thirdId, idempotencyKey } },
      { method: 'GET', url: `/v1/collections/${targetId}/items?limit=5`, expectedPath: `/v1/collections/${targetId}/items?limit=5`, expectedStatus: 200 }
    ];

    for (const c of cases) {
      const unauth = await app.inject({ method: c.method, url: c.url, ...(c.payload ? { payload: c.payload } : {}) });
      expect(unauth.statusCode).toBe(401);
      const authed = await app.inject({ method: c.method, url: c.url, headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, ...(c.payload ? { payload: c.payload } : {}) });
      expect(authed.statusCode).toBe(c.expectedStatus);
    }

    expect(calls.map((c) => c.path)).toEqual(cases.map((c) => c.expectedPath));
    expect(calls.every((c) => c.userId === subjectId)).toBe(true);
    await app.close();
  });

  it('enforces auth and routes all new Wave 1 messaging and presence endpoints', async () => {
    const token = await signToken();
    const calls: Array<{ method: string; path: string; userId: string }> = [];
    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      messagingClient: {
        request: async (path, userId) => {
          calls.push({ method: 'POST', path, userId });
          if (path === '/v1/messages/forward') return { status: 201, body: { id: 'msg-2' } };
          if (path === '/v1/messages/star') return { status: 204, body: undefined };
          return { status: 200, body: { ok: true } };
        },
        get: async (path, userId) => {
          calls.push({ method: 'GET', path, userId });
          return { status: 200, body: { items: [] } };
        }
      }
    });

    const cases: Array<{ method: 'GET' | 'POST'; url: string; expectedPath: string; expectedStatus: number; payload?: Record<string, unknown> }> = [
      { method: 'GET', url: '/v1/conversations?limit=10&includeArchived=true', expectedPath: '/v1/conversations?limit=10&includeArchived=true', expectedStatus: 200 },
      { method: 'GET', url: `/v1/conversations/${targetId}/messages?limit=25`, expectedPath: `/v1/conversations/${targetId}/messages?limit=25`, expectedStatus: 200 },
      { method: 'POST', url: '/v1/messages/forward', expectedPath: '/v1/messages/forward', expectedStatus: 201, payload: { messageId: targetId, targetConversationId: thirdId, idempotencyKey } },
      { method: 'POST', url: '/v1/messages/star', expectedPath: '/v1/messages/star', expectedStatus: 204, payload: { messageId: targetId, starred: true, idempotencyKey } },
      { method: 'GET', url: '/v1/messages/starred?limit=15', expectedPath: '/v1/messages/starred?limit=15', expectedStatus: 200 },
      { method: 'POST', url: '/v1/messages/link-preview', expectedPath: '/v1/messages/link-preview', expectedStatus: 200, payload: { url: 'https://example.com/article' } },
      { method: 'POST', url: '/v1/presence', expectedPath: '/v1/presence', expectedStatus: 200, payload: { status: 'ONLINE' } },
      { method: 'POST', url: '/v1/presence/query', expectedPath: '/v1/presence/query', expectedStatus: 200, payload: { userIds: [targetId] } }
    ];

    for (const c of cases) {
      const unauth = await app.inject({ method: c.method, url: c.url, ...(c.payload ? { payload: c.payload } : {}) });
      expect(unauth.statusCode).toBe(401);
      const authed = await app.inject({ method: c.method, url: c.url, headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, ...(c.payload ? { payload: c.payload } : {}) });
      expect(authed.statusCode).toBe(c.expectedStatus);
    }

    expect(calls.map((c) => c.path)).toEqual(cases.map((c) => c.expectedPath));
    expect(calls.every((c) => c.userId === subjectId)).toBe(true);
    await app.close();
  });
});
