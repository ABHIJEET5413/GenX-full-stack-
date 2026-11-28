import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { escapeLikePattern, parseSearchTerm } from './postgres-search.js';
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

  it('parses queries cleanly, strips @/# prefixes, and flags <2 char queries', () => {
    expect(parseSearchTerm('  @Devill ').stripped).toBe('Devill');
    expect(parseSearchTerm('  @Devill ').lowerTerm).toBe('devill');
    expect(parseSearchTerm('  #GenX_26  ').prefixKind).toBe('HASHTAG');
    expect(parseSearchTerm('  a  ').tooShort).toBe(true);
    expect(parseSearchTerm(' @a ').tooShort).toBe(true);
    expect(escapeLikePattern('100%_real\\x')).toBe('100\\%\\_real\\\\x');
  });

  it('serves autocomplete, cursor search, lowercase type, and indexing with observed lag', async () => {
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
    const capturedViewers: Array<{ isAnonymous?: boolean | undefined; type?: string }> = [];
    const repo: SearchRepository = {
      autocomplete: async (q) => (q.startsWith('zar') ? [doc] : []),
      search: async (_q, type, _c, _l, viewer) => {
        capturedViewers.push({ isAnonymous: viewer?.isAnonymous, type });
        return {
          items: [doc],
          users: [],
          hashtags: [{ tag: 'tokyo', postCount: 3 }],
          posts: [],
          nextCursor: 'next-1',
        };
      },
      upsert: async () => { lag = 120; return { lagMs: 120 }; },
      recordEventLag: async () => true,
      latestLagMs: () => lag,
      isReady: async () => true,
    };
    const app = buildApp({ repository: repo });

    const auto = await app.inject('/v1/search/autocomplete?q=zar&type=USERS&limit=5');
    expect(auto.statusCode).toBe(200);
    expect(auto.json().items).toHaveLength(1);

    const search = await app.inject({
      method: 'GET',
      url: '/search?q=tokyo&type=all&limit=10',
      headers: { 'x-genx-user-id': 'u-anon', 'x-genx-account-type': 'ANONYMOUS' },
    });
    expect(search.statusCode).toBe(200);
    expect(search.json().nextCursor).toBe('next-1');
    expect(search.json().hashtags).toEqual([{ tag: 'tokyo', postCount: 3 }]);
    expect(capturedViewers[0]).toEqual({ isAnonymous: true, type: 'ALL' });

    const indexed = await app.inject({ method: 'POST', url: '/v1/search/index', payload: { id: 'post-1', type: 'POST', title: '#tokyo', tags: ['tokyo'], score: 5 } });
    expect(indexed.statusCode).toBe(202);
    expect(indexed.json()).toEqual({ indexed: true, lagMs: 120 });

    expect((await app.inject('/metrics')).body).toContain('search_index_lag_ms 120');
    await app.close();
  });
});
