import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { UnavailableSearchRepository, type SearchDoc, type SearchRepository } from './repository.js';

describe('search-service HTTP & health boundaries', () => {
  it('exposes live, ready, and search_index_lag_ms metrics endpoints', async () => {
    const app = buildApp({ repository: new UnavailableSearchRepository() });
    expect((await app.inject('/health/live')).statusCode).toBe(200);
    expect((await app.inject('/health/ready')).statusCode).toBe(503);
    const metrics = await app.inject('/metrics');
    expect(metrics.statusCode).toBe(200);
    expect(metrics.body).toContain('search_index_lag_ms 0');
    await app.close();
  });

  it('serves autocomplete, cursor search, and indexing with observed lag', async () => {
    const doc: SearchDoc = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      entityId: 'user-1',
      type: 'USER',
      title: '@zaramalik',
      subtitle: 'Tokyo creative',
      tags: ['neon'],
      score: 10,
      createdAt: new Date(),
    };
    let lag = 42;
    const repo: SearchRepository = {
      autocomplete: async (q) => (q.startsWith('zar') ? [doc] : []),
      search: async () => ({ items: [doc], nextCursor: 'next-1' }),
      upsert: async () => { lag = 120; return { lagMs: 120 }; },
      recordEventLag: async () => true,
      latestLagMs: () => lag,
      isReady: async () => true,
    };
    const app = buildApp({ repository: repo });

    const auto = await app.inject('/v1/search/autocomplete?q=zar&type=USERS&limit=5');
    expect(auto.statusCode).toBe(200);
    expect(auto.json().items).toHaveLength(1);

    const search = await app.inject('/v1/search?q=tokyo&type=ALL&limit=10');
    expect(search.statusCode).toBe(200);
    expect(search.json().nextCursor).toBe('next-1');

    const indexed = await app.inject({ method: 'POST', url: '/v1/search/index', payload: { id: 'post-1', type: 'POST', title: '#tokyo', tags: ['tokyo'], score: 5 } });
    expect(indexed.statusCode).toBe(202);
    expect(indexed.json()).toEqual({ indexed: true, lagMs: 120 });

    expect((await app.inject('/metrics')).body).toContain('search_index_lag_ms 120');
    await app.close();
  });
});
