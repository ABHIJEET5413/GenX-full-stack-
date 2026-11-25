import { describe, expect, it } from 'vitest';
import { SearchEventIndexer } from './indexer.js';
import { MeilisearchClient } from './meilisearch.js';
import type { SearchRepository, UpsertSearchDoc } from './repository.js';

describe('search indexer and Meilisearch adapter', () => {
  it('indexes outbox events idempotently and tracks lag', async () => {
    const processed = new Set<string>();
    const upserted: UpsertSearchDoc[] = [];
    let lag = 0;
    const repo: SearchRepository = {
      autocomplete: async () => [],
      search: async () => ({ items: [] }),
      upsert: async (doc) => { upserted.push(doc); return { lagMs: 0 }; },
      recordEventLag: async (eventId, lagMs) => {
        if (processed.has(eventId)) return false;
        processed.add(eventId); lag = lagMs; return true;
      },
      latestLagMs: () => lag,
      isReady: async () => true,
    };
    const now = new Date('2026-11-26T00:01:00.000Z');
    const indexer = new SearchEventIndexer(repo, () => now);
    const event = {
      eventId: '123e4567-e89b-12d3-a456-426614174000',
      topic: 'content.post.published.v1',
      createdAt: '2026-11-26T00:00:55.000Z',
      payload: { postId: 'p1', authorId: 'a1', tags: ['neon', 'genx'] },
    };

    const first = await indexer.consume(event);
    expect(first).toEqual({ indexed: 3, lagMs: 5000 });
    expect(upserted).toHaveLength(3);

    // Replay is idempotent
    const replay = await indexer.consume(event);
    expect(replay).toEqual({ indexed: 0, lagMs: 5000 });
    expect(upserted).toHaveLength(3);
  });

  it('calls Meilisearch REST API for indexing and filtered queries', async () => {
    const calls: string[] = [];
    const client = new MeilisearchClient('http://localhost:7700', 'master-key', async (url) => {
      calls.push(url);
      return { ok: true, status: 200, json: async () => ({ hits: [{ id: '1', entityId: 'u1', type: 'USER', title: '@zara', tags: [], score: 10 }] }) };
    });
    await client.upsertDocuments([{ id: '1', entityId: 'u1', type: 'USER', title: '@zara' }]);
    const hits = await client.search('zar', 'USERS', 5);
    expect(hits).toHaveLength(1);
    expect(calls[0]).toContain('/indexes/genx_discovery/documents');
    expect(calls[1]).toContain('/indexes/genx_discovery/search');
  });
});
