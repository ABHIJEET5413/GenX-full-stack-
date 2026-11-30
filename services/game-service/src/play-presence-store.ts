import type { PlayRealm } from '@genx/shared-types';

export interface PlayOnlineUser {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  realm: PlayRealm;
  gameKey: string;
  activity: string;
  lastSeenAt: string;
}

export interface PlayPresenceSnapshot {
  onlineCount: number;
  countsByGame: Record<string, number>;
  onlineUsers: PlayOnlineUser[];
}

export interface PlayPresenceRedis {
  hset(key: string, field: string, value: string): Promise<number>;
  hdel(key: string, ...fields: string[]): Promise<number>;
  hgetall(key: string): Promise<Record<string, string>>;
  expire(key: string, seconds: number): Promise<number>;
}

const PRESENCE_HASH_KEY = 'genx:play:online_users:v2';
const TTL_MS = 45_000;

function computeCountsByGame(users: PlayOnlineUser[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const u of users) {
    const key = u.gameKey || 'HUB';
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

export class PlayPresenceManager {
  private readonly fallback = new Map<string, { data: PlayOnlineUser; expiresAt: number }>();

  constructor(private readonly redis?: PlayPresenceRedis) {}

  async heartbeat(
    userId: string,
    input: {
      realm: PlayRealm;
      gameKey?: string | undefined;
      activity: string;
      username?: string | undefined;
      displayName?: string | undefined;
      avatarUrl?: string | null | undefined;
    },
    nowMs = Date.now(),
  ): Promise<PlayPresenceSnapshot> {
    const record: PlayOnlineUser = {
      userId,
      username: input.username?.trim() || `player_${userId.slice(0, 6)}`,
      displayName: input.displayName?.trim() || input.username?.trim() || `Player ${userId.slice(0, 6)}`,
      avatarUrl: input.avatarUrl ?? null,
      realm: input.realm,
      gameKey: input.gameKey?.trim() || 'HUB',
      activity: input.activity,
      lastSeenAt: new Date(nowMs).toISOString(),
    };
    const payload = JSON.stringify({ data: record, expiresAt: nowMs + TTL_MS });
    if (this.redis) {
      try {
        await this.redis.hset(PRESENCE_HASH_KEY, userId, payload);
        await this.redis.expire(PRESENCE_HASH_KEY, 300);
        return this.listOnline(nowMs);
      } catch {
        // Fallback cleanly if Redis hiccups
      }
    }
    this.fallback.set(userId, { data: record, expiresAt: nowMs + TTL_MS });
    return this.listOnline(nowMs);
  }

  async leave(userId: string): Promise<void> {
    this.fallback.delete(userId);
    if (this.redis) {
      try {
        await this.redis.hdel(PRESENCE_HASH_KEY, userId);
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  async listOnline(nowMs = Date.now()): Promise<PlayPresenceSnapshot> {
    const active: PlayOnlineUser[] = [];
    const staleIds: string[] = [];

    if (this.redis) {
      try {
        const all = await this.redis.hgetall(PRESENCE_HASH_KEY);
        for (const [uid, raw] of Object.entries(all)) {
          try {
            const parsed = JSON.parse(raw) as { data: PlayOnlineUser; expiresAt: number };
            if (parsed.expiresAt > nowMs) active.push(parsed.data);
            else staleIds.push(uid);
          } catch {
            staleIds.push(uid);
          }
        }
        if (staleIds.length > 0) {
          await this.redis.hdel(PRESENCE_HASH_KEY, ...staleIds);
        }
        active.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
        return { onlineCount: active.length, countsByGame: computeCountsByGame(active), onlineUsers: active };
      } catch {
        // Fall back to local cache
      }
    }

    for (const [uid, entry] of this.fallback.entries()) {
      if (entry.expiresAt > nowMs) active.push(entry.data);
      else this.fallback.delete(uid);
    }
    active.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
    return { onlineCount: active.length, countsByGame: computeCountsByGame(active), onlineUsers: active };
  }
}

/** Sliding-window per-user rate limiter for score submissions to deter spam/farming bots. */
export class PlayRateLimiter {
  private readonly buckets = new Map<string, number[]>();

  constructor(private readonly maxHits: number, private readonly windowMs: number) {}

  allow(key: string, nowMs = Date.now()): boolean {
    const cutoff = nowMs - this.windowMs;
    const hits = (this.buckets.get(key) ?? []).filter((t) => t > cutoff);
    if (hits.length >= this.maxHits) {
      this.buckets.set(key, hits);
      return false;
    }
    hits.push(nowMs);
    this.buckets.set(key, hits);
    return true;
  }
}
