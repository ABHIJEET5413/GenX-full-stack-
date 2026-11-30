import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { OnlineGameKey, PlayLeaderboardGameKey } from '@genx/shared-types';
import { buildApp } from './app.js';
import { PlayPresenceManager, PlayRateLimiter } from './play-presence-store.js';
import {
  computePlayTier,
  getIsoWeekKey,
  getNextWeeklyResetIso,
  getPreviousIsoWeekKey,
  signRunToken,
  validateRunIntegrity,
  verifyRunToken,
} from './play-week.js';
import { PlayIntegrityError, type PlayStandingView, type PlayWorldRepository } from './play-world-service.js';
import type { GameRepository } from './repository.js';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';

const stubGameRepo = { isReady: async () => true } as unknown as GameRepository;

/** In-memory throwaway PlayWorldRepository enforcing the exact same token, replay, timing & leaderboard rules. */
function createMemoryPlayRepo(nowProvider: () => Date): PlayWorldRepository {
  const sessions = new Map<string, { id: string; userId: string; gameKey: OnlineGameKey; weekKey: string; status: string; startedAtMs: number }>();
  const standings = new Map<string, { weekKey: string; gameKey: string; userId: string; username: string; bestScore: number; totalScore: number; totalCoins: number; runsCount: number }>();

  const skey = (wk: string, gk: string, uid: string) => `${wk}:${gk}:${uid}`;

  return {
    async startRun(userId, gameKey) {
      const now = nowProvider();
      const weekKey = getIsoWeekKey(now);
      const id = crypto.randomUUID();
      sessions.set(id, { id, userId, gameKey, weekKey, status: 'ACTIVE', startedAtMs: now.getTime() });
      const runToken = signRunToken({ runId: id, userId, gameKey, weekKey, startedAtMs: now.getTime() });
      return { runId: id, runToken, weekKey, startedAt: now.toISOString() };
    },
    async finishRun(userId, input) {
      const tc = verifyRunToken(input.runToken, { runId: input.runId, userId, gameKey: input.gameKey });
      if (!tc.ok) throw new PlayIntegrityError(tc.reason);
      const sess = sessions.get(input.runId);
      if (!sess || sess.userId !== userId || sess.gameKey !== input.gameKey) throw new PlayIntegrityError('Session mismatch');
      if (sess.status !== 'ACTIVE') throw new PlayIntegrityError('Replay rejected');
      const serverElapsedMs = nowProvider().getTime() - sess.startedAtMs;
      const check = validateRunIntegrity({ ...input, serverElapsedMs });
      if (!check.ok) throw new PlayIntegrityError(check.reason);
      sess.status = 'FINISHED';

      const prevGame = standings.get(skey(sess.weekKey, input.gameKey, userId));
      const prevBest = prevGame?.bestScore ?? 0;
      const nextBest = Math.max(prevBest, input.score);
      const delta = Math.max(0, nextBest - prevBest);
      standings.set(skey(sess.weekKey, input.gameKey, userId), {
        weekKey: sess.weekKey,
        gameKey: input.gameKey,
        userId,
        username: input.username ?? `player_${userId.slice(0, 4)}`,
        bestScore: nextBest,
        totalScore: (prevGame?.totalScore ?? 0) + input.score,
        totalCoins: (prevGame?.totalCoins ?? 0) + input.coins,
        runsCount: (prevGame?.runsCount ?? 0) + 1,
      });

      const prevAll = standings.get(skey(sess.weekKey, 'OVERALL', userId));
      standings.set(skey(sess.weekKey, 'OVERALL', userId), {
        weekKey: sess.weekKey,
        gameKey: 'OVERALL',
        userId,
        username: input.username ?? `player_${userId.slice(0, 4)}`,
        bestScore: (prevAll?.bestScore ?? 0) + delta,
        totalScore: (prevAll?.totalScore ?? 0) + input.score,
        totalCoins: (prevAll?.totalCoins ?? 0) + input.coins,
        runsCount: (prevAll?.runsCount ?? 0) + 1,
      });

      const peers = [...standings.values()].filter((s) => s.weekKey === sess.weekKey && s.gameKey === input.gameKey);
      const higher = peers.filter((p) => p.bestScore > nextBest).length;
      return {
        runId: input.runId,
        weekKey: sess.weekKey,
        score: input.score,
        coins: input.coins,
        distance: input.distance,
        maxMultiplier: input.maxMultiplier,
        personalBest: nextBest,
        isNewBest: input.score > prevBest,
        weeklyRank: higher + 1,
        tier: computePlayTier(nextBest),
        nextResetAt: getNextWeeklyResetIso(nowProvider()),
      };
    },
    async getLeaderboard(userId, gameKey: PlayLeaderboardGameKey, requestedWeek) {
      const now = nowProvider();
      const wk = requestedWeek ?? getIsoWeekKey(now);
      const prevWk = getPreviousIsoWeekKey(now);
      const toViews = (w: string): PlayStandingView[] =>
        [...standings.values()]
          .filter((s) => s.weekKey === w && s.gameKey === gameKey)
          .sort((a, b) => b.bestScore - a.bestScore || a.userId.localeCompare(b.userId))
          .map((s, idx) => ({
            rank: idx + 1,
            userId: s.userId,
            username: s.username,
            displayName: s.username,
            avatarUrl: null,
            bestScore: s.bestScore,
            totalScore: s.totalScore,
            totalCoins: s.totalCoins,
            runsCount: s.runsCount,
            tier: computePlayTier(s.bestScore),
          }));
      const items = toViews(wk);
      return {
        weekKey: wk,
        gameKey,
        nextResetAt: getNextWeeklyResetIso(now),
        items,
        myStanding: items.find((i) => i.userId === userId) ?? null,
        lastWeekChampions: toViews(prevWk).slice(0, 3),
      };
    },
    async getMyHubStats(userId) {
      const wk = getIsoWeekKey(nowProvider());
      const out: Record<string, { bestScore: number; rank: number | null; runsCount: number; tier: ReturnType<typeof computePlayTier> }> = {};
      for (const s of standings.values()) {
        if (s.weekKey === wk && s.userId === userId && s.gameKey !== 'OVERALL') {
          out[s.gameKey] = { bestScore: s.bestScore, rank: 1, runsCount: s.runsCount, tier: computePlayTier(s.bestScore) };
        }
      }
      return { weekKey: wk, nextResetAt: getNextWeeklyResetIso(nowProvider()), myStatsByGame: out };
    },
    createRoom: async () => { throw new Error('unused'); },
    joinRoomByCode: async () => { throw new Error('unused'); },
    listPendingInvites: async () => [],
    respondInvite: async () => ({ status: 'DECLINED' }),
    matchmake: async () => { throw new Error('unused'); },
  };
}

