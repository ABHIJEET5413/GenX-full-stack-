import crypto from 'node:crypto';
import type { GameStatus } from './engines/index.js';

export type RedisLike = {
  get(key: string): Promise<string | null>;
  set(key: string, value: string | number | Buffer, ...args: unknown[]): Promise<unknown>;
  del(key: string | string[]): Promise<number>;
  sadd(key: string, ...members: string[]): Promise<number>;
  smembers(key: string): Promise<string[]>;
  expire(key: string, seconds: number): Promise<number>;
  ping(): Promise<string>;
};

export type CachedMatchSnapshot = {
  matchId: string;
  status: GameStatus;
  turn: number;
  winnerId: string | null;
  playerIds: string[];
  spectatorIds: string[];
  state: Record<string, unknown>;
};

export type GameStateStore = {
  isHealthy(): Promise<boolean>;
  withMatchLock<T>(matchId: string, fn: () => Promise<T>): Promise<T>;
  saveSnapshot(snapshot: CachedMatchSnapshot): Promise<void>;
  getSnapshot(matchId: string): Promise<CachedMatchSnapshot | null>;
  markPresence(matchId: string, userId: string): Promise<string[]>;
};

export class MatchBusyError extends Error {
  constructor() {
    super('Match state is locked by another concurrent request');
    this.name = 'MatchBusyError';
  }
}

export class RedisGameStateStore implements GameStateStore {
  constructor(private readonly redis: RedisLike) {}

  async isHealthy(): Promise<boolean> {
    try {
      return (await this.redis.ping()) === 'PONG';
    } catch {
      return false;
    }
  }

  async withMatchLock<T>(matchId: string, fn: () => Promise<T>): Promise<T> {
    const lockKey = `genx:game:lock:${matchId}`;
    const token = crypto.randomUUID();
    const acquired = await this.redis.set(lockKey, token, 'PX', 5_000, 'NX');
    if (acquired !== 'OK' && acquired !== null) throw new MatchBusyError();
    if (acquired === null) throw new MatchBusyError();
    try {
      return await fn();
    } finally {
      const current = await this.redis.get(lockKey);
      if (current === token) await this.redis.del(lockKey);
    }
  }

  async saveSnapshot(snapshot: CachedMatchSnapshot): Promise<void> {
    const key = `genx:game:state:${snapshot.matchId}`;
    await this.redis.set(key, JSON.stringify(snapshot), 'EX', 3_600);
  }

  async getSnapshot(matchId: string): Promise<CachedMatchSnapshot | null> {
    const raw = await this.redis.get(`genx:game:state:${matchId}`);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CachedMatchSnapshot;
    } catch {
      return null;
    }
  }

  async markPresence(matchId: string, userId: string): Promise<string[]> {
    const key = `genx:game:presence:${matchId}`;
    await this.redis.sadd(key, userId);
    await this.redis.expire(key, 3_600);
    return this.redis.smembers(key);
  }
}

/** Pass-through store when Redis is disabled via ENABLE_REDIS_GAME_STATE=false (delegates isolation to Postgres transactions). */
export const noopGameStateStore: GameStateStore = {
  isHealthy: async () => true,
  withMatchLock: async (_matchId, fn) => fn(),
  saveSnapshot: async () => undefined,
  getSnapshot: async () => null,
  markPresence: async () => [],
};
