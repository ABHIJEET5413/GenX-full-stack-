import { describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { buildGateway } from './app.js';
import { AccessVerifier } from './access-verifier.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const authClient = { register: async (input: { email: string }, id: string) => ({ status: 201, body: { id: 'u1', email: input.email, requestId: id } }), login: async () => ({ status: 200, body: {} }), refresh: async () => ({ status: 200, body: {} }) };

describe('gateway auth composition', () => {
  it('forwards a validated registration with its request id', async () => {
    let requestId = '';
    const app = buildGateway({ authClient: { ...authClient, register: async (input, id) => { requestId = id; return { status: 201, body: { id: 'u1', email: input.email } }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/auth/register', payload: { email: 'person@example.com', password: 'correct-horse-battery', username: 'person', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(201);
    expect(requestId).not.toBe('');
    await app.close();
  });
  it('forwards the verified subject, never a caller-supplied user header', async () => {
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), userClient: { request: async (_path, userId) => { forwardedUserId = userId; return { status: 204, body: undefined }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/relationships/preference', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { targetUserId: '123e4567-e89b-12d3-a456-426614174001', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', preference: 'MUTE' } });
    expect(response.statusCode).toBe(204);
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards the verified subject to content publishing', async () => {
    let forwardedUserId = '';
    let forwardedBody: unknown;
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async (_path, userId, _requestId, body) => { forwardedUserId = userId; forwardedBody = body; return { status: 201, body: { id: 'post-1' } }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/posts', headers: { authorization: `Bearer ${token}` }, payload: { idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c', mediaIds: ['123e4567-e89b-12d3-a456-426614174001'], mediaAltText: [{ mediaId: '123e4567-e89b-12d3-a456-426614174001', altText: 'A mountain trail' }], tags: ['Travel'] } });
    expect(response.statusCode).toBe(201);
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    expect(forwardedBody).toMatchObject({ tags: ['travel'] });
    await app.close();
  });
  it('forwards a message using the verified subject', async () => {
    let forwardedUserId = '';
    let forwardedPath = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 201, body: { id: 'message-1' } }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/messages', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { conversationId: '123e4567-e89b-12d3-a456-426614174001', body: 'Hello there', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(201);
    expect(forwardedPath).toBe('/v1/messages');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards a delivery receipt using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 200, body: {} }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/messages/receipt', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { messageId: '123e4567-e89b-12d3-a456-426614174001', status: 'DELIVERED', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(200);
    expect(forwardedPath).toBe('/v1/messages/receipt');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards a message edit using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 200, body: {} }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/messages/edit', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { messageId: '123e4567-e89b-12d3-a456-426614174001', body: 'Edited message', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(200);
    expect(forwardedPath).toBe('/v1/messages/edit');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards a message reaction using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 204, body: undefined }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/messages/reaction', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { messageId: '123e4567-e89b-12d3-a456-426614174001', emoji: '👍', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(204);
    expect(forwardedPath).toBe('/v1/messages/reaction');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards conversation mute preferences using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 204, body: undefined }; } } });
    const response = await app.inject({ method: 'POST', url: '/v1/conversations/mute', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { conversationId: '123e4567-e89b-12d3-a456-426614174001', muted: true, idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(204);
    expect(forwardedPath).toBe('/v1/conversations/mute');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards member-scoped message searches using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async () => ({ status: 204, body: undefined }), get: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 200, body: { items: [] } }; } } });
    const response = await app.inject({ method: 'GET', url: '/v1/messages/search?conversationId=123e4567-e89b-12d3-a456-426614174001&query=hello&limit=10', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' } });
    expect(response.statusCode).toBe(200);
    expect(forwardedPath).toBe('/v1/messages/search?query=hello&limit=10&conversationId=123e4567-e89b-12d3-a456-426614174001');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards notification inbox reads using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), messagingClient: { request: async () => ({ status: 204, body: undefined }), get: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 200, body: { items: [] } }; } } });
    const response = await app.inject({ method: 'GET', url: '/v1/notifications?limit=10', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' } });
    expect(response.statusCode).toBe(200);
    expect(forwardedPath).toBe('/v1/notifications?limit=10');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards a like action and ignores a forged user header', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 204, body: undefined }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/posts/like', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { postId: '123e4567-e89b-12d3-a456-426614174001', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(204);
    expect(forwardedPath).toBe('/v1/posts/like');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards a pin action using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 204, body: undefined }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/posts/pin', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { postId: '123e4567-e89b-12d3-a456-426614174001', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(204);
    expect(forwardedPath).toBe('/v1/posts/pin');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards comment creation using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 201, body: { id: 'comment-1' } }; }, get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/comments', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' }, payload: { postId: '123e4567-e89b-12d3-a456-426614174001', body: 'Helpful post', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(201);
    expect(forwardedPath).toBe('/v1/comments');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards a parent-scoped comment query', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async () => ({ status: 201, body: {} }), get: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 200, body: { items: [] } }; } } });
    const response = await app.inject({ method: 'GET', url: '/v1/posts/123e4567-e89b-12d3-a456-426614174001/comments?parentCommentId=123e4567-e89b-12d3-a456-426614174002&limit=10', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' } });
    expect(response.statusCode).toBe(200);
    expect(forwardedPath).toBe('/v1/posts/123e4567-e89b-12d3-a456-426614174001/comments?limit=10&parentCommentId=123e4567-e89b-12d3-a456-426614174002');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('forwards the home-feed query using the verified subject', async () => {
    let forwardedPath = '';
    let forwardedUserId = '';
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async () => ({ status: 201, body: {} }), get: async (path, userId) => { forwardedPath = path; forwardedUserId = userId; return { status: 200, body: { items: [] } }; } } });
    const response = await app.inject({ method: 'GET', url: '/v1/feed?limit=10', headers: { authorization: `Bearer ${token}`, 'x-genx-user-id': 'forged-user' } });
    expect(response.statusCode).toBe(200);
    expect(forwardedPath).toBe('/v1/feed?limit=10');
    expect(forwardedUserId).toBe('123e4567-e89b-12d3-a456-426614174000');
    await app.close();
  });
  it('protects upload completion with the same verified subject', async () => {
    const token = await new SignJWT({ sid: 'session-1' }).setProtectedHeader({ alg: 'HS256' }).setSubject('123e4567-e89b-12d3-a456-426614174000').setExpirationTime('15m').sign(new TextEncoder().encode(secret));
    const app = buildGateway({ authClient, accessVerifier: new AccessVerifier(secret), contentClient: { request: async () => ({ status: 204, body: undefined }), get: async () => ({ status: 200, body: { items: [] } }) } });
    const response = await app.inject({ method: 'POST', url: '/v1/media/uploads/complete', headers: { authorization: `Bearer ${token}` }, payload: { mediaId: '123e4567-e89b-12d3-a456-426614174001', idempotencyKey: 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c' } });
    expect(response.statusCode).toBe(204);
    await app.close();
  });
});
