import { describe, expect, it } from 'vitest';
import { RedisFeedCache, type RedisCommandClient } from './redis-feed-cache.js';

describe('RedisFeedCache', () => {
  it('serializes a page with a Redis TTL and restores dates on a hit', async () => {
    const calls: string[][] = []; let stored = '';
    const client: RedisCommandClient = { command: async (parts) => { calls.push(parts); if (parts[0] === 'SET') { stored = parts[2] ?? ''; return 'OK'; } return stored; } };
    const cache = new RedisFeedCache(client);
    const page = { items: [{ id: 'post-1', authorId: 'author-1', caption: null, location: null, media: [], createdAt: new Date('2026-01-01T00:00:00.000Z') }], nextCursor: 'cursor-1' };
    await cache.set('feed:key', page, 30);
    await expect(cache.get('feed:key')).resolves.toEqual(page);
    expect(calls[0]).toEqual(['SET', 'feed:key', expect.any(String), 'EX', '30']);
    expect(calls[1]).toEqual(['GET', 'feed:key']);
  });
});
