import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import {
  MatchAccessError,
  TurnConflictError,
  type GameMatchView,
  type GameRepository,
} from './repository.js';
import { ENGINE_REGISTRY, type GameKind, type GameMode, type GameStatus } from './engines/index.js';
import { RedisGameStateStore, type RedisLike } from './state-store.js';

const P1 = '11111111-1111-4111-8111-111111111111';
const P2 = '22222222-2222-4222-8222-222222222222';
const SPEC = '99999999-9999-4999-8999-999999999999';

const createFakeRedis = (): RedisLike => {
  const kv = new Map<string, string>();
  const sets = new Map<string, Set<string>>();
  return {
    get: async (k) => kv.get(k) ?? null,
    set: async (k, v, ...args) => {
      if (args.includes('NX') && kv.has(k)) return null;
      kv.set(k, String(v));
      return 'OK';
    },
    del: async (k) => {
      const key = typeof k === 'string' ? k : (k as string[])[0]!;
      return kv.delete(key) ? 1 : 0;
    },
    sadd: async (k, ...members) => {
      const s = sets.get(k) ?? new Set<string>();
      for (const m of members) s.add(m);
      sets.set(k, s);
      return s.size;
    },
    smembers: async (k) => [...(sets.get(k) ?? [])],
    expire: async () => 1,
    ping: async () => 'PONG',
  };
};

