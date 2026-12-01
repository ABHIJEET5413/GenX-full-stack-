import { Redis } from 'ioredis';

export type RateLimitVerdict = { allowed: boolean; retryAfterSeconds: number };

export class VoiceRateLimiter {
  private readonly redis: Redis | undefined;
  private readonly buckets = new Map<string, number[]>();

  constructor(redisUrl?: string) {
    if (redisUrl) {
      this.redis = new Redis(redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
      this.redis.on('error', () => undefined);
    }
  }

  async consume(key: string, maxRequests: number, windowSeconds: number): Promise<RateLimitVerdict> {
    const now = Date.now();
    const windowMs = windowSeconds * 1_000;
    if (this.redis) {
      try {
        const redisKey = `voice:rl:${key}`;
        const count = await this.redis.incr(redisKey);
        if (count === 1) await this.redis.expire(redisKey, windowSeconds);
        if (count > maxRequests) {
          const ttl = Math.max(1, await this.redis.ttl(redisKey));
          return { allowed: false, retryAfterSeconds: ttl };
        }
        return { allowed: true, retryAfterSeconds: 0 };
      } catch { /* fallback to memory bucket */ }
    }

    const list = (this.buckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (list.length >= maxRequests) {
      const oldest = list[0] ?? now;
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1_000)) };
    }
    list.push(now);
    this.buckets.set(key, list);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  async close(): Promise<void> {
    if (this.redis) await this.redis.quit().catch(() => undefined);
  }
}
