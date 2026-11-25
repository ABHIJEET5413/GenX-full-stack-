import { describe, expect, it } from 'vitest';
import { RedisFeedCache, RedisRespClient } from './redis-feed-cache.js';

const redisUrl = process.env.REDIS_URL;

describe.skipIf(!redisUrl)('Redis feed cache', () => {
  it('round-trips a feed page and keeps local cache-hit p95 under 200ms', async () => {
    const cache = new RedisFeedCache(new RedisRespClient(new URL(redisUrl!)));
    const key = `feed:integration:${crypto.randomUUID()}`;
    const page = { items: [{ id: 'post-1', authorId: 'author-1', caption: 'GenX', location: null, media: [], createdAt: new Date() }] };
    await cache.set(key, page, 30);
    await expect(cache.get(key)).resolves.toEqual(page);
    const timings: number[] = [];
    for (let index = 0; index < 20; index += 1) {
      const startedAt = performance.now();
      await cache.get(key);
      timings.push(performance.now() - startedAt);
    }
    const p95 = timings.sort((left, right) => left - right)[Math.ceil(timings.length * 0.95) - 1];
    expect(p95).toBeLessThan(200);
  });
});
