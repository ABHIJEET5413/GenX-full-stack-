export type PlayRealm = 'HUB' | 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
export type OnlineGameKey = 'NEON_RAIL_RUSH' | 'APEX_TOWER_3D' | 'VOID_STRIKERS' | 'PRISM_BREAKER';
export type PlayLeaderboardKey = 'OVERALL' | OnlineGameKey;
export type PlayGameKey =
  | PlayLeaderboardKey
  | 'COUPLE_SPARK'
  | 'COUPLE_TRUTH_DARE'
  | 'COUPLE_AFTER_DARK'
  | 'COUPLE_SPICY_WYR';
export type PlayTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM' | 'DIAMOND' | 'APEX';

export interface PlayOnlinePlayerDto {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  realm: PlayRealm;
  gameKey?: string;
  activity: string;
  lastSeenAt: string;
}

export interface PlayPresenceResponse {
  onlineCount: number;
  countsByGame?: Record<string, number>;
  onlineUsers: PlayOnlinePlayerDto[];
}

export interface PlayStandingDto {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bestScore: number;
  totalScore: number;
  totalCoins: number;
  runsCount: number;
  tier: PlayTier;
}

export interface PlayLeaderboardResponse {
  weekKey: string;
  gameKey: PlayLeaderboardKey;
  nextResetAt: string;
  items: PlayStandingDto[];
  nextCursor?: string;
  myStanding: PlayStandingDto | null;
  lastWeekChampions: PlayStandingDto[];
}

export interface PlayRunStartDto {
  runId: string;
  runToken?: string;
  weekKey: string;
  startedAt: string;
}

export interface PlayRunFinishDto {
  runId: string;
  weekKey: string;
  score: number;
  coins: number;
  distance: number;
  maxMultiplier: number;
  personalBest: number;
  isNewBest: boolean;
  weeklyRank: number;
  tier: PlayTier;
  nextResetAt: string;
}

export interface PlayHubGameStatDto {
  bestScore: number;
  rank: number | null;
  runsCount: number;
  tier: PlayTier;
}

export interface PlayHubSummaryDto {
  weekKey: string;
  nextResetAt: string;
  onlineCount: number;
  countsByGame: Record<string, number>;
  myStatsByGame: Record<string, PlayHubGameStatDto>;
}

export interface PlayRoomDto {
  id: string;
  code: string;
  realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
  gameKey: PlayGameKey;
  hostUserId: string;
  guestUserId: string | null;
  status: string;
  createdAt: string;
}

export interface PlayInviteDto {
  id: string;
  roomId: string;
  roomCode: string;
  fromUserId: string;
  fromUsername: string;
  realm: string;
  gameKey: PlayGameKey;
  status: string;
  createdAt: string;
}

const gatewayBase = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');

export type PlayBackendStatus = 'checking' | 'waking' | 'ready' | 'offline';
export type PlayWakeupResponse = { ready: boolean; waking: boolean; elapsedMs: number };

const COLD_START_STATUSES = new Set([502, 503, 504]);
const COLD_START_CODES = new Set([
  'GAME_SERVICE_UNAVAILABLE',
  'SECONDARY_UPSTREAM_UNAVAILABLE',
  'UPSTREAM_TIMEOUT',
  'GATEWAY_TIMEOUT',
]);

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

let lastPrewarmAtMs = 0;

/** Silently nudges Render's secondary backend awake on Play / Watch Together hover or focus. */
export function triggerPlayPrewarm(): void {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (now - lastPrewarmAtMs < 45_000) return;
  lastPrewarmAtMs = now;
  void fetch(`${gatewayBase()}/v1/play/wakeup`, {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  }).catch(() => undefined);
}

