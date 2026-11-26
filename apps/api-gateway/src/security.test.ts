import { describe, expect, it } from 'vitest';
import { buildGateway } from './app.js';
import type { AuthServiceClient } from './auth-client.js';

const fakeAuth: AuthServiceClient = {
  register: async () => ({ status: 201, body: {} }),
  login: async () => ({ status: 200, body: {} }),
  refresh: async () => ({ status: 200, body: {} }),
};

describe('api-gateway security headers, W3C traceparent, and metrics', () => {
  it('sets CSP/security headers, propagates traceparent, and exposes /metrics', async () => {
    const app = buildGateway({ authClient: fakeAuth });
    const live = await app.inject({ method: 'GET', url: '/health/live' });
    expect(live.statusCode).toBe(200);
    expect(live.headers['x-frame-options']).toBe('DENY');
    expect(live.headers['x-content-type-options']).toBe('nosniff');
    expect(live.headers['content-security-policy']).toContain("default-src 'self'");
    expect(String(live.headers.traceparent)).toMatch(/^00-[0-9a-f]{32}-[0-9a-f]{16}-01$/);

    const metrics = await app.inject({ method: 'GET', url: '/metrics' });
    expect(metrics.statusCode).toBe(200);
    expect(metrics.body).toContain('genx_gateway_up 1');

    const cors = await app.inject({
      method: 'OPTIONS',
      url: '/v1/auth/login',
      headers: { origin: 'https://gen-x-full-stack.vercel.app' },
    });
    expect(cors.statusCode).toBe(204);
    expect(cors.headers['access-control-allow-origin']).toBe('https://gen-x-full-stack.vercel.app');
  });
});
