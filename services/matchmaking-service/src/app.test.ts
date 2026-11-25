import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import {
  computeCompatibility,
  SessionAccessError,
  SessionNotFoundError,
  type BlindDateSessionView,
  type BlindDateMessageView,
  type MatchmakingRepository,
  type QueueEntry,
} from './repository.js';
import { RedisMatchmakingQueue, type MatchmakingRedisLike } from './queue.js';

const P1 = '11111111-1111-4111-8111-111111111111';
const P2 = '22222222-2222-4222-8222-222222222222';
const P3 = '33333333-3333-4333-8333-333333333333';

const createFakeRedis = (): MatchmakingRedisLike => {
  const lists = new Map<string, string[]>();
  return {
    get: async () => null,
    set: async () => 'OK',
    del: async () => 0,
    lpush: async (key, ...values) => {
      const list = lists.get(key) ?? [];
      list.unshift(...values);
      lists.set(key, list);
      return list.length;
    },
    lrange: async (key, start, stop) => {
      const list = lists.get(key) ?? [];
      return list.slice(start, stop < 0 ? undefined : stop + 1);
    },
    lrem: async (key, _count, element) => {
      const list = lists.get(key) ?? [];
      const idx = list.indexOf(element);
      if (idx >= 0) { list.splice(idx, 1); lists.set(key, list); return 1; }
      return 0;
    },
    ping: async () => 'PONG',
  };
};

describe('matchmaking-service compatibility & queue', () => {
  it('computeCompatibility returns null when users block each other or age range mismatches', () => {
    const a: QueueEntry = { userId: P1, interests: ['music'], age: 25, minAge: 20, maxAge: 30, blockedUserIds: [], joinedAt: 0 };
    const b: QueueEntry = { userId: P2, interests: ['music'], age: 25, minAge: 20, maxAge: 30, blockedUserIds: [P1], joinedAt: 0 };
    expect(computeCompatibility(a, b)).toBeNull();

    const c: QueueEntry = { userId: P3, interests: ['music'], age: 35, minAge: 20, maxAge: 30, blockedUserIds: [], joinedAt: 0 };
    expect(computeCompatibility(a, c)).toBeNull();
  });

  it('computeCompatibility returns Jaccard score for shared interests', () => {
    const a: QueueEntry = { userId: P1, interests: ['music', 'hiking', 'cooking'], age: 25, minAge: 20, maxAge: 30, blockedUserIds: [], joinedAt: 0 };
    const b: QueueEntry = { userId: P2, interests: ['music', 'reading'], age: 24, minAge: 22, maxAge: 28, blockedUserIds: [], joinedAt: 0 };
    const result = computeCompatibility(a, b);
    expect(result).not.toBeNull();
    expect(result!.sharedInterests).toEqual(['music']);
    expect(result!.score).toBe(0.25); // 1/4
  });

  it('Redis queue matches compatible users and removes them from the list', async () => {
    const redis = createFakeRedis();
    const queue = new RedisMatchmakingQueue(redis);
    expect(await queue.isHealthy()).toBe(true);

    const a: QueueEntry = { userId: P1, interests: ['art', 'music'], age: 25, minAge: 20, maxAge: 30, blockedUserIds: [], joinedAt: 0 };
    const r1 = await queue.findMatch(a);
    expect(r1.matched).toBe(false);

    const b: QueueEntry = { userId: P2, interests: ['music', 'sports'], age: 24, minAge: 22, maxAge: 28, blockedUserIds: [], joinedAt: 0 };
    const r2 = await queue.findMatch(b);
    expect(r2.matched).toBe(true);
    if (r2.matched) {
      expect(r2.partnerId).toBe(P1);
      expect(r2.compatibility.sharedInterests).toEqual(['music']);
    }
  });
});

