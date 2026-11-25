import Redis from 'ioredis';

export type PresenceStatus = 'ONLINE' | 'AWAY' | 'OFFLINE';
export type PresenceVisibility = 'EVERYONE' | 'FOLLOWERS' | 'NOBODY';
export type PresenceVisibilityPolicy = { visibility: PresenceVisibility; isFollower?: boolean };
export type PresenceVisibilityCheck = (
  viewerId: string,
  targetUserId: string,
) => Promise<PresenceVisibilityPolicy | PresenceVisibility> | PresenceVisibilityPolicy | PresenceVisibility;

export type PresenceRecord = {
  userId: string;
  status: PresenceStatus;
  updatedAt: string | null;
};

export interface PresenceStore {
  heartbeat(userId: string, status: PresenceStatus): Promise<PresenceRecord>;
  getStatuses(
    viewerId: string,
    targetUserIds: readonly string[],
    visibilityCheck?: PresenceVisibilityCheck,
  ): Promise<PresenceRecord[]>;
}

export interface RedisPresenceClient {
  set(key: string, value: string, secondsToken: 'EX', seconds: number): Promise<unknown>;
  mget(...keys: string[]): Promise<(string | null)[]>;
}

const DEFAULT_PRESENCE_TTL_SECONDS = 90;

export const presenceKey = (userId: string): string => `presence:${userId}`;

const isPresenceStatus = (value: unknown): value is PresenceStatus =>
  value === 'ONLINE' || value === 'AWAY' || value === 'OFFLINE';

const parsePresenceEntry = (raw: string | null): { status: PresenceStatus; updatedAt: string | null } => {
  if (!raw) return { status: 'OFFLINE', updatedAt: null };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return { status: 'OFFLINE', updatedAt: null };
    const candidate = parsed as { status?: unknown; updatedAt?: unknown };
    if (!isPresenceStatus(candidate.status)) return { status: 'OFFLINE', updatedAt: null };
    return {
      status: candidate.status,
      updatedAt: typeof candidate.updatedAt === 'string' ? candidate.updatedAt : null,
    };
  } catch {
    return { status: 'OFFLINE', updatedAt: null };
  }
};

const isVisibleToViewer = async (
  viewerId: string,
  targetUserId: string,
  visibilityCheck?: PresenceVisibilityCheck,
): Promise<boolean> => {
  if (viewerId === targetUserId) return true;
  if (!visibilityCheck) return true;
  try {
    const decision = await visibilityCheck(viewerId, targetUserId);
    const policy = typeof decision === 'string' ? { visibility: decision } : decision;
    if (policy.visibility === 'EVERYONE') return true;
    if (policy.visibility === 'FOLLOWERS') return policy.isFollower === true;
    return false;
  } catch {
    // Fail closed if the social-graph visibility check fails.
    return false;
  }
};

export class RedisPresenceStore implements PresenceStore {
  private readonly ttlSeconds: number;

  constructor(private readonly redis: RedisPresenceClient, ttlSeconds = DEFAULT_PRESENCE_TTL_SECONDS) {
    if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
      throw new Error('Presence TTL must be a positive integer');
    }
    this.ttlSeconds = ttlSeconds;
  }

  static createRedisClient(url: string): Redis {
    return new Redis(url, { lazyConnect: true, maxRetriesPerRequest: null });
  }

  async heartbeat(userId: string, status: PresenceStatus): Promise<PresenceRecord> {
    const updatedAt = new Date().toISOString();
    await this.redis.set(presenceKey(userId), JSON.stringify({ status, updatedAt }), 'EX', this.ttlSeconds);
    return { userId, status, updatedAt };
  }

  async getStatuses(
    viewerId: string,
    targetUserIds: readonly string[],
    visibilityCheck?: PresenceVisibilityCheck,
  ): Promise<PresenceRecord[]> {
    const uniqueIds = [...new Set(targetUserIds)];
    if (uniqueIds.length === 0) return [];

    const permissions = await Promise.all(
      uniqueIds.map((targetId) => isVisibleToViewer(viewerId, targetId, visibilityCheck)),
    );
    const visibleKeys: string[] = [];
    const keyIndexByTarget = new Map<string, number>();

    uniqueIds.forEach((targetId, index) => {
      if (permissions[index]) {
        keyIndexByTarget.set(targetId, visibleKeys.length);
        visibleKeys.push(presenceKey(targetId));
      }
    });

    const rawValues = visibleKeys.length > 0 ? await this.redis.mget(...visibleKeys) : [];

    return uniqueIds.map((targetId) => {
      const valueIndex = keyIndexByTarget.get(targetId);
      if (valueIndex === undefined) {
        return { userId: targetId, status: 'OFFLINE', updatedAt: null };
      }
      const entry = parsePresenceEntry(rawValues[valueIndex] ?? null);
      return { userId: targetId, status: entry.status, updatedAt: entry.updatedAt };
    });
  }
}
