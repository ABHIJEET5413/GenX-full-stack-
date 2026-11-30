export type PlayRealm = 'HUB' | 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
export type PlayGameKey =
  | 'OVERALL'
  | 'NEON_RAIL_RUSH'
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
  activity: string;
  lastSeenAt: string;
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

export interface PlayLeaderboardDto {
  weekKey: string;
  gameKey: 'OVERALL' | 'NEON_RAIL_RUSH';
  nextResetAt: string;
  items: PlayStandingDto[];
  nextCursor?: string | undefined;
  myStanding: PlayStandingDto | null;
  lastWeekChampions: PlayStandingDto[];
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
  toUserId: string;
  realm: string;
  gameKey: string;
  status: string;
  createdAt: string;
}

const gatewayBase = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');

const newKey = (): string =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : '00000000-0000-4000-8000-000000000000';

async function playRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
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

export const playApi = {
  heartbeat: (input: {
    realm: PlayRealm;
    activity: string;
    username?: string | undefined;
    displayName?: string | undefined;
    avatarUrl?: string | null | undefined;
  }): Promise<{ onlineCount: number; onlineUsers: PlayOnlinePlayerDto[] }> =>
    playRequest('/v1/play/presence/heartbeat', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  leave: (): Promise<{ ok: boolean }> =>
    playRequest('/v1/play/presence/leave', { method: 'POST', body: '{}' }),

  leaveBeacon: (): void => {
    if (typeof window === 'undefined') return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob(['{}'], { type: 'application/json' });
        navigator.sendBeacon(`${gatewayBase()}/v1/play/presence/leave`, blob);
        return;
      }
      void fetch(`${gatewayBase()}/v1/play/presence/leave`, {
        method: 'POST',
        body: '{}',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        keepalive: true,
      });
    } catch {
      // Ignore unload errors
    }
  },

  listOnline: (): Promise<{ onlineCount: number; onlineUsers: PlayOnlinePlayerDto[] }> =>
    playRequest('/v1/play/presence/online'),

  startRun: (gameKey: 'NEON_RAIL_RUSH' = 'NEON_RAIL_RUSH'): Promise<{ runId: string; weekKey: string; startedAt: string }> =>
    playRequest('/v1/play/runs/start', { method: 'POST', body: JSON.stringify({ gameKey }) }),

  finishRun: (input: {
    runId: string;
    gameKey?: 'NEON_RAIL_RUSH';
    score: number;
    coins: number;
    distance: number;
    maxMultiplier: number;
    durationMs: number;
    username?: string | undefined;
    displayName?: string | undefined;
    avatarUrl?: string | null | undefined;
  }): Promise<PlayRunFinishDto> =>
    playRequest('/v1/play/runs/finish', {
      method: 'POST',
      body: JSON.stringify({
        ...input,
        gameKey: input.gameKey ?? 'NEON_RAIL_RUSH',
        idempotencyKey: newKey(),
      }),
    }),

  leaderboard: (
    gameKey: 'OVERALL' | 'NEON_RAIL_RUSH' = 'OVERALL',
    cursor?: string,
    limit = 20,
  ): Promise<PlayLeaderboardDto> => {
    const qs = new URLSearchParams({ gameKey, limit: String(limit) });
    if (cursor) qs.set('cursor', cursor);
    return playRequest(`/v1/play/leaderboard?${qs.toString()}`);
  },

  createRoom: (input: {
    realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
    gameKey: PlayGameKey;
    inviteeUserId?: string | undefined;
    fromUsername?: string | undefined;
  }): Promise<{ room: PlayRoomDto; inviteId?: string | undefined }> =>
    playRequest('/v1/play/rooms', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: newKey() }),
    }),

  joinRoom: (code: string): Promise<PlayRoomDto> =>
    playRequest('/v1/play/rooms/join', {
      method: 'POST',
      body: JSON.stringify({ code, idempotencyKey: newKey() }),
    }),

  listInvites: (): Promise<{ items: PlayInviteDto[] }> =>
    playRequest('/v1/play/invites'),

  respondInvite: (inviteId: string, action: 'ACCEPT' | 'DECLINE'): Promise<{ status: string; room?: PlayRoomDto }> =>
    playRequest(`/v1/play/invites/${encodeURIComponent(inviteId)}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, idempotencyKey: newKey() }),
    }),

  matchmake: (input: {
    realm: 'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW';
    gameKey: PlayGameKey;
    username?: string | undefined;
  }): Promise<{ matched: boolean; room: PlayRoomDto }> =>
    playRequest('/v1/play/matchmaking/enqueue', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: newKey() }),
    }),
};