describe('Play World: anti-cheat run tokens, 2-account leaderboards, weekly rollover & per-game presence', () => {
  it('computes ISO week rollover cleanly across Sunday->Monday UTC boundary', () => {
    const sunLate = new Date('2026-12-06T23:59:59.000Z');
    const monStart = new Date('2026-12-07T00:00:00.000Z');
    expect(getIsoWeekKey(sunLate)).toBe('2026-W49');
    expect(getIsoWeekKey(monStart)).toBe('2026-W50');
    expect(getPreviousIsoWeekKey(monStart)).toBe('2026-W49');
    expect(getNextWeeklyResetIso(sunLate)).toBe('2026-12-07T00:00:00.000Z');
  });

  it('validates per-game physics bounds across all 4 games and rejects forged tokens or wall-clock cheats', () => {
    expect(validateRunIntegrity({ gameKey: 'NEON_RAIL_RUSH', score: 8_400, coins: 110, distance: 1_200, maxMultiplier: 4, durationMs: 45_000, serverElapsedMs: 46_000 }).ok).toBe(true);
    expect(validateRunIntegrity({ gameKey: 'NEON_RAIL_RUSH', score: 999_000, coins: 50, distance: 200, maxMultiplier: 2, durationMs: 5_000, serverElapsedMs: 5_200 }).ok).toBe(false);
    expect(validateRunIntegrity({ gameKey: 'APEX_TOWER_3D', score: 2_800, coins: 18, distance: 12, maxMultiplier: 4, durationMs: 14_000, serverElapsedMs: 14_500 }).ok).toBe(true);
    expect(validateRunIntegrity({ gameKey: 'APEX_TOWER_3D', score: 90_000, coins: 10, distance: 5, maxMultiplier: 2, durationMs: 8_000, serverElapsedMs: 8_200 }).ok).toBe(false);
    expect(validateRunIntegrity({ gameKey: 'VOID_STRIKERS', score: 4_500, coins: 40, distance: 3, maxMultiplier: 2, durationMs: 30_000, serverElapsedMs: 31_000 }).ok).toBe(true);
    expect(validateRunIntegrity({ gameKey: 'PRISM_BREAKER', score: 6_200, coins: 60, distance: 2, maxMultiplier: 4, durationMs: 40_000, serverElapsedMs: 41_000 }).ok).toBe(true);
    // Wall-clock cheat: claims 60s run only 1.2s after server started session
    expect(validateRunIntegrity({ gameKey: 'NEON_RAIL_RUSH', score: 12_000, coins: 90, distance: 1_100, maxMultiplier: 3, durationMs: 60_000, serverElapsedMs: 1_200 }).ok).toBe(false);

    const tok = signRunToken({ runId: 'r1', userId: U1, gameKey: 'NEON_RAIL_RUSH', weekKey: '2026-W49', startedAtMs: 1000 });
    expect(verifyRunToken(tok, { runId: 'r1', userId: U1, gameKey: 'NEON_RAIL_RUSH' }).ok).toBe(true);
    expect(verifyRunToken(`${tok}tamper`, { runId: 'r1', userId: U1, gameKey: 'NEON_RAIL_RUSH' }).ok).toBe(false);
    expect(verifyRunToken(tok, { runId: 'r1', userId: U2, gameKey: 'NEON_RAIL_RUSH' }).ok).toBe(false);
  });

  it('runs 2-account end-to-end leaderboard across games, blocks fake/replayed scores, and rolls over weekly keeping champions', async () => {
    let clock = new Date('2026-12-06T23:50:00.000Z'); // Week 49
    const repo = createMemoryPlayRepo(() => clock);
    const presence = new PlayPresenceManager();
    const app = buildApp({ repository: stubGameRepo, playWorld: repo, presence });

    // Account 1 plays Neon Rail Rush (25s real elapsed time)
    const s1 = (await app.inject({ method: 'POST', url: '/v1/play/runs/start', headers: { 'x-genx-user-id': U1 }, payload: { gameKey: 'NEON_RAIL_RUSH' } })).json();
    clock = new Date(clock.getTime() + 25_000);
    const f1 = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U1 },
      payload: { runId: s1.runId, runToken: s1.runToken, gameKey: 'NEON_RAIL_RUSH', score: 6_500, coins: 70, distance: 720, maxMultiplier: 3, durationMs: 25_000, idempotencyKey: crypto.randomUUID(), username: 'player_one' },
    });
    expect(f1.statusCode).toBe(200);
    expect(f1.json().weeklyRank).toBe(1);

    // Replay attack using same runId & token MUST be rejected (422)
    const replay = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U1 },
      payload: { runId: s1.runId, runToken: s1.runToken, gameKey: 'NEON_RAIL_RUSH', score: 6_500, coins: 70, distance: 720, maxMultiplier: 3, durationMs: 25_000, idempotencyKey: crypto.randomUUID(), username: 'player_one' },
    });
    expect(replay.statusCode).toBe(422);

    // Account 2 tries submitting forged score without valid token -> rejected (422)
    const s2 = (await app.inject({ method: 'POST', url: '/v1/play/runs/start', headers: { 'x-genx-user-id': U2 }, payload: { gameKey: 'NEON_RAIL_RUSH' } })).json();
    clock = new Date(clock.getTime() + 30_000);
    const forged = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U2 },
      payload: { runId: s2.runId, runToken: `${s2.runToken}x`, gameKey: 'NEON_RAIL_RUSH', score: 9_000, coins: 80, distance: 800, maxMultiplier: 3, durationMs: 30_000, idempotencyKey: crypto.randomUUID(), username: 'player_two' },
    });
    expect(forged.statusCode).toBe(422);

    // Account 2 tries impossible score with valid token -> rejected (422)
    const impossible = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U2 },
      payload: { runId: s2.runId, runToken: s2.runToken, gameKey: 'NEON_RAIL_RUSH', score: 2_000_000, coins: 80, distance: 800, maxMultiplier: 3, durationMs: 30_000, idempotencyKey: crypto.randomUUID(), username: 'player_two' },
    });
    expect(impossible.statusCode).toBe(422);

    // Account 1 plays again with a LOWER score (2,000 < 6,500) -> Personal Best MUST NOT drop!
    const s1Low = (await app.inject({ method: 'POST', url: '/v1/play/runs/start', headers: { 'x-genx-user-id': U1 }, payload: { gameKey: 'NEON_RAIL_RUSH' } })).json();
    clock = new Date(clock.getTime() + 15_000);
    const f1Low = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U1 },
      payload: { runId: s1Low.runId, runToken: s1Low.runToken, gameKey: 'NEON_RAIL_RUSH', score: 2_000, coins: 20, distance: 260, maxMultiplier: 2, durationMs: 15_000, idempotencyKey: crypto.randomUUID(), username: 'player_one' },
    });
    expect(f1Low.statusCode).toBe(200);
    expect(f1Low.json().personalBest).toBe(6_500);
    expect(f1Low.json().isNewBest).toBe(false);

    // Account 2 submits legitimate winning Neon Rail Rush + Apex Tower runs -> takes #1 OVERALL
    const f2 = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U2 },
      payload: { runId: s2.runId, runToken: s2.runToken, gameKey: 'NEON_RAIL_RUSH', score: 8_200, coins: 95, distance: 910, maxMultiplier: 4, durationMs: 30_000, idempotencyKey: crypto.randomUUID(), username: 'player_two' },
    });
    expect(f2.statusCode).toBe(200);
    expect(f2.json().weeklyRank).toBe(1);

    // Account 1 plays again and BEATS Account 2 (12,500 > 8,200) -> reclaims #1 on Neon Rail Rush visible to BOTH users!
    const s1Beat = (await app.inject({ method: 'POST', url: '/v1/play/runs/start', headers: { 'x-genx-user-id': U1 }, payload: { gameKey: 'NEON_RAIL_RUSH' } })).json();
    clock = new Date(clock.getTime() + 35_000);
    const f1Beat = await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U1 },
      payload: { runId: s1Beat.runId, runToken: s1Beat.runToken, gameKey: 'NEON_RAIL_RUSH', score: 12_500, coins: 120, distance: 1_200, maxMultiplier: 5, durationMs: 35_000, idempotencyKey: crypto.randomUUID(), username: 'player_one' },
    });
    expect(f1Beat.statusCode).toBe(200);
    expect(f1Beat.json().personalBest).toBe(12_500);
    expect(f1Beat.json().isNewBest).toBe(true);
    expect(f1Beat.json().weeklyRank).toBe(1);

    const railLbSeenByU2 = (await app.inject({ method: 'GET', url: '/v1/play/leaderboard?gameKey=NEON_RAIL_RUSH', headers: { 'x-genx-user-id': U2 } })).json();
    expect(railLbSeenByU2.items.map((x: { username: string; bestScore: number }) => [x.username, x.bestScore])).toEqual([
      ['player_one', 12_500],
      ['player_two', 8_200],
    ]);

    const s2b = (await app.inject({ method: 'POST', url: '/v1/play/runs/start', headers: { 'x-genx-user-id': U2 }, payload: { gameKey: 'APEX_TOWER_3D' } })).json();
    clock = new Date(clock.getTime() + 18_000);
    await app.inject({
      method: 'POST',
      url: '/v1/play/runs/finish',
      headers: { 'x-genx-user-id': U2 },
      payload: { runId: s2b.runId, runToken: s2b.runToken, gameKey: 'APEX_TOWER_3D', score: 2_600, coins: 20, distance: 14, maxMultiplier: 4, durationMs: 18_000, idempotencyKey: crypto.randomUUID(), username: 'player_two' },
    });

    const lbW49 = (await app.inject({ method: 'GET', url: '/v1/play/leaderboard?gameKey=OVERALL', headers: { 'x-genx-user-id': U1 } })).json();
    expect(lbW49.weekKey).toBe('2026-W49');
    expect(lbW49.items.map((x: { username: string; bestScore: number }) => [x.username, x.bestScore])).toEqual([
      ['player_one', 12_500],
      ['player_two', 10_800],
    ]);
    expect(lbW49.myStanding.rank).toBe(1);

    // Roll clock forward into Monday 2026-W50 -> fresh empty leaderboard, W49 champions preserved!
    clock = new Date('2026-12-07T00:05:00.000Z');
    const lbW50 = (await app.inject({ method: 'GET', url: '/v1/play/leaderboard?gameKey=OVERALL', headers: { 'x-genx-user-id': U1 } })).json();
    expect(lbW50.weekKey).toBe('2026-W50');
    expect(lbW50.items).toHaveLength(0);
    expect(lbW50.lastWeekChampions.map((c: { username: string }) => c.username)).toEqual(['player_one', 'player_two']);
    await app.close();
  });

  it('tracks Play-only per-game presence counts, expires stale heartbeats, and removes on leave', async () => {
    const presence = new PlayPresenceManager();
    const limiter = new PlayRateLimiter(2, 10_000);
    expect(limiter.allow(U1, 1000)).toBe(true);
    expect(limiter.allow(U1, 2000)).toBe(true);
    expect(limiter.allow(U1, 3000)).toBe(false);

    const t0 = 1_700_000_000_000;
    const h1 = await presence.heartbeat(U1, { realm: 'ONLINE', gameKey: 'NEON_RAIL_RUSH', activity: 'Playing Neon Rail Rush', username: 'u1' }, t0);
    expect(h1.onlineCount).toBe(1);
    expect(h1.countsByGame).toEqual({ NEON_RAIL_RUSH: 1 });

    const h2 = await presence.heartbeat(U2, { realm: 'ONLINE', gameKey: 'VOID_STRIKERS', activity: 'Playing Void Strikers', username: 'u2' }, t0 + 1000);
    expect(h2.onlineCount).toBe(2);
    expect(h2.countsByGame).toEqual({ NEON_RAIL_RUSH: 1, VOID_STRIKERS: 1 });

    await presence.leave(U1);
    const afterLeave = await presence.listOnline(t0 + 2000);
    expect(afterLeave.onlineCount).toBe(1);
    expect(afterLeave.countsByGame).toEqual({ VOID_STRIKERS: 1 });

    // After 45s TTL passes, U2 expires automatically
    const afterExpiry = await presence.listOnline(t0 + 60_000);
    expect(afterExpiry.onlineCount).toBe(0);
    expect(afterExpiry.countsByGame).toEqual({});
  });
});