describe('matchmaking-service HTTP routes', () => {
  it('supports join queue -> match -> chat -> reveal -> mutual reveal flow', async () => {
    const sessions = new Map<string, BlindDateSessionView>();
    const messages: BlindDateMessageView[] = [];
    let queueCount = 0;

    const repo: MatchmakingRepository = {
      isReady: async () => true,
      joinQueue: async (prefs, _idempotencyKey) => {
        queueCount += 1;
        if (queueCount === 1) return { queued: true };
        const sessionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
        const view: BlindDateSessionView = {
          id: sessionId,
          status: 'CHATTING',
          compatibilityScore: 0.5,
          participantIds: [P1, prefs.userId],
          revealedUserIds: [],
          createdAt: new Date().toISOString(),
        };
        sessions.set(sessionId, view);
        return view;
      },
      getSession: async (userId, sessionId) => {
        const s = sessions.get(sessionId);
        if (!s) throw new SessionNotFoundError();
        if (!s.participantIds.includes(userId)) throw new SessionAccessError();
        return s;
      },
      sendChat: async (userId, sessionId, body, _idempotencyKey) => {
        if (!sessions.has(sessionId)) throw new SessionNotFoundError();
        const msg: BlindDateMessageView = { id: crypto.randomUUID(), senderId: userId, body, createdAt: new Date().toISOString() };
        messages.push(msg);
        return msg;
      },
      reveal: async (userId, sessionId, _idempotencyKey) => {
        const s = sessions.get(sessionId);
        if (!s) throw new SessionNotFoundError();
        const updated: BlindDateSessionView = {
          ...s,
          status: s.revealedUserIds.length > 0 ? 'MUTUAL_REVEAL' : 'PARTIAL_REVEAL',
          revealedUserIds: [...s.revealedUserIds, userId],
        };
        sessions.set(sessionId, updated);
        return updated;
      },
      skipSession: async (_userId, sessionId, _idempotencyKey) => {
        const s = sessions.get(sessionId);
        if (!s) throw new SessionNotFoundError();
        const updated: BlindDateSessionView = { ...s, status: 'SKIPPED' };
        sessions.set(sessionId, updated);
        return updated;
      },
    };

    const app = buildApp({ repository: repo });

    // P1 joins queue — no match yet
    const q1 = await app.inject({
      method: 'POST',
      url: '/v1/matchmaking/queue',
      headers: { 'x-genx-user-id': P1 },
      payload: { interests: ['music', 'art'], age: 25, minAge: 20, maxAge: 30, blockedUserIds: [], idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000001' },
    });
    expect(q1.statusCode).toBe(202);
    expect(q1.json().queued).toBe(true);

    // P2 joins queue — matched with P1
    const q2 = await app.inject({
      method: 'POST',
      url: '/v1/matchmaking/queue',
      headers: { 'x-genx-user-id': P2 },
      payload: { interests: ['music', 'hiking'], age: 24, minAge: 22, maxAge: 28, blockedUserIds: [], idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000002' },
    });
    expect(q2.statusCode).toBe(201);
    const session = q2.json();
    expect(session.status).toBe('CHATTING');
    expect(session.participantIds).toContain(P1);

    // P1 sends anonymous chat
    const chat = await app.inject({
      method: 'POST',
      url: `/v1/matchmaking/sessions/${session.id}/chat`,
      headers: { 'x-genx-user-id': P1 },
      payload: { body: 'Hey! What music do you like?', idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000003' },
    });
    expect(chat.statusCode).toBe(201);
    expect(chat.json().body).toBe('Hey! What music do you like?');

    // P1 reveals → PARTIAL_REVEAL
    const r1 = await app.inject({
      method: 'POST',
      url: `/v1/matchmaking/sessions/${session.id}/reveal`,
      headers: { 'x-genx-user-id': P1 },
      payload: { idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000004' },
    });
    expect(r1.statusCode).toBe(200);
    expect(r1.json().status).toBe('PARTIAL_REVEAL');

    // P2 reveals → MUTUAL_REVEAL
    const r2 = await app.inject({
      method: 'POST',
      url: `/v1/matchmaking/sessions/${session.id}/reveal`,
      headers: { 'x-genx-user-id': P2 },
      payload: { idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaa00000005' },
    });
    expect(r2.statusCode).toBe(200);
    expect(r2.json().status).toBe('MUTUAL_REVEAL');

    // Unauthorized user cannot access session
    const noAccess = await app.inject({
      method: 'GET',
      url: `/v1/matchmaking/sessions/${session.id}`,
      headers: { 'x-genx-user-id': P3 },
    });
    expect(noAccess.statusCode).toBe(403);
  });
});
