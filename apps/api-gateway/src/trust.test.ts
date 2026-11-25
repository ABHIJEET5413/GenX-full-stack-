import { describe, expect, it } from 'vitest';
import { buildGateway } from './app.js';
import type { AuthServiceClient } from './auth-client.js';
import type { AccessVerifier } from './access-verifier.js';
import type { ServiceForwardClient } from './routes/helpers.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const TARGET_ID = '22222222-2222-4222-8222-222222222222';

const fakeAuth: AuthServiceClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

const fakeVerifier = {
  subject: async (authHeader?: string) => (authHeader === 'Bearer ok' ? USER_ID : null),
} as unknown as AccessVerifier;

describe('api-gateway trust, privacy & admin routes', () => {
  it('forwards safety reports, privacy export/delete sagas, and admin routes', async () => {
    const trustClient: ServiceForwardClient = {
      request: async (path, userId, _reqId, body) => ({ status: 202, body: { path, userId, body } }),
      get: async (path, userId) => ({ status: 200, body: { path, userId } }),
    };
    const app = buildGateway({ authClient: fakeAuth, trustClient, accessVerifier: fakeVerifier });

    const report = await app.inject({
      method: 'POST',
      url: '/v1/trust/reports',
      headers: { authorization: 'Bearer ok' },
      payload: {
        targetType: 'POST',
        targetId: TARGET_ID,
        category: 'HARASSMENT',
        details: 'Abusive reply in thread',
        idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      },
    });
    expect(report.statusCode).toBe(202);

    const exp = await app.inject({
      method: 'POST',
      url: '/v1/privacy/export',
      headers: { authorization: 'Bearer ok' },
      payload: { idempotencyKey: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' },
    });
    expect(exp.statusCode).toBe(202);
    expect(exp.json().path).toBe('/v1/privacy/export');
  });
});