describe('game-service HTTP contract & Redis state store', () => {
  it('enforces Redis lock acquisition/release and stores active match snapshots + presence', async () => {
    const store = new RedisGameStateStore(createFakeRedis());
    expect(await store.isHealthy()).toBe(true);
    const presence = await store.markPresence('m-1', P1);
    expect(presence).toEqual([P1]);
    await store.saveSnapshot({
      matchId: 'm-1',
      status: 'ACTIVE',
      turn: 1,
      winnerId: null,
      playerIds: [P1, P2],
      spectatorIds: [],
      state: { turn: 1 },
    });
    expect((await store.getSnapshot('m-1'))?.turn).toBe(1);
    const result = await store.withMatchLock('m-1', async () => 'locked-ok');
    expect(result).toBe('locked-ok');
  });

  it('supports create, spectator join, replay-safe move, rematch, and leaderboard routes', async () => {
    const stateStore = new RedisGameStateStore(createFakeRedis());
    const matches = new Map<string, GameMatchView>();
    const moveKeys = new Set<string>();

    const repo: GameRepository = {
      isReady: async () => stateStore.isHealthy(),
      createMatch: async (userId, input) => {
        const id = '44444444-4444-4444-8444-444444444444';
        const playerIds = input.opponentId ? [userId, input.opponentId] : [userId];
        const engine = ENGINE_REGISTRY[input.kind];
        const view: GameMatchView = {
          id,
          kind: input.kind,
          mode: input.mode,
          status: playerIds.length >= engine.minPlayers || input.mode === 'SOLO' ? 'ACTIVE' : 'WAITING',
          creatorId: userId,
          winnerId: null,
          rematchOfId: null,
          turn: 0,
          eloDelta: 0,
          state: engine.initialState({ matchId: id, playerIds, mode: input.mode }),
          participants: playerIds.map((pid, seat) => ({ userId: pid, role: 'PLAYER', seat })),
          presenceUserIds: await stateStore.markPresence(id, userId),
          createdAt: new Date().toISOString(),
        };
        matches.set(id, view);
        return view;
      },
      listMatches: async () => ({ items: [...matches.values()], nextCursor: null }),
      getMatch: async (viewerId, matchId) => {
        const m = matches.get(matchId)!;
        return { ...m, presenceUserIds: await stateStore.markPresence(matchId, viewerId) };
      },
      joinMatch: async (userId, matchId, input) => {
        const m = matches.get(matchId)!;
        const updated: GameMatchView = {
          ...m,
          participants: [...m.participants, { userId, role: input.role, seat: m.participants.length }],
          presenceUserIds: await stateStore.markPresence(matchId, userId),
        };
        matches.set(matchId, updated);
        return updated;
      },
      submitMove: async (userId, matchId, input) =>
        stateStore.withMatchLock(matchId, async () => {
          const m = matches.get(matchId)!;
          if (moveKeys.has(input.idempotencyKey)) return m;
          const isPlayer = m.participants.some((p) => p.userId === userId && p.role === 'PLAYER');
          if (!isPlayer) throw new MatchAccessError('Spectators cannot submit moves');
          if (input.expectedTurn !== undefined && input.expectedTurn !== m.turn) throw new TurnConflictError();
          const out = ENGINE_REGISTRY[m.kind].applyMove(m.state, userId, input.action, {
            matchId,
            playerIds: m.participants.filter((p) => p.role === 'PLAYER').map((p) => p.userId),
            mode: m.mode as GameMode,
          });
          moveKeys.add(input.idempotencyKey);
          const updated: GameMatchView = {
            ...m,
            state: out.nextState,
            turn: out.turn,
            status: out.status as GameStatus,
            winnerId: out.winnerId,
          };
          matches.set(matchId, updated);
          return updated;
        }),
      rematch: async (userId, matchId) => ({
        ...matches.get(matchId)!,
        id: '55555555-5555-4555-8555-555555555555',
        rematchOfId: matchId,
        creatorId: userId,
        turn: 0,
      }),
      leaderboard: async (kind: GameKind) => ({
        items: [{ userId: P1, kind, elo: 1216, wins: 1, losses: 0, draws: 0, gamesPlayed: 1 }],
        nextCursor: null,
      }),
    };

    const app = buildApp({ repository: repo });
    const createRes = await app.inject({
      method: 'POST',
      url: '/v1/games/matches',
      headers: { 'x-genx-user-id': P1 },
      payload: {
        kind: 'TIC_TAC_TOE',
        mode: 'RANKED',
        opponentId: P2,
        idempotencyKey: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      },
    });
    expect(createRes.statusCode).toBe(201);
    const matchId = createRes.json().id;

    const specJoin = await app.inject({
      method: 'POST',
      url: `/v1/games/matches/${matchId}/join`,
      headers: { 'x-genx-user-id': SPEC },
      payload: { role: 'SPECTATOR', idempotencyKey: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' },
    });
    expect(specJoin.statusCode).toBe(200);

    const specMove = await app.inject({
      method: 'POST',
      url: `/v1/games/matches/${matchId}/moves`,
      headers: { 'x-genx-user-id': SPEC },
      payload: { action: { index: 0 }, idempotencyKey: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' },
    });
    expect(specMove.statusCode).toBe(403);

    const moveKey = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
    const first = await app.inject({
      method: 'POST',
      url: `/v1/games/matches/${matchId}/moves`,
      headers: { 'x-genx-user-id': P1 },
      payload: { action: { index: 4 }, expectedTurn: 0, idempotencyKey: moveKey },
    });
    expect(first.statusCode).toBe(200);
    expect(first.json().turn).toBe(1);

    // Replay same idempotencyKey returns cached move state rather than double-applying
    const replay = await app.inject({
      method: 'POST',
      url: `/v1/games/matches/${matchId}/moves`,
      headers: { 'x-genx-user-id': P1 },
      payload: { action: { index: 4 }, expectedTurn: 0, idempotencyKey: moveKey },
    });
    expect(replay.statusCode).toBe(200);
    expect(replay.json().turn).toBe(1);

    const lb = await app.inject({
      method: 'GET',
      url: '/v1/games/leaderboards?kind=TIC_TAC_TOE&limit=10',
      headers: { 'x-genx-user-id': P1 },
    });
    expect(lb.statusCode).toBe(200);
    expect(lb.json().items[0].elo).toBe(1216);

    const rematch = await app.inject({
      method: 'POST',
      url: `/v1/games/matches/${matchId}/rematch`,
      headers: { 'x-genx-user-id': P2 },
      payload: { idempotencyKey: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee' },
    });
    expect(rematch.statusCode).toBe(201);
    expect(rematch.json().rematchOfId).toBe(matchId);
  });
});
