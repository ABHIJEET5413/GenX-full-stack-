import { describe, expect, it, vi, afterEach } from 'vitest';
import { playApi, type PlayRunFinishDto } from './play-api';
import { finalizePlayRun } from './play-run-tracker';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertValidFinishPayload(body: Parameters<typeof playApi.finishRun>[0]): void {
  expect(body.runId).toMatch(UUID_RE);
  expect(body.idempotencyKey).toMatch(UUID_RE);
  expect(Number.isInteger(body.score) && body.score >= 0 && body.score <= 5_000_000).toBe(true);
  expect(Number.isInteger(body.coins) && body.coins >= 0 && body.coins <= 250_000).toBe(true);
  expect(Number.isInteger(body.distance) && body.distance >= 0 && body.distance <= 500_000).toBe(true);
  expect(Number.isInteger(body.maxMultiplier) && body.maxMultiplier >= 1 && body.maxMultiplier <= 20).toBe(true);
  expect(Number.isInteger(body.durationMs) && body.durationMs >= 500 && body.durationMs <= 7_200_000).toBe(true);
  if (body.username !== undefined) {
    expect(body.username.trim().length).toBeGreaterThanOrEqual(1);
    expect(body.username.length).toBeLessThanOrEqual(40);
  }
  if (body.displayName !== undefined) {
    expect(body.displayName.trim().length).toBeGreaterThanOrEqual(1);
    expect(body.displayName.length).toBeLessThanOrEqual(80);
  }
}

describe('finalizePlayRun contract & monotonic personal best', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends a valid UUID idempotencyKey and bounded payload, and retries idempotently', async () => {
    const runId = '11111111-2222-4333-8444-555555555555';
    const captured: unknown[] = [];
    const finishSpy = vi.spyOn(playApi, 'finishRun').mockImplementation(async (body) => {
      captured.push(body);
      assertValidFinishPayload(body);
      expect(body.idempotencyKey).toBe(runId);
      if (captured.length === 1) {
        throw new Error('Temporary cold-start timeout');
      }
      const dto: PlayRunFinishDto = {
        runId,
        weekKey: '2026-W49',
        score: body.score,
        coins: body.coins,
        distance: body.distance,
        maxMultiplier: body.maxMultiplier,
        personalBest: Math.max(18_909, body.score),
        isNewBest: true,
        weeklyRank: 1,
        tier: 'GOLD',
        nextResetAt: '2026-12-07T00:00:00.000Z',
      };
      return dto;
    });

    const outcome = await finalizePlayRun({
      gameKey: 'NEON_RAIL_RUSH',
      userId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      previousBest: 825,
      startPromise: Promise.resolve({
        runId,
        runToken: 'eyJydW5JZCI6IjEifQ.0123456789abcdef',
        weekKey: '2026-W49',
        startedAt: '2026-11-30T15:00:00.000Z',
      }),
      score: 18_909,
      coins: 298,
      distance: 1_136,
      maxMultiplier: 35,
      durationMs: 42_000,
      userMeta: { username: 'devil2', displayName: 'abhijeet', avatarUrl: null },
    });

    expect(finishSpy).toHaveBeenCalledTimes(2);
    expect(outcome.saveError).toBeNull();
    expect(outcome.personalBest).toBe(18_909);
    expect(outcome.summary?.weeklyRank).toBe(1);
    expect(outcome.isNewBest).toBe(true);
  });

  it('never overwrites a higher Personal Best when a later run scores lower and omits blank displayName', async () => {
    const runId = '66666666-7777-4888-8999-000000000000';
    vi.spyOn(playApi, 'finishRun').mockImplementation(async (body) => {
      assertValidFinishPayload(body);
      expect(body.displayName).toBeUndefined();
      return {
        runId,
        weekKey: '2026-W49',
        score: body.score,
        coins: body.coins,
        distance: body.distance,
        maxMultiplier: body.maxMultiplier,
        personalBest: 18_909,
        isNewBest: false,
        weeklyRank: 1,
        tier: 'GOLD',
        nextResetAt: '2026-12-07T00:00:00.000Z',
      };
    });

    const outcome = await finalizePlayRun({
      gameKey: 'NEON_RAIL_RUSH',
      userId: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee',
      previousBest: 18_909,
      startPromise: Promise.resolve({
        runId,
        runToken: 'eyJydW5JZCI6IjIifQ.0123456789abcdef',
        weekKey: '2026-W49',
        startedAt: '2026-11-30T15:05:00.000Z',
      }),
      score: 1_200,
      coins: 15,
      distance: 180,
      maxMultiplier: 2,
      durationMs: 12_000,
      userMeta: { username: 'devil2', displayName: '   ', avatarUrl: null },
    });

    expect(outcome.saveError).toBeNull();
    expect(outcome.personalBest).toBe(18_909);
    expect(outcome.isNewBest).toBe(false);
  });
});