async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  options?: { retryColdStart?: boolean; retryDelaysMs?: readonly number[] },
): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
  };
  const isGet = !init.method || init.method.toUpperCase() === 'GET';
  const delays = options?.retryColdStart ?? isGet ? (options?.retryDelaysMs ?? [2_000, 3_500]) : [];

  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    try {
      const res = await fetch(`${gatewayBase()}${path}`, {
        ...init,
        headers,
        credentials: 'include',
      });
      const text = await res.text();
      let data: unknown = undefined;
      if (text) {
        try {
          data = JSON.parse(text) as unknown;
        } catch {
          data = undefined;
        }
      }
      if (res.ok) return data as T;
      const err = (data ?? {}) as { code?: string; message?: string };
      const code = err.code ?? `PLAY_REQUEST_${res.status}`;
      const coldStart = COLD_START_STATUSES.has(res.status) || COLD_START_CODES.has(code);
      if (coldStart && attempt < delays.length) {
        await sleep(delays[attempt]!);
        continue;
      }
      throw Object.assign(new Error(err.message || code), {
        status: res.status,
        code,
        isColdStart: coldStart,
      });
    } catch (error) {
      const isTagged = typeof error === 'object' && error !== null && 'status' in error;
      if (!isTagged && attempt < delays.length) {
        await sleep(delays[attempt]!);
        continue;
      }
      throw error;
    }
  }
  throw Object.assign(new Error('GAME_SERVICE_UNAVAILABLE'), { status: 503, code: 'GAME_SERVICE_UNAVAILABLE', isColdStart: true });
}

/**
 * Triggers Render's secondary backend (`genx-services-extra`) to wake up and polls
 * `/v1/play/wakeup` until ready so Play hub & Weekly Rankings populate automatically.
 */
export async function ensurePlayBackendReady(options?: {
  onStatus?: (status: PlayBackendStatus, elapsedSec: number) => void;
  signal?: AbortSignal;
  pollIntervalMs?: number;
  maxWaitMs?: number;
}): Promise<boolean> {
  const pollIntervalMs = options?.pollIntervalMs ?? 2_500;
  const maxWaitMs = options?.maxWaitMs ?? 95_000;
  const startedAt = Date.now();
  options?.onStatus?.('checking', 0);

  while (!options?.signal?.aborted) {
    const res = await playApi.wakeup();
    if (options?.signal?.aborted) return false;
    if (res.ready) {
      options?.onStatus?.('ready', Math.floor((Date.now() - startedAt) / 1000));
      return true;
    }
    const localElapsedMs = Date.now() - startedAt;
    const displaySec = Math.max(1, Math.floor(Math.max(res.elapsedMs, localElapsedMs) / 1000));
    if (localElapsedMs >= maxWaitMs) {
      options?.onStatus?.('offline', displaySec);
      return false;
    }
    options?.onStatus?.('waking', displaySec);
    await sleep(pollIntervalMs);
  }
  return false;
}

function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000';
}

