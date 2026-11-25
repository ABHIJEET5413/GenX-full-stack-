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

describe('gateway Phase 07 calls, live, and watch party routes', () => {
  it('routes authenticated call, live, and watch party operations', async () => {
    const token = await signToken();
    const calls: string[] = [];
    const client = {
      request: async (path: string) => { calls.push(`POST ${path}`); return { status: 201, body: { id: targetId } }; },
      get: async (path: string) => { calls.push(`GET ${path}`); return { status: 200, body: { items: [] } }; },
    };

    const app = buildGateway({
      authClient,
      accessVerifier: new AccessVerifier(secret),
      callClient: client,
      liveClient: client,
      watchClient: client,
    });

    expect((await app.inject('/v1/calls/ice-config')).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/v1/calls/ice-config', headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'POST', url: '/v1/calls', headers: { authorization: `Bearer ${token}` }, payload: { participantIds: [targetId], mode: 'VIDEO', idempotencyKey } })).statusCode).toBe(201);
    expect((await app.inject({ method: 'POST', url: `/v1/calls/${targetId}/livekit-token`, headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(201);

    expect((await app.inject({ method: 'POST', url: '/v1/live/streams', headers: { authorization: `Bearer ${token}` }, payload: { title: 'Live Set', idempotencyKey } })).statusCode).toBe(201);
    expect((await app.inject({ method: 'POST', url: `/v1/live/streams/${targetId}/join`, headers: { authorization: `Bearer ${token}` } })).statusCode).toBe(201);

    expect((await app.inject({ method: 'POST', url: '/v1/watch/parties', headers: { authorization: `Bearer ${token}` }, payload: { title: 'Movie Night', sourceType: 'YOUTUBE', sourceUrl: 'https://www.youtube.com/watch?v=jfKfPfyJRdk', idempotencyKey } })).statusCode).toBe(201);
    expect((await app.inject({ method: 'POST', url: `/v1/watch/parties/${targetId}/sync`, headers: { authorization: `Bearer ${token}` }, payload: { status: 'PLAYING', positionMs: 1000, playbackRate: 1, expectedVersion: 1, idempotencyKey } })).statusCode).toBe(201);

    expect(calls).toEqual([
      'GET /v1/calls/ice-config',
      'POST /v1/calls',
      `POST /v1/calls/${targetId}/livekit-token`,
      'POST /v1/live/streams',
      `POST /v1/live/streams/${targetId}/join`,
      'POST /v1/watch/parties',
      `POST /v1/watch/parties/${targetId}/sync`,
    ]);
    await app.close();
  });
});
