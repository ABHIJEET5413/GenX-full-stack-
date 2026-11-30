import type { PlayTier } from '@genx/shared-types';

/** Compute ISO-8601 week key (YYYY-Www) in UTC for automatic weekly leaderboard rollover. */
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
  const day = utc.getUTCDay(); // 0=Sun..6=Sat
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

export interface RunIntegrityInput {
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  durationMs: number;
}

/** Basic server-side physics sanity validation to block impossible scores. */
export function validateRunIntegrity(input: RunIntegrityInput): { ok: true } | { ok: false; reason: string } {
  const sec = Math.max(1, input.durationMs / 1000);
  const maxPlausibleDistance = sec * 85 + 250;
  if (input.distance > maxPlausibleDistance) {
    return { ok: false, reason: 'Run distance exceeds physical speed limit' };
  }
  const maxPlausibleCoins = sec * 18 + 80;
  if (input.coins > maxPlausibleCoins) {
    return { ok: false, reason: 'Collected coins exceed spawn cap' };
  }
  const maxPlausibleScore = sec * 320 * Math.max(1, input.maxMultiplier) + input.coins * 50 + 2_500;
  if (input.score > maxPlausibleScore) {
    return { ok: false, reason: 'Score exceeds plausible game physics ceiling' };
  }
  return { ok: true };
}
