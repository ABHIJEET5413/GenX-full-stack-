import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { UnavailableAuthRepository } from './repository.js';
import { SessionService } from './session-service.js';
import { TokenService } from './tokens.js';

describe('auth probes', () => {
  it('reports liveness without persistence', async () => {
    const app = buildApp({ repository: new UnavailableAuthRepository() });
    const response = await app.inject('/health/live');
    expect(response.statusCode).toBe(200);
    await app.close();
  });
});
