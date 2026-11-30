import type { PlayRealm } from '@genx/shared-types';

export interface PlayOnlineUser {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  realm: PlayRealm;
  activity: string;
  lastSeenAt: string;
}

export interface PlayPresenceRedis {
  hset(key: string, field: string, value: string): Promise<number>;
  hdel(key: string, ...fields: string[]): Promise<number>;
  hgetall(key: string): Promise<Record<string, string>>;
  expire(key: string, seconds: number): Promise<number>;
}

const PRESENCE_HASH_KEY = 'genx:play:online_users:v1';
const TTL_MS = 45_000;

export class PlayPresenceManager {
  private readonly fallback = new Map<string, { data: PlayOnlineUser; expiresAt: number }>();

  constructor(private readonly redis?: PlayPresenceRedis) {}

  async heartbeat(
    userId: string,
    input: {
      realm: PlayRealm;
      activity: string;
      username?: string | undefined;
      displayName?: string | undefined;
      avatarUrl?: string | null | undefined;
    },
  ): Promise<{ onlineCount: number; onlineUsers: PlayOnlineUser[] }> {
    const now = Date.now();
    const record: PlayOnlineUser = {
      userId,
      username: input.username?.trim() || `player_${userId.slice(0, 6)}`,
      displayName: input.displayName?.trim() || input.username?.trim() || `Player ${userId.slice(0, 6)}`,
      avatarUrl: input.avatarUrl ?? null,
      realm: input.realm,
      activity: input.activity,
      lastSeenAt: new Date(now).toISOString(),
    };
    const payload = JSON.stringify({ data: record, expiresAt: now + TTL_MS });
    if (this.redis) {
      try {
        await this.redis.hset(PRESENCE_HASH_KEY, userId, payload);
        await this.redis.expire(PRESENCE_HASH_KEY, 300);
        return this.listOnline();
      } catch {
        // Fallback cleanly if Redis hiccups
      }
    }
    this.fallback.set(userId, { data: record, expiresAt: now + TTL_MS });
    return this.listOnline();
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

  async listOnline(): Promise<{ onlineCount: number; onlineUsers: PlayOnlineUser[] }> {
    const now = Date.now();
    const active: PlayOnlineUser[] = [];
    const staleIds: string[] = [];

    if (this.redis) {
      try {
        const all = await this.redis.hgetall(PRESENCE_HASH_KEY);
        for (const [uid, raw] of Object.entries(all)) {
          try {
            const parsed = JSON.parse(raw) as { data: PlayOnlineUser; expiresAt: number };
            if (parsed.expiresAt > now) active.push(parsed.data);
            else staleIds.push(uid);
          } catch {
            staleIds.push(uid);
          }
        }
        if (staleIds.length > 0) {
          await this.redis.hdel(PRESENCE_HASH_KEY, ...staleIds);
        }
        active.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
        return { onlineCount: active.length, onlineUsers: active };
      } catch {
        // Fall back to local cache
      }
    }

    for (const [uid, entry] of this.fallback.entries()) {
      if (entry.expiresAt > now) active.push(entry.data);
      else this.fallback.delete(uid);
    }
    active.sort((a, b) => b.lastSeenAt.localeCompare(a.lastSeenAt));
    return { onlineCount: active.length, onlineUsers: active };
  }
}