export const playApi = {
  async wakeup(): Promise<PlayWakeupResponse> {
    try {
      const res = await fetch(`${gatewayBase()}/v1/play/wakeup`, {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      if (!res.ok) return { ready: false, waking: true, elapsedMs: 0 };
      const text = await res.text();
      if (!text) return { ready: false, waking: true, elapsedMs: 0 };
      const parsed = JSON.parse(text) as Partial<PlayWakeupResponse>;
      return {
        ready: parsed.ready === true,
        waking: parsed.waking !== false && parsed.ready !== true,
        elapsedMs: typeof parsed.elapsedMs === 'number' ? parsed.elapsedMs : 0,
      };
    } catch {
      return { ready: false, waking: true, elapsedMs: 0 };
    }
  },

  heartbeat(body: {
    realm: PlayRealm;
    gameKey?: string;
    activity: string;
    username?: string;
    displayName?: string;
    avatarUrl?: string | null;
  }): Promise<PlayPresenceResponse> {
    return apiFetch<PlayPresenceResponse>('/v1/play/presence/heartbeat', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },

  leave(): Promise<{ ok: boolean }> {
    return apiFetch<{ ok: boolean }>('/v1/play/presence/leave', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  },

  leaveBeacon(): void {
    if (typeof window === 'undefined') return;
    const url = `${gatewayBase()}/v1/play/presence/leave`;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon(url, new Blob(['{}'], { type: 'application/json' }));
        return;
      }
      void fetch(url, {
        method: 'POST',
        credentials: 'include',
        keepalive: true,
        headers: { 'content-type': 'application/json' },
        body: '{}',
      });
    } catch {
      // Ignore unload beacon failures
    }
  },

  getHubSummary(): Promise<PlayHubSummaryDto> {
    return apiFetch<PlayHubSummaryDto>('/v1/play/hub/summary');
  },

  listOnline(): Promise<PlayPresenceResponse> {
    return apiFetch<PlayPresenceResponse>('/v1/play/presence/online');
  },

  startRun(gameKey: OnlineGameKey = 'NEON_RAIL_RUSH'): Promise<PlayRunStartDto> {
    return apiFetch<PlayRunStartDto>('/v1/play/runs/start', {
      method: 'POST',
      body: JSON.stringify({ gameKey }),
    });
  },

  finishRun(body: {
    runId: string;
    runToken?: string;
    idempotencyKey?: string;
    gameKey: OnlineGameKey;
    score: number;
    coins: number;
    distance: number;
    maxMultiplier: number;
    durationMs: number;
    username?: string;
    displayName?: string;
    avatarUrl?: string | null;
  }): Promise<PlayRunFinishDto> {
    return apiFetch<PlayRunFinishDto>('/v1/play/runs/finish', {
      method: 'POST',
      body: JSON.stringify({ ...body, idempotencyKey: body.idempotencyKey ?? newIdempotencyKey() }),
    });
  },

  leaderboard(
    gameKey: PlayLeaderboardKey = 'OVERALL',
    cursor?: string,
    limit = 20,
    retryDelaysMs?: readonly number[],
  ): Promise<PlayLeaderboardResponse> {
    const qs = new URLSearchParams({ gameKey, limit: String(limit) });
    if (cursor) qs.set('cursor', cursor);
    return apiFetch<PlayLeaderboardResponse>(`/v1/play/leaderboard?${qs.toString()}`, {}, { retryColdStart: true, ...(retryDelaysMs ? { retryDelaysMs } : {}) });
  },

  getLeaderboard(gameKey: PlayLeaderboardKey = 'OVERALL', limit = 20): Promise<PlayLeaderboardResponse> {
    return playApi.leaderboard(gameKey, undefined, limit);
  },

  createRoom(body: {
    realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
    gameKey: PlayGameKey;
    inviteeUserId?: string;
    fromUsername?: string;
  }): Promise<{ room: PlayRoomDto; inviteId?: string }> {
    return apiFetch<{ room: PlayRoomDto; inviteId?: string }>('/v1/play/rooms', {
      method: 'POST',
      body: JSON.stringify({ ...body, idempotencyKey: newIdempotencyKey() }),
    });
  },

  joinRoom(code: string): Promise<PlayRoomDto> {
    return apiFetch<PlayRoomDto>('/v1/play/rooms/join', {
      method: 'POST',
      body: JSON.stringify({ code: code.trim().toUpperCase(), idempotencyKey: newIdempotencyKey() }),
    });
  },

  listInvites(): Promise<{ items: PlayInviteDto[] }> {
    return apiFetch<{ items: PlayInviteDto[] }>('/v1/play/invites');
  },

  respondInvite(inviteId: string, action: 'ACCEPT' | 'DECLINE'): Promise<{ status: string; room?: PlayRoomDto }> {
    return apiFetch<{ status: string; room?: PlayRoomDto }>(`/v1/play/invites/${inviteId}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, idempotencyKey: newIdempotencyKey() }),
    });
  },

  matchmake(body: {
    realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
    gameKey: PlayGameKey;
    username?: string;
  }): Promise<{ matched: boolean; room: PlayRoomDto }> {
    return apiFetch<{ matched: boolean; room: PlayRoomDto }>('/v1/play/matchmaking/enqueue', {
      method: 'POST',
      body: JSON.stringify({ ...body, idempotencyKey: newIdempotencyKey() }),
    });
  },
};
