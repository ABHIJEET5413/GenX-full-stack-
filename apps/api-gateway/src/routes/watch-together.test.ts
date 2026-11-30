import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { SignJWT } from 'jose';
import { buildGateway } from '../app.js';
import { AccessVerifier } from '../access-verifier.js';
import type { ServiceForwardClient } from './helpers.js';

const SECRET = `${randomUUID()}-${randomUUID()}`;
const HOST = '11111111-1111-4111-8111-111111111111';
const FRIEND = '22222222-2222-4222-8222-222222222222';
const BLOCKED = '33333333-3333-4333-8333-333333333333';
const PRIVATE_USER = '44444444-4444-4444-8444-444444444444';
const PARTY_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const INVITE_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

const signToken = (sub: string, accountType: 'NORMAL' | 'ANONYMOUS' = 'NORMAL') =>
  new SignJWT({
    sid: 'session-watch',
    acct: accountType,
    ...(accountType === 'ANONYMOUS' ? { eat: new Date(Date.now() + 3_600_000).toISOString() } : {}),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(sub)
    .setExpirationTime('15m')
    .sign(new TextEncoder().encode(SECRET));

const authClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

describe('api-gateway Watch Together orchestration & security', () => {
  it('blocks anonymous/guest accounts with 403 on all /v1/watch/* routes', async () => {
    const watchClient: ServiceForwardClient = {
      request: async () => ({ status: 200, body: {} }),
      get: async () => ({ status: 200, body: {} }),
    };
    const app = buildGateway({ authClient, watchClient, accessVerifier: new AccessVerifier(SECRET) });
    const guestToken = await signToken(HOST, 'ANONYMOUS');

    const listRes = await app.inject({ method: 'GET', url: '/v1/watch/parties', headers: { authorization: `Bearer ${guestToken}` } });
    expect(listRes.statusCode).toBe(403);
    expect(listRes.json().code).toBe('NORMAL_ACCOUNT_REQUIRED');

    const createRes = await app.inject({
      method: 'POST',
      url: '/v1/watch/parties',
      headers: { authorization: `Bearer ${guestToken}` },
      payload: {
        title: 'Guest Room',
        sourceUrl: 'https://youtu.be/dQw4w9WgXcQ',
        idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000001',
      },
    });
    expect(createRes.statusCode).toBe(403);
    await app.close();
  });

  it('filters blocked & NOBODY-policy recipients, delivers DM+notification, updates card state, and broadcasts sync/chat', async () => {
    const messagingCalls: Array<{ path: string; body: unknown }> = [];
    const token = await signToken(HOST, 'NORMAL');

    const watchClient: ServiceForwardClient = {
      request: async (path) => {
        if (path.endsWith('/invites')) {
          return {
            status: 201,
            body: {
              party: { id: PARTY_ID, title: 'Movie Night', videoTitle: 'Demo', videoId: 'dQw4w9WgXcQ' },
              invites: [{ id: INVITE_ID, recipientId: FRIEND, expiresAt: new Date(Date.now() + 7_200_000).toISOString() }],
            },
          };
        }
        if (path.includes('/respond')) {
          return {
            status: 200,
            body: {
              invite: { id: INVITE_ID, partyId: PARTY_ID, recipientId: FRIEND, inviterId: HOST, status: 'ACCEPTED', dmConversationId: PARTY_ID, dmMessageId: INVITE_ID },
              party: { id: PARTY_ID, title: 'Movie Night', version: 1 },
            },
          };
        }
        return { status: 200, body: { id: PARTY_ID, version: 2 } };
      },
      get: async () => ({ status: 200, body: { id: PARTY_ID } }),
    };

    const userClient = {
      request: async () => ({ status: 200, body: {} }),
      get: async (path: string) => {
        if (path.includes(BLOCKED)) return { status: 200, body: { allowed: false } };
        if (path.includes('/can-interact/')) return { status: 200, body: { allowed: true } };
        return { status: 200, body: { username: 'host_u', displayName: 'Host User', avatarUrl: null } };
      },
    };

    const trustClient: ServiceForwardClient = {
      request: async () => ({ status: 200, body: {} }),
      get: async (path) => ({
        status: 200,
        body: { watchInvitePolicy: path.includes(PRIVATE_USER) ? 'NOBODY' : 'EVERYONE' },
      }),
    };

    const messagingClient = {
      request: async (path: string, _uid: string, _rid: string, body: unknown) => {
        messagingCalls.push({ path, body });
        if (path === '/internal/watch/invites/deliver') {
          return {
            status: 200,
            body: {
              results: [{ inviteId: INVITE_ID, recipientId: FRIEND, delivered: true, dmConversationId: PARTY_ID, dmMessageId: INVITE_ID, notificationId: INVITE_ID }],
            },
          };
        }
        return { status: 200, body: { ok: true } };
      },
    };

    const app = buildGateway({
      authClient,
      watchClient,
      userClient,
      trustClient,
      messagingClient,
      accessVerifier: new AccessVerifier(SECRET),
    });

    const invRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/parties/${PARTY_ID}/invites`,
      headers: { authorization: `Bearer ${token}` },
      payload: {
        recipientIds: [FRIEND, BLOCKED, PRIVATE_USER],
        idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000002',
      },
    });
    expect(invRes.statusCode).toBe(201);
    const invJson = invRes.json();
    expect(invJson.skipped).toEqual([
      { recipientId: BLOCKED, reason: 'BLOCKED' },
      { recipientId: PRIVATE_USER, reason: 'INVITE_POLICY_NOBODY' },
    ]);
    expect(messagingCalls.some((c) => c.path === '/internal/watch/invites/deliver')).toBe(true);

    const respRes = await app.inject({
      method: 'POST',
      url: `/v1/watch/invites/${INVITE_ID}/respond`,
      headers: { authorization: `Bearer ${token}` },
      payload: { action: 'ACCEPT', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000003' },
    });
    expect(respRes.statusCode).toBe(200);
    expect(messagingCalls.some((c) => c.path === '/internal/watch/invites/status')).toBe(true);
    expect(messagingCalls.some((c) => c.path === '/internal/watch/broadcast')).toBe(true);

    await app.close();
  });
});
