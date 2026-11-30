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

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
  };
  const res = await fetch(`${gatewayBase()}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
  const text = await res.text();
  const data = text ? (JSON.parse(text) as unknown) : undefined;
  if (!res.ok) {
    const err = (data ?? {}) as { code?: string; message?: string };
    throw new Error(err.message || err.code || `PLAY_REQUEST_${res.status}`);
  }
  return data as T;
}

function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return '00000000-0000-4000-8000-000000000000';
}

export const playApi = {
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

  leaderboard(gameKey: PlayLeaderboardKey = 'OVERALL', cursor?: string, limit = 20): Promise<PlayLeaderboardResponse> {
    const qs = new URLSearchParams({ gameKey, limit: String(limit) });
    if (cursor) qs.set('cursor', cursor);
    return apiFetch<PlayLeaderboardResponse>(`/v1/play/leaderboard?${qs.toString()}`);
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
