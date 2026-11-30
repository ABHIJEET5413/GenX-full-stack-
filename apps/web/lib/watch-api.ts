'use client';

type ApiFailure = { code?: string; message?: string };

const watchBaseUrl = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${watchBaseUrl()}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init.body ? { 'content-type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  let body: unknown = undefined;
  if (text) {
    try { body = JSON.parse(text); } catch { body = undefined; }
  }
  if (!response.ok) {
    const err = (body ?? {}) as ApiFailure;
    if (response.status === 401 && typeof window !== 'undefined' && typeof Event === 'function') {
      window.dispatchEvent(new Event('genx:session-expired'));
    }
    throw Object.assign(new Error(err.code ?? err.message ?? 'REQUEST_FAILED'), {
      status: response.status,
      serverMessage: err.message,
      payload: body,
    });
  }
  return body as T;
}

export type WatchControlPolicy = 'HOST_ONLY' | 'EVERYONE';
export type WatchRoomTheme = 'MIDNIGHT' | 'CINEMA' | 'SUNSET' | 'LOFI';
export type WatchInviteStatus = 'PENDING' | 'ACCEPTED' | 'IGNORED' | 'EXPIRED' | 'ROOM_ENDED';
export type WatchPlaybackStatus = 'PLAYING' | 'PAUSED' | 'BUFFERING';
export type WatchReactionEmoji = '🔥' | '😂' | '❤️' | '😮' | '👏' | '😭';

export type WatchQueueItemDto = {
  id: string;
  videoId: string;
  url: string;
  title: string;
  addedBy: string;
  addedByName: string;
};

export type WatchMemberDto = {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: 'HOST' | 'GUEST';
  micEnabled: boolean;
  camEnabled: boolean;
  active: boolean;
  joinedAt: string;
};

export type WatchInviteDto = {
  id: string;
  partyId: string;
  inviterId: string;
  inviteeId: string;
  status: WatchInviteStatus;
  dmConversationId: string | null;
  dmMessageId: string | null;
  notificationId: string | null;
  expiresAt: string;
  createdAt: string;
  respondedAt: string | null;
};

export type WatchPartyStateDto = {
  id: string;
  hostId: string;
  title: string;
  sourceType: 'YOUTUBE' | 'HLS' | 'MP4';
  sourceUrl: string;
  videoId: string | null;
  videoTitle: string;
  status: WatchPlaybackStatus;
  roomState: 'ACTIVE' | 'ENDED';
  controlPolicy: WatchControlPolicy;
  locked: boolean;
  theme: WatchRoomTheme;
  positionMs: number;
  effectivePositionMs: number;
  playbackRate: number;
  serverTimestampMs: number;
  version: number;
  queue: WatchQueueItemDto[];
  memberCount: number;
  members: WatchMemberDto[];
  pendingInvites?: WatchInviteDto[];
  limits: {
    maxParticipants: number;
    maxActiveCameras: number;
    maxActiveMics: number;
    maxQueueItems: number;
  };
  createdAt: string;
  endedAt: string | null;
};

export type WatchChatMessageDto = {
  id: string;
  partyId: string;
  senderId: string;
  senderUsername: string;
  senderDisplayName: string;
  senderAvatarUrl: string | null;
  kind: 'TEXT' | 'SYSTEM';
  body: string;
  createdAt: string;
};

export type WatchLiveKitGrantDto = {
  configured: boolean;
  url: string | null;
  roomName: string;
  token: string | null;
  expiresAt: string | null;
  reason?: string;
};

export type WatchInviteCardMeta = {
  inviteId: string;
  partyId: string;
  roomTitle: string;
  videoTitle: string;
  videoId: string | null;
  hostId: string;
  hostUsername: string;
  hostName: string;
  status: WatchInviteStatus;
  expiresAt: string;
};

