import crypto from 'node:crypto';
import type { OnlineGameKey, PlayTier } from '@genx/shared-types';

/** Compute ISO-8601 week key (YYYY-Www) in UTC for concurrency-safe automatic weekly rollover. */
export function getIsoWeekKey(now: Date = new Date()): string {
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getPreviousIsoWeekKey(now: Date = new Date()): string {
  return getIsoWeekKey(new Date(now.getTime() - 7 * 86_400_000));
}

/** Next Monday 00:00:00.000 UTC — exact weekly leaderboard reset timestamp. */
export function getNextWeeklyResetIso(now: Date = new Date()): string {
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = utc.getUTCDay();
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  utc.setUTCDate(utc.getUTCDate() + daysUntilMonday);
  return utc.toISOString();
}

export function computePlayTier(score: number): PlayTier {
  if (score >= 100_000) return 'APEX';
  if (score >= 50_000) return 'DIAMOND';
  if (score >= 25_000) return 'PLATINUM';
  if (score >= 10_000) return 'GOLD';
  if (score >= 3_500) return 'SILVER';
  return 'BRONZE';
}

export interface SignedRunTokenPayload {
  runId: string;
  userId: string;
  gameKey: OnlineGameKey;
  weekKey: string;
  startedAtMs: number;
}

function getSigningSecret(): string {
  return process.env.PLAY_RUN_SIGNING_SECRET ?? process.env.JWT_SECRET ?? 'genx-play-dev-run-signing-secret-v2';
}

/** Issues an HMAC-SHA256 signed one-time run token bound to runId, userId, gameKey, weekKey & start time. */
export function signRunToken(payload: SignedRunTokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

/** Verifies HMAC signature with timing-safe comparison and validates bound session identity. */
export function verifyRunToken(
  token: string | undefined,
  expected: { runId: string; userId: string; gameKey: OnlineGameKey },
): { ok: true; payload: SignedRunTokenPayload } | { ok: false; reason: string } {
  if (!token || !token.includes('.')) {
    return { ok: false, reason: 'Missing or malformed signed run token' };
  }
  const [body, sig] = token.split('.', 2);
  if (!body || !sig) return { ok: false, reason: 'Malformed signed run token' };

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: 'Run token signature verification failed' };
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<SignedRunTokenPayload>;
    if (
      parsed.runId !== expected.runId ||
      parsed.userId !== expected.userId ||
      parsed.gameKey !== expected.gameKey ||
      typeof parsed.weekKey !== 'string' ||
      typeof parsed.startedAtMs !== 'number'
    ) {
      return { ok: false, reason: 'Run token identity mismatch' };
    }
    return { ok: true, payload: parsed as SignedRunTokenPayload };
  } catch {
    return { ok: false, reason: 'Unreadable run token payload' };
  }
}

export interface RunIntegrityInput {
  gameKey?: OnlineGameKey;
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  durationMs: number;
  serverElapsedMs?: number | undefined;
}

/**
 * Per-game server-authoritative physics & timing plausibility checks.
 * Rejects impossible scores, coin inflation, speed hacks, and forged run durations.
 */
export function validateRunIntegrity(input: RunIntegrityInput): { ok: true } | { ok: false; reason: string } {
  if (input.serverElapsedMs !== undefined) {
    if (input.serverElapsedMs < 400) {
      return { ok: false, reason: 'Run finished impossibly fast after session start' };
    }
    if (input.durationMs > input.serverElapsedMs + 12_000) {
      return { ok: false, reason: 'Claimed run duration exceeds actual server wall-clock elapsed time' };
    }
  }

  const effectiveMs =
    input.serverElapsedMs !== undefined ? Math.min(input.durationMs, input.serverElapsedMs + 6_000) : input.durationMs;
  const sec = Math.max(0.8, effectiveMs / 1000);
  const game = input.gameKey ?? 'NEON_RAIL_RUSH';

  if (game === 'APEX_TOWER_3D') {
    const maxFloors = Math.ceil(sec * 2.5) + 5;
    if (input.distance > maxFloors) return { ok: false, reason: 'Tower height exceeds drop cadence ceiling' };
    if (input.coins > input.distance + 5) return { ok: false, reason: 'Tower perfect count exceeds block count' };
    // Exact 1 point per placed block
    if (input.score > input.distance || input.score > maxFloors) {
      return { ok: false, reason: 'Tower score must equal placed block count (1 point per block)' };
    }
    return { ok: true };
  }

  if (game === 'VOID_STRIKERS') {
    const maxWaves = Math.ceil(sec * 0.55) + 4;
    if (input.distance > maxWaves) return { ok: false, reason: 'Wave count exceeds progression ceiling' };
    if (input.coins > sec * 10 + 45) return { ok: false, reason: 'Space coins exceed drop cap' };
    if (input.score > sec * 380 + 2_500) return { ok: false, reason: 'Shooter score exceeds DPS ceiling' };
    return { ok: true };
  }

  if (game === 'PRISM_BREAKER') {
    const maxStages = Math.ceil(sec * 0.45) + 4;
    if (input.distance > maxStages) return { ok: false, reason: 'Stage progression exceeds clear-speed limit' };
    if (input.coins > sec * 14 + 55) return { ok: false, reason: 'Breaker coins exceed brick yield cap' };
    if (input.score > sec * 420 + 2_500) return { ok: false, reason: 'Breaker score exceeds combo ceiling' };
    return { ok: true };
  }

  // NEON_RAIL_RUSH
  if (input.maxMultiplier > 20) {
    return { ok: false, reason: 'Multiplier exceeds game rule maximum (20x)' };
  }
  const maxPlausibleDistance = sec * 68 + 160;
  if (input.distance > maxPlausibleDistance) {
    return { ok: false, reason: 'Run distance exceeds physical speed limit' };
  }
  const maxPlausibleCoins = sec * 18 + 80;
  if (input.coins > maxPlausibleCoins) {
    return { ok: false, reason: 'Collected coins exceed spawn cap' };
  }
  const maxPlausibleScore = sec * 290 * Math.max(1, input.maxMultiplier) + input.coins * 50 + 2_500;
  if (input.score > maxPlausibleScore) {
    return { ok: false, reason: 'Score exceeds plausible game physics ceiling' };
  }
  return { ok: true };
}
