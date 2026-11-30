import { Redis } from 'ioredis';

export interface WatchRateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Redis-backed fixed-window rate limiter for multi-instance Watch Together deployments,
 * with a clean automatic in-memory fallback for local tests when REDIS_URL is absent.
 */
export class WatchRateLimiter {
  private readonly redis: Redis | null;
  private readonly buckets = new Map<string, { count: number; resetAt: number }>();

  constructor(redisUrl?: string) {
    if (redisUrl) {
      this.redis = new Redis(redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1, enableOfflineQueue: false });
      this.redis.on('error', () => undefined);
      void this.redis.connect().catch(() => undefined);
    } else {
      this.redis = null;
    }
  }

  async consume(key: string, maxRequests: number, windowMs: number, nowMs = Date.now()): Promise<WatchRateLimitResult> {
    if (this.redis && this.redis.status === 'ready') {
      try {
        const redisKey = `genx:watch:rl:${key}`;
        const count = await this.redis.incr(redisKey);
        if (count === 1) {
          await this.redis.pexpire(redisKey, windowMs);
        }
        if (count <= maxRequests) return { allowed: true, retryAfterSeconds: 0 };
        const ttl = await this.redis.pttl(redisKey);
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((ttl > 0 ? ttl : windowMs) / 1000)) };
      } catch {
        // Fallback to local bucket if Redis temporarily hiccups
      }
    }

    const current = this.buckets.get(key);
    if (!current || current.resetAt <= nowMs) {
      this.buckets.set(key, { count: 1, resetAt: nowMs + windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (current.count >= maxRequests) {
      return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - nowMs) / 1000)) };
    }
    current.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  async close(): Promise<void> {
    if (this.redis) {
      this.redis.disconnect();
    }
  }
}
