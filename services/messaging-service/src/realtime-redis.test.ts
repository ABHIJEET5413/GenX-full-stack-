import { describe, expect, it } from 'vitest';
import { redisUrlFor } from './realtime-redis.js';

describe('realtime Redis configuration', () => {
  it('leaves the adapter disabled unless explicitly enabled', () => {
    expect(redisUrlFor(false, undefined)).toBeUndefined();
  });

  it('requires a Redis URL when clustering is enabled', () => {
    expect(() => redisUrlFor(true, undefined)).toThrow('REDIS_URL is required');
    expect(() => redisUrlFor(true, 'https://example.test')).toThrow('REDIS_URL must use redis:// or rediss://');
    expect(redisUrlFor(true, 'redis://localhost:6379')).toBe('redis://localhost:6379');
  });
});
