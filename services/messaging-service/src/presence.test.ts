import { describe, expect, it } from 'vitest';
import { presenceKey, RedisPresenceStore, type PresenceVisibility, type RedisPresenceClient } from './presence.js';

const createMockRedis = () => {
  const entries = new Map<string, { value: string; expiresAtMs: number }>();
  const setCalls: Array<{ key: string; ttl: number }> = [];
  let nowMs = 1_000_000;

  const client: RedisPresenceClient = {
    async set(key, value, _secondsToken, seconds) {
      setCalls.push({ key, ttl: seconds });
      entries.set(key, { value, expiresAtMs: nowMs + seconds * 1_000 });
      return 'OK';
    },
    async mget(...keys) {
      return keys.map((key) => {
        const entry = entries.get(key);
        if (!entry) return null;
        if (entry.expiresAtMs <= nowMs) {
          entries.delete(key);
          return null;
        }
        return entry.value;
      });
    },
  };

  return {
    client,
    setCalls,
    advanceSeconds: (seconds: number) => {
      nowMs += seconds * 1_000;
    },
  };
};

describe('RedisPresenceStore', () => {
  const viewerId = '11111111-1111-4111-8111-111111111111';
  const everyoneUserId = '22222222-2222-4222-8222-222222222222';
  const followerOnlyUserId = '33333333-3333-4333-8333-333333333333';
  const nobodyUserId = '44444444-4444-4444-8444-444444444444';
  const offlineUserId = '55555555-5555-4555-8555-555555555555';

  it('stores heartbeats with presence:<userId> TTL keys and expires stale entries', async () => {
    const mock = createMockRedis();
    const store = new RedisPresenceStore(mock.client, 60);

    const record = await store.heartbeat(everyoneUserId, 'ONLINE');
    expect(record).toMatchObject({ userId: everyoneUserId, status: 'ONLINE', updatedAt: expect.any(String) });
    expect(mock.setCalls).toEqual([{ key: presenceKey(everyoneUserId), ttl: 60 }]);

    await expect(store.getStatuses(viewerId, [everyoneUserId])).resolves.toEqual([record]);

    mock.advanceSeconds(61);
    await expect(store.getStatuses(viewerId, [everyoneUserId])).resolves.toEqual([
      { userId: everyoneUserId, status: 'OFFLINE', updatedAt: null },
    ]);
  });

  it('enforces EVERYONE, FOLLOWERS, and NOBODY presence visibility controls', async () => {
    const mock = createMockRedis();
    const store = new RedisPresenceStore(mock.client, 90);

    await store.heartbeat(viewerId, 'AWAY');
    await store.heartbeat(everyoneUserId, 'ONLINE');
    await store.heartbeat(followerOnlyUserId, 'ONLINE');
    await store.heartbeat(nobodyUserId, 'ONLINE');

    const policies: Record<string, { visibility: PresenceVisibility; isFollower?: boolean }> = {
      [everyoneUserId]: { visibility: 'EVERYONE' },
      [followerOnlyUserId]: { visibility: 'FOLLOWERS', isFollower: true },
      [nobodyUserId]: { visibility: 'NOBODY' },
    };

    const allowedResult = await store.getStatuses(
      viewerId,
      [viewerId, everyoneUserId, followerOnlyUserId, nobodyUserId, offlineUserId],
      (_viewer, target) => policies[target] ?? { visibility: 'NOBODY' },
    );

    expect(allowedResult).toEqual([
      { userId: viewerId, status: 'AWAY', updatedAt: expect.any(String) },
      { userId: everyoneUserId, status: 'ONLINE', updatedAt: expect.any(String) },
      { userId: followerOnlyUserId, status: 'ONLINE', updatedAt: expect.any(String) },
      { userId: nobodyUserId, status: 'OFFLINE', updatedAt: null },
      { userId: offlineUserId, status: 'OFFLINE', updatedAt: null },
    ]);

    const nonFollowerResult = await store.getStatuses(
      viewerId,
      [followerOnlyUserId],
      () => ({ visibility: 'FOLLOWERS', isFollower: false }),
    );
    expect(nonFollowerResult).toEqual([{ userId: followerOnlyUserId, status: 'OFFLINE', updatedAt: null }]);
  });

  it('fails closed when visibility check errors and deduplicates queried userIds', async () => {
    const mock = createMockRedis();
    const store = new RedisPresenceStore(mock.client);
    await store.heartbeat(everyoneUserId, 'ONLINE');

    await expect(
      store.getStatuses(viewerId, [everyoneUserId, everyoneUserId], () => {
        throw new Error('user-service unavailable');
      }),
    ).resolves.toEqual([{ userId: everyoneUserId, status: 'OFFLINE', updatedAt: null }]);

    await expect(store.getStatuses(viewerId, [])).resolves.toEqual([]);
  });
});
