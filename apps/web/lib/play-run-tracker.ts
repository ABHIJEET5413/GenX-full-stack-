import { playApi, type OnlineGameKey, type PlayRunFinishDto, type PlayRunStartDto } from './play-api';

export interface PlayUserMeta {
  username?: string | undefined;
  displayName?: string | undefined;
  avatarUrl?: string | null | undefined;
}

export interface SubmittedRunOutcome {
  summary: PlayRunFinishDto | null;
  personalBest: number;
  isNewBest: boolean;
  saveError: string | null;
}

function getClientIsoWeekKey(): string {
  const now = new Date();
  const utc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function bestStorageKey(gameKey: OnlineGameKey, userId?: string): string {
  return `genx:play:best:${getClientIsoWeekKey()}:${userId ?? 'anon'}:${gameKey}`;
}

export function loadLocalWeeklyBest(gameKey: OnlineGameKey, userId?: string, serverBest = 0): number {
  if (typeof window === 'undefined') return serverBest;
  try {
    const raw = window.localStorage.getItem(bestStorageKey(gameKey, userId));
    const local = raw ? Number.parseInt(raw, 10) : 0;
    const best = Math.max(serverBest, Number.isFinite(local) ? local : 0);
    if (best > 0) window.localStorage.setItem(bestStorageKey(gameKey, userId), String(best));
    return best;
  } catch {
    return serverBest;
  }
}

export function saveLocalWeeklyBest(gameKey: OnlineGameKey, score: number, userId?: string): number {
  const prev = loadLocalWeeklyBest(gameKey, userId, 0);
  const next = Math.max(prev, Math.floor(score));
  if (typeof window !== 'undefined' && next > 0) {
    try {
      window.localStorage.setItem(bestStorageKey(gameKey, userId), String(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

/**
 * Awaits the active server startRun promise (so short runs never drop their token),
 * submits the run with automatic 1-retry resilience on transient gateway/cold-start errors,
 * and guarantees monotonic Personal Best (never overwritten by a lower latest score).
 */
export async function finalizePlayRun(params: {
  gameKey: OnlineGameKey;
  userId?: string | undefined;
  previousBest: number;
  startPromise: Promise<PlayRunStartDto | null> | null;
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  durationMs: number;
  userMeta: PlayUserMeta;
}): Promise<SubmittedRunOutcome> {
  const prevBest = loadLocalWeeklyBest(params.gameKey, params.userId, params.previousBest);
  const cleanScore = Math.max(0, Math.floor(params.score));
  const localBest = saveLocalWeeklyBest(params.gameKey, Math.max(prevBest, cleanScore), params.userId);
  const localIsNewBest = cleanScore > prevBest;

  let sess: PlayRunStartDto | null = null;
  try {
    sess = params.startPromise ? await params.startPromise : null;
  } catch {
    sess = null;
  }
  if (!sess) {
    return {
      summary: null,
      personalBest: localBest,
      isNewBest: localIsNewBest,
      saveError: 'Could not reach ranking server to start session — retry to rank!',
    };
  }

  const cleanUsername = params.userMeta.username?.trim().slice(0, 40) || undefined;
  const cleanDisplayName = params.userMeta.displayName?.trim().slice(0, 80) || undefined;
  const rawAvatar = params.userMeta.avatarUrl;
  const cleanAvatarUrl =
    rawAvatar === null
      ? null
      : typeof rawAvatar === 'string' && rawAvatar.trim().length <= 512
        ? rawAvatar.trim()
        : undefined;

  const payload = {
    runId: sess.runId,
    // Server-issued runId is already a valid UUID v4 and stays identical across retries.
    idempotencyKey: sess.runId,
    ...(sess.runToken ? { runToken: sess.runToken } : {}),
    gameKey: params.gameKey,
    score: Math.min(5_000_000, cleanScore),
    coins: Math.min(250_000, Math.max(0, Math.floor(params.coins))),
    distance: Math.min(500_000, Math.max(0, Math.floor(params.distance))),
    maxMultiplier: Math.min(20, Math.max(1, Math.floor(params.maxMultiplier))),
    durationMs: Math.min(7_200_000, Math.max(800, Math.round(params.durationMs))),
    ...(cleanUsername ? { username: cleanUsername } : {}),
    ...(cleanDisplayName ? { displayName: cleanDisplayName } : {}),
    ...(cleanAvatarUrl !== undefined ? { avatarUrl: cleanAvatarUrl } : {}),
  };

  let lastErr: string | null = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const saved = await playApi.finishRun(payload);
      const trueBest = saveLocalWeeklyBest(params.gameKey, Math.max(localBest, saved.personalBest), params.userId);
      return {
        summary: { ...saved, personalBest: trueBest },
        personalBest: trueBest,
        isNewBest: saved.isNewBest || localIsNewBest,
        saveError: null,
      };
    } catch (err) {
      lastErr = err instanceof Error ? err.message : 'Could not save score to Weekly Rankings';
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 850));
      }
    }
  }

  return {
    summary: null,
    personalBest: localBest,
    isNewBest: localIsNewBest,
    saveError: lastErr,
  };
}
