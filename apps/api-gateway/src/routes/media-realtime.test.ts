import { SignJWT } from 'jose';
import { describe, expect, it } from 'vitest';
import { AccessVerifier } from '../access-verifier.js';
import { buildGateway } from '../app.js';

const secret = 'a-long-development-secret-that-is-not-for-production';
const userId = '123e4567-e89b-12d3-a456-426614174000';
const peerId = '123e4567-e89b-12d3-a456-426614174001';
const callId = '223e4567-e89b-12d3-a456-426614174010';
const idemKey = 'c5edc4a9-d2bd-4d60-8ac5-ddf7866b130c';

const signToken = (acct: 'NORMAL' | 'ANONYMOUS' = 'NORMAL') =>
  new SignJWT({
    sid: 'sid-1',
    acct,
    ...(acct === 'ANONYMOUS' ? { eat: new Date(Date.now() + 3_600_000).toISOString() } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(secret));

describe('gateway call routes & realtime sync', () => {
  it('syncs call start, respond, heartbeat, and cookie-auth sendBeacon end to messaging-service', async () => {
    const token = await signToken('NORMAL');
    const callCalls: Array<{ path: string; body: unknown }> = [];
    const messagingSyncs: Array<{ path: string; body: unknown }> = [];

    const app = buildGateway({
      authClient: {
        register: async () => ({ status: 201, body: {} }),
        login: async () => ({ status: 200, body: {} }),
        refresh: async () => ({ status: 200, body: {} }),
      },
      accessVerifier: new AccessVerifier(secret),
      userClient: {
        request: async () => ({ status: 200, body: {} }),
        get: async () => ({ status: 200, body: { allowed: true } }),
      },
      callClient: {
        request: async (path, _uid, _rid, body) => {
          callCalls.push({ path, body });
          return { status: 200, body: { id: callId, status: 'ENDED', endReason: 'DISCONNECTED' } };
        },
        get: async () => ({ status: 200, body: { iceServers: [] } }),
      },
      messagingClient: {
        request: async (path, _uid, _rid, body) => {
          messagingSyncs.push({ path, body });
          return { status: 200, body: { ok: true } };
        },
      },
    });

    const startRes = await app.inject({
      method: 'POST',
      url: '/v1/calls',
      headers: { authorization: `Bearer ${token}` },
      payload: { participantIds: [peerId], mode: 'VIDEO', idempotencyKey: idemKey },
    });
    expect(startRes.statusCode).toBe(200);
    expect(messagingSyncs[0]).toEqual({ path: '/internal/calls/sync', body: { callId, actorId: userId } });

    const respondRes = await app.inject({
      method: 'POST',
      url: `/v1/calls/${callId}/respond`,
      headers: { authorization: `Bearer ${token}` },
      payload: { action: 'END', idempotencyKey: idemKey },
    });
    expect(respondRes.statusCode).toBe(200);
    expect(messagingSyncs).toHaveLength(2);

    const hbRes = await app.inject({
      method: 'POST',
      url: `/v1/calls/${callId}/heartbeat`,
      headers: { authorization: `Bearer ${token}` },
    });
    expect(hbRes.statusCode).toBe(200);
    expect(callCalls.some((c) => c.path === `/v1/calls/${callId}/heartbeat`)).toBe(true);

    // sendBeacon uses HttpOnly session cookie with text/plain or JSON body
    const beaconRes = await app.inject({
      method: 'POST',
      url: `/v1/calls/${callId}/beacon-end`,
      headers: { cookie: `genx_session=${encodeURIComponent(token)}`, 'content-type': 'text/plain;charset=UTF-8' },
      payload: JSON.stringify({ reason: 'DISCONNECTED' }),
    });
    expect(beaconRes.statusCode).toBe(200);
    expect(callCalls.at(-1)).toEqual({
      path: `/v1/calls/${callId}/beacon-end`,
      body: { reason: 'DISCONNECTED' },
    });
    expect(messagingSyncs).toHaveLength(3);

    await app.close();
  });

  it('rejects blocked or guest callers before reaching call-service', async () => {
    const anonToken = await signToken('ANONYMOUS');
    const normalToken = await signToken('NORMAL');
    const app = buildGateway({
      authClient: {
        register: async () => ({ status: 201, body: {} }),
        login: async () => ({ status: 200, body: {} }),
        refresh: async () => ({ status: 200, body: {} }),
      },
      accessVerifier: new AccessVerifier(secret),
      userClient: {
        request: async () => ({ status: 200, body: {} }),
        get: async () => ({ status: 200, body: { allowed: false } }),
      },
      callClient: {
        request: async () => ({ status: 201, body: {} }),
        get: async () => ({ status: 200, body: {} }),
      },
    });

    const anonRes = await app.inject({
      method: 'POST',
      url: `/v1/calls/${callId}/beacon-end`,
      headers: { cookie: `genx_session=${encodeURIComponent(anonToken)}` },
      payload: {},
    });
    expect(anonRes.statusCode).toBe(403);

    const blockedRes = await app.inject({
      method: 'POST',
      url: '/v1/calls',
      headers: { authorization: `Bearer ${normalToken}` },
      payload: { participantIds: [peerId], mode: 'AUDIO', idempotencyKey: idemKey },
    });
    expect(blockedRes.statusCode).toBe(403);

    await app.close();
  });
});
