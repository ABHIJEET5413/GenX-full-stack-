import type { QueueEntry, CompatibilityResult } from './repository.js';
import { computeCompatibility } from './repository.js';

export type MatchmakingRedisLike = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string | number | Buffer, ...args: unknown[]): Promise<unknown>;
  del(key: string | string[]): Promise<number>;
  lpush(key: string, ...values: string[]): Promise<number>;
  lrange(key: string, start: number, stop: number): Promise<string[]>;
  lrem(key: string, count: number, element: string): Promise<number>;
  ping(): Promise<string>;
};

export type MatchResult = {
  matched: true;
  partnerId: string;
  compatibility: CompatibilityResult;
} | {
  matched: false;
};

export type MatchmakingQueue = {
  isHealthy(): Promise<boolean>;
  findMatch(entry: QueueEntry): Promise<MatchResult>;
  removeFromQueue(userId: string): Promise<void>;
};

const QUEUE_KEY = 'genx:matchmaking:queue';

export class RedisMatchmakingQueue implements MatchmakingQueue {
  constructor(private readonly redis: MatchmakingRedisLike) {}

  async isHealthy(): Promise<boolean> {
    try { return (await this.redis.ping()) === 'PONG'; } catch { return false; }
  }

  async findMatch(entry: QueueEntry): Promise<MatchResult> {
    const raw = await this.redis.lrange(QUEUE_KEY, 0, 200);
    for (const item of raw) {
      let candidate: QueueEntry;
      try { candidate = JSON.parse(item) as QueueEntry; } catch { continue; }
      const compat = computeCompatibility(entry, candidate);
      if (compat && compat.score > 0) {
        await this.redis.lrem(QUEUE_KEY, 1, item);
        return { matched: true, partnerId: candidate.userId, compatibility: compat };
      }
    }
    await this.redis.lpush(QUEUE_KEY, JSON.stringify(entry));
    return { matched: false };
  }

  async removeFromQueue(userId: string): Promise<void> {
    const raw = await this.redis.lrange(QUEUE_KEY, 0, 500);
    for (const item of raw) {
      try {
        const parsed = JSON.parse(item) as QueueEntry;
        if (parsed.userId === userId) {
          await this.redis.lrem(QUEUE_KEY, 1, item);
          return;
        }
      } catch { continue; }
    }
  }
}

export const noopMatchmakingQueue: MatchmakingQueue = {
  isHealthy: async () => true,
  findMatch: async () => ({ matched: false }),
  removeFromQueue: async () => undefined,
};