export const watchApi = {
  serverTime: () => apiFetch<{ serverNowMs: number }>('/v1/watch/time'),

  listParties: (limit = 20) =>
    apiFetch<{ items: WatchPartyStateDto[]; nextCursor?: string }>(`/v1/watch/parties?limit=${limit}`),

  getParty: (partyId: string) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}`),

  createParty: (input: {
    title: string;
    sourceUrl: string;
    videoTitle?: string;
    controlPolicy?: WatchControlPolicy;
    theme?: WatchRoomTheme;
  }) =>
    apiFetch<WatchPartyStateDto>('/v1/watch/parties', {
      method: 'POST',
      body: JSON.stringify({
        sourceType: 'YOUTUBE',
        ...input,
        idempotencyKey: crypto.randomUUID(),
      }),
    }),

  sendInvites: (partyId: string, recipientIds: string[]) =>
    apiFetch<{
      party?: WatchPartyStateDto;
      invites: WatchInviteDto[];
      delivered?: Array<{ inviteId: string; recipientId: string; delivered: boolean; reason?: string }>;
      skipped?: Array<{ recipientId: string; reason: string }>;
    }>(`/v1/watch/parties/${encodeURIComponent(partyId)}/invites`, {
      method: 'POST',
      body: JSON.stringify({ recipientIds, idempotencyKey: crypto.randomUUID() }),
    }),

  respondInvite: (inviteId: string, action: 'ACCEPT' | 'IGNORE') =>
    apiFetch<{ invite: WatchInviteDto; party?: WatchPartyStateDto }>(
      `/v1/watch/invites/${encodeURIComponent(inviteId)}/respond`,
      {
        method: 'POST',
        body: JSON.stringify({ action, idempotencyKey: crypto.randomUUID() }),
      },
    ),

  joinParty: (partyId: string) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/join`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  leaveParty: (partyId: string, endRoomForAll = false) =>
    apiFetch<{ party: WatchPartyStateDto; roomEnded: boolean; newHostId: string | null }>(
      `/v1/watch/parties/${encodeURIComponent(partyId)}/leave`,
      {
        method: 'POST',
        body: JSON.stringify({ endRoomForAll }),
      },
    ),

  syncPlayback: (
    partyId: string,
    input: {
      status: WatchPlaybackStatus;
      positionMs: number;
      playbackRate?: number;
      expectedVersion: number;
      sourceUrl?: string;
      videoTitle?: string;
    },
  ) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/sync`, {
      method: 'POST',
      body: JSON.stringify({
        playbackRate: 1,
        ...input,
        idempotencyKey: crypto.randomUUID(),
      }),
    }),

  updateSettings: (
    partyId: string,
    input: { title?: string; controlPolicy?: WatchControlPolicy; locked?: boolean; theme?: WatchRoomTheme },
  ) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/settings`, {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: crypto.randomUUID() }),
    }),

  mutateQueue: (
    partyId: string,
    input: { action: 'ADD' | 'REMOVE' | 'PLAY_NEXT' | 'PLAY_ITEM'; url?: string; title?: string; itemId?: string; addedByName?: string },
  ) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/queue`, {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: crypto.randomUUID() }),
    }),

  moderateMember: (
    partyId: string,
    input: { targetUserId: string; action: 'KICK' | 'BAN' | 'TRANSFER_HOST' | 'MUTE_VOICE'; reason?: string },
  ) =>
    apiFetch<{ party: WatchPartyStateDto; systemMessage: WatchChatMessageDto | null }>(
      `/v1/watch/parties/${encodeURIComponent(partyId)}/moderate`,
      {
        method: 'POST',
        body: JSON.stringify({ ...input, idempotencyKey: crypto.randomUUID() }),
      },
    ),

  updateMediaState: (partyId: string, micEnabled: boolean, camEnabled: boolean) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/media-state`, {
      method: 'POST',
      body: JSON.stringify({ micEnabled, camEnabled }),
    }),

  requestLiveKitToken: (partyId: string) =>
    apiFetch<WatchLiveKitGrantDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/livekit-token`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  sendReaction: (partyId: string, emoji: WatchReactionEmoji) =>
    apiFetch<{ id: string; emoji: WatchReactionEmoji }>(`/v1/watch/parties/${encodeURIComponent(partyId)}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    }),

  sendChat: (partyId: string, body: string) =>
    apiFetch<WatchChatMessageDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/chat`, {
      method: 'POST',
      body: JSON.stringify({ body, idempotencyKey: crypto.randomUUID() }),
    }),

  listChat: (partyId: string, limit = 60) =>
    apiFetch<{ items: WatchChatMessageDto[]; nextCursor?: string }>(
      `/v1/watch/parties/${encodeURIComponent(partyId)}/chat?limit=${limit}`,
    ),
};
