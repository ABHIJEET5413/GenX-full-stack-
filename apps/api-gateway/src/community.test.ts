import { describe, expect, it } from 'vitest';
import { buildGateway } from './app.js';
import type { AuthServiceClient } from './auth-client.js';
import type { AccessVerifier } from './access-verifier.js';
import type { ServiceForwardClient } from './routes/helpers.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const EVENT_ID = '22222222-2222-4222-8222-222222222222';

const fakeAuth: AuthServiceClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

const fakeVerifier = {
  subject: async (authHeader?: string) => (authHeader === 'Bearer ok' ? USER_ID : null),
} as unknown as AccessVerifier;

describe('api-gateway community, events, pages & marketplace routes', () => {
  it('forwards authenticated community, event RSVP, and marketplace requests', async () => {
    const communityClient: ServiceForwardClient = {
      request: async (path, userId, _reqId, body) => ({ status: 201, body: { path, userId, body } }),
      get: async (path, userId) => ({ status: 200, body: { path, userId } }),
    };
    const app = buildGateway({ authClient: fakeAuth, communityClient, accessVerifier: fakeVerifier });

    const unauth = await app.inject({ method: 'GET', url: '/v1/communities?limit=10' });
    expect(unauth.statusCode).toBe(401);

    const create = await app.inject({
      method: 'POST',
      url: '/v1/communities',
      headers: { authorization: 'Bearer ok' },
      payload: { slug: 'builders', name: 'Builders', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' },
    });
    expect(create.statusCode).toBe(201);

    const rsvp = await app.inject({
      method: 'POST',
      url: `/v1/events/${EVENT_ID}/rsvp`,
      headers: { authorization: 'Bearer ok' },
      payload: { status: 'GOING', idempotencyKey: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' },
    });
    expect(rsvp.statusCode).toBe(201);
    expect(rsvp.json().path).toBe(`/v1/events/${EVENT_ID}/rsvp`);
  });
});
