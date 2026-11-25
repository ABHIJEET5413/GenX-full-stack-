import { describe, expect, it } from 'vitest';
import { CacheAsideFeedReader, FeedRanker, type FeedCache, type FeedReadRepository } from './feed.js';
import type { PostPage, PostSummary } from './repository.js';

describe('CacheAsideFeedReader', () => {
  it('returns a cached page without reading the model', async () => {
    const page: PostPage = { items: [] }; let reads = 0;
    const repository: FeedReadRepository = { listHomeFeed: async () => { reads += 1; return { items: [] }; } };
    const cache: FeedCache = { get: async () => page, set: async () => undefined };
    await expect(new CacheAsideFeedReader(repository, cache).list('123e4567-e89b-12d3-a456-426614174000', undefined, 20)).resolves.toBe(page);
    expect(reads).toBe(0);
  });

  it('loads the model and populates the cache on a miss', async () => {
    const page: PostPage = { items: [] }; let saved: { key: string; ttl: number } | undefined;
    const repository: FeedReadRepository = { listHomeFeed: async () => page };
    const cache: FeedCache = { get: async () => null, set: async (key, cached, ttl) => { expect(cached).toBe(page); saved = { key, ttl }; } };
    await expect(new CacheAsideFeedReader(repository, cache).list('123e4567-e89b-12d3-a456-426614174000', undefined, 20)).resolves.toBe(page);
    expect(saved).toEqual({ key: 'feed:v1:chronological:123e4567-e89b-12d3-a456-426614174000:first:20', ttl: 30 });
  });

  it('ranks deterministically by score then chronological tie-breakers', () => {
    const timestamp = new Date('2026-01-01T00:00:00.000Z');
    const items: PostSummary[] = [
      { id: 'a', authorId: 'author-1', caption: null, location: null, media: [], createdAt: timestamp },
      { id: 'b', authorId: 'author-2', caption: null, location: null, media: [], createdAt: timestamp },
      { id: 'c', authorId: 'author-3', caption: null, location: null, media: [], createdAt: new Date('2026-01-02T00:00:00.000Z') }
    ];
    const ranker = new FeedRanker((item) => item.id === 'a' ? 2 : 1);
    expect(ranker.rank(items).map((item) => item.id)).toEqual(['a', 'c', 'b']);
  });

  it('falls back to the read model when cache access fails', async () => {
    let reads = 0;
    const repository: FeedReadRepository = { listHomeFeed: async () => { reads += 1; return { items: [] }; } };
    const cache: FeedCache = { get: async () => { throw new Error('Redis unavailable'); }, set: async () => { throw new Error('Redis unavailable'); } };
    await expect(new CacheAsideFeedReader(repository, cache).list('123e4567-e89b-12d3-a456-426614174000', undefined, 20)).resolves.toEqual({ items: [] });
    expect(reads).toBe(1);
  });

  it('performs one read-model query for a cold page and none for repeated cache hits', async () => {
    let reads = 0; const values = new Map<string, PostPage>();
    const repository: FeedReadRepository = { listHomeFeed: async () => { reads += 1; return { items: [] }; } };
    const cache: FeedCache = { get: async (key) => values.get(key) ?? null, set: async (key, page) => { values.set(key, page); } };
    const reader = new CacheAsideFeedReader(repository, cache);
    for (let index = 0; index < 100; index += 1) await reader.list('123e4567-e89b-12d3-a456-426614174000', undefined, 20);
    expect(reads).toBe(1);
  });
});
