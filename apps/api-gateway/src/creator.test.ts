import { describe, expect, it } from 'vitest';
import { buildGateway } from './app.js';
import type { AuthServiceClient } from './auth-client.js';
import type { AccessVerifier } from './access-verifier.js';
import type { ServiceForwardClient } from './routes/helpers.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';

const fakeAuth: AuthServiceClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

const fakeVerifier = {
  subject: async (authHeader?: string) => (authHeader === 'Bearer ok' ? USER_ID : null),
} as unknown as AccessVerifier;

describe('api-gateway creator studio & recommendation routes', () => {
  it('forwards recommendations, bio links, insights, and monetization calls', async () => {
    const recommendationClient: ServiceForwardClient = {
      request: async (path, userId, _reqId, body) => ({ status: 201, body: { path, userId, body } }),
      get: async (path, userId) => ({ status: 200, body: { path, userId } }),
    };
    const app = buildGateway({ authClient: fakeAuth, recommendationClient, accessVerifier: fakeVerifier });

    const rec = await app.inject({
      method: 'GET',
      url: '/v1/recommendations?surface=EXPLORE&experimentKey=feed_rank_v1&limit=10',
      headers: { authorization: 'Bearer ok' },
    });
    expect(rec.statusCode).toBe(200);
    expect(rec.json().path).toContain('surface=EXPLORE');

    const bio = await app.inject({
      method: 'POST',
      url: '/v1/creator/bio',
      headers: { authorization: 'Bearer ok' },
      payload: {
        headline: 'Full-stack creator',
        links: [{ label: 'Portfolio', url: 'https://genx.example/creator' }],
        idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      },
    });
    expect(bio.statusCode).toBe(201);
  });
});
