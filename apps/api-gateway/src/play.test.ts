import { describe, expect, it } from 'vitest';
import { buildGateway } from './app.js';
import type { AuthServiceClient } from './auth-client.js';
import type { AccessVerifier } from './access-verifier.js';
import type { ServiceForwardClient } from './routes/helpers.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const MATCH_ID = '22222222-2222-4222-8222-222222222222';
const SESSION_ID = '33333333-3333-4333-8333-333333333333';

const fakeAuth: AuthServiceClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

const fakeVerifier = {
  subject: async (authHeader?: string) => (authHeader === 'Bearer ok' ? USER_ID : null),
} as unknown as AccessVerifier;

describe('api-gateway play & matchmaking routes', () => {
  it('forwards game match & leaderboard requests with verified userId', async () => {
    const gameClient: ServiceForwardClient = {
      request: async (path, userId, _reqId, body) => ({ status: 201, body: { path, userId, body } }),
      get: async (path, userId) => ({ status: 200, body: { path, userId } }),
    };
    const app = buildGateway({ authClient: fakeAuth, gameClient, accessVerifier: fakeVerifier });

    const unauth = await app.inject({ method: 'GET', url: '/v1/games/matches?limit=10' });
    expect(unauth.statusCode).toBe(401);

    const create = await app.inject({
      method: 'POST',
      url: '/v1/games/matches',
      headers: { authorization: 'Bearer ok' },
      payload: { kind: 'CHESS', mode: 'RANKED', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' },
    });
    expect(create.statusCode).toBe(201);
    expect(create.json().userId).toBe(USER_ID);

    const lb = await app.inject({
      method: 'GET',
      url: '/v1/games/leaderboards?kind=CHESS&limit=10',
      headers: { authorization: 'Bearer ok' },
    });
    expect(lb.statusCode).toBe(200);
    expect(lb.json().path).toContain('kind=CHESS');

    const move = await app.inject({
      method: 'POST',
      url: `/v1/games/matches/${MATCH_ID}/moves`,
      headers: { authorization: 'Bearer ok' },
      payload: { action: { from: 'e2', to: 'e4' }, idempotencyKey: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' },
    });
    expect(move.statusCode).toBe(201);
  });

  it('forwards matchmaking queue and reveal requests', async () => {
    const matchmakingClient: ServiceForwardClient = {
      request: async (path, userId, _reqId, body) => ({ status: 200, body: { path, userId, body } }),
      get: async (path, userId) => ({ status: 200, body: { path, userId } }),
    };
    const app = buildGateway({ authClient: fakeAuth, matchmakingClient, accessVerifier: fakeVerifier });

    const queue = await app.inject({
      method: 'POST',
      url: '/v1/matchmaking/queue',
      headers: { authorization: 'Bearer ok' },
      payload: {
        interests: ['music', 'code'],
        age: 24,
        minAge: 21,
        maxAge: 28,
        blockedUserIds: [],
        idempotencyKey: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
      },
    });
    expect(queue.statusCode).toBe(200);

    const reveal = await app.inject({
      method: 'POST',
      url: `/v1/matchmaking/sessions/${SESSION_ID}/reveal`,
      headers: { authorization: 'Bearer ok' },
      payload: { idempotencyKey: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd' },
    });
    expect(reveal.statusCode).toBe(200);
    expect(reveal.json().path).toBe(`/v1/matchmaking/sessions/${SESSION_ID}/reveal`);
  });
});
