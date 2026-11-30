import { describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { PlayPresenceManager } from './play-presence-store.js';
import { computePlayTier, getIsoWeekKey, getNextWeeklyResetIso, validateRunIntegrity } from './play-week.js';
import type { GameRepository } from './repository.js';

const U1 = '11111111-1111-4111-8111-111111111111';
const U2 = '22222222-2222-4222-8222-222222222222';

const stubGameRepo = {
  isReady: async () => true,
} as unknown as GameRepository;

describe('Play World: weekly rollover, anti-cheat, and Play-isolated presence', () => {
  it('computes ISO week keys, next Monday UTC reset, and rank tiers accurately', () => {
    const mon = new Date('2026-11-30T10:00:00.000Z');
    expect(getIsoWeekKey(mon)).toBe('2026-W49');
    expect(getNextWeeklyResetIso(mon)).toBe('2026-12-07T00:00:00.000Z');
    expect(computePlayTier(1_200)).toBe('BRONZE');
    expect(computePlayTier(12_000)).toBe('GOLD');
    expect(computePlayTier(115_000)).toBe('APEX');
  });

  it('rejects physically impossible runner scores while accepting genuine runs', () => {
    expect(validateRunIntegrity({ score: 8_400, coins: 110, distance: 1_200, maxMultiplier: 4, durationMs: 45_000 }).ok).toBe(true);
    const cheat = validateRunIntegrity({ score: 999_000, coins: 50, distance: 200, maxMultiplier: 2, durationMs: 5_000 });
    expect(cheat.ok).toBe(false);
  });

  it('tracks Play-only online presence independently and removes users immediately on leave', async () => {
    const presence = new PlayPresenceManager();
    const app = buildApp({ repository: stubGameRepo, presence });

    const before = await app.inject({ method: 'GET', url: '/v1/play/presence/online', headers: { 'x-genx-user-id': U1 } });
    expect(before.statusCode).toBe(200);
    expect(before.json().onlineCount).toBe(0);

    const enter = await app.inject({
      method: 'POST',
      url: '/v1/play/presence/heartbeat',
      headers: { 'x-genx-user-id': U1 },
      payload: { realm: 'ONLINE', activity: 'Playing Neon Rail Rush', username: 'devil2' },
    });
    expect(enter.statusCode).toBe(200);
    expect(enter.json().onlineCount).toBe(1);
    expect(enter.json().onlineUsers[0].username).toBe('devil2');

    // Second user NOT in Play never appears
    const check = await app.inject({ method: 'GET', url: '/v1/play/presence/online', headers: { 'x-genx-user-id': U2 } });
    expect(check.json().onlineUsers.map((u: { userId: string }) => u.userId)).toEqual([U1]);

    // Leaving /play clears presence immediately
    const leave = await app.inject({ method: 'POST', url: '/v1/play/presence/leave', headers: { 'x-genx-user-id': U1 } });
    expect(leave.statusCode).toBe(200);
    const after = await app.inject({ method: 'GET', url: '/v1/play/presence/online', headers: { 'x-genx-user-id': U2 } });
    expect(after.json().onlineCount).toBe(0);
    await app.close();
  });
});
