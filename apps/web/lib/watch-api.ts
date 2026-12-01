'use client';

import type { WatchEffectKind } from './watch-commands';

type ApiFailure = { code?: string; message?: string; retryAfterSeconds?: number };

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
      retryAfterSeconds: err.retryAfterSeconds,
      payload: body,
    });
  }
  return body as T;
}

export type WatchRoomPrivacy = 'PRIVATE' | 'FRIENDS' | 'PUBLIC';
export type WatchVoicePolicy = 'OPEN' | 'STAGE_APPROVAL' | 'HOST_MOD_ONLY';
export type WatchMemberRole = 'HOST' | 'MODERATOR' | 'GUEST';
export type WatchLobbySort = 'ACTIVE' | 'NEWEST' | 'RECENT';
export type WatchControlPolicy = 'HOST_ONLY' | 'EVERYONE';
export type WatchRoomTheme = 'MIDNIGHT' | 'CINEMA' | 'SUNSET' | 'LOFI';
export type WatchInviteStatus = 'PENDING' | 'ACCEPTED' | 'IGNORED' | 'EXPIRED' | 'ROOM_ENDED';
export type WatchPlaybackStatus = 'PLAYING' | 'PAUSED' | 'BUFFERING';
export type WatchReactionEmoji = '🔥' | '😂' | '❤️' | '😮' | '👏' | '😭' | '🥰' | '🎉';
export type WatchModerationAction =
  | 'KICK'
  | 'BAN'
  | 'TRANSFER_HOST'
  | 'MUTE_VOICE'
  | 'MUTE_CHAT'
  | 'PROMOTE_MOD'
  | 'DEMOTE_MOD'
  | 'APPROVE_SPEAKER'
  | 'REVOKE_SPEAKER'
  | 'CLEAR_CHAT';

export type WatchAvatarPreviewDto = {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type WatchQueueItemDto = {
  id: string;
  videoId: string;
  url: string;
  title: string;
  addedBy: string;
  addedByName: string;
  votes?: string[];
  durationSec?: number;
};

export type WatchMemberDto = {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  role: WatchMemberRole;
  micEnabled: boolean;
  camEnabled: boolean;
  canSpeak: boolean;
  handRaised: boolean;
  isViewOnly: boolean;
  chatMutedUntil: string | null;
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
  isPrivate: boolean;
  privacy: WatchRoomPrivacy;
  status: WatchPlaybackStatus;
  roomState: 'ACTIVE' | 'ENDED';
  controlPolicy: WatchControlPolicy;
  voicePolicy: WatchVoicePolicy;
  locked: boolean;
  slowModeSec: number;
  chatFilterEnabled: boolean;
  theme: WatchRoomTheme;
  tags: string[];
  language: string;
  shareCode: string | null;
  positionMs: number;
  effectivePositionMs: number;
  playbackRate: number;
  serverTimestampMs: number;
  version: number;
  queue: WatchQueueItemDto[];
  memberCount: number;
  activeMicCount?: number;
  activeCameraCount?: number;
  skipVoteCount?: number;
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

export type WatchPartySummaryDto = Omit<WatchPartyStateDto, 'members' | 'pendingInvites'> & {
  host: WatchAvatarPreviewDto;
  participantPreviews: WatchAvatarPreviewDto[];
  activeMicCount: number;
  myInviteId?: string | null;
  myInviteStatus?: WatchInviteStatus | null;
  myInviteExpiresAt?: string | null;
};

export type WatchLobbyResponseDto = {
  invited: WatchPartySummaryDto[];
  myRooms: WatchPartySummaryDto[];
  friendsWatching: WatchPartySummaryDto[];
  publicRooms: WatchPartySummaryDto[];
  publicNextCursor?: string;
  livePublicCount: number;
};

export type WatchYouTubeSearchItemDto = {
  videoId: string;
  url: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  category: string;
  durationLabel?: string;
};

export type WatchYouTubeSearchResultDto = {
  source: 'DIRECT_URL' | 'YOUTUBE_API' | 'CURATED_CATALOG';
  items: WatchYouTubeSearchItemDto[];
};

export type WatchChatMessageDto = {
  id: string;
  partyId: string;
  senderId: string;
  senderUsername: string;
  senderDisplayName: string;
  senderAvatarUrl: string | null;
  kind: 'TEXT' | 'SYSTEM' | 'EFFECT';
  body: string;
  meta?: Record<string, unknown> | null;
  createdAt: string;
};

export type WatchEffectEventDto = {
  id: string;
  partyId: string;
  senderId: string;
  senderDisplayName: string;
  command: WatchEffectKind;
  arg: string;
  secret: boolean;
  createdAtMs: number;
  chatMessage?: WatchChatMessageDto;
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

  getLobby: () => apiFetch<WatchLobbyResponseDto>('/v1/watch/lobby'),

  listPublic: (params: { cursor?: string; limit?: number; sort?: WatchLobbySort; tag?: string; language?: string; q?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.cursor) qs.set('cursor', params.cursor);
    if (params.limit) qs.set('limit', String(params.limit));
    if (params.sort) qs.set('sort', params.sort);
    if (params.tag && params.tag !== 'ALL') qs.set('tag', params.tag);
    if (params.language && params.language !== 'ALL') qs.set('language', params.language);
    if (params.q?.trim()) qs.set('q', params.q.trim());
    return apiFetch<{ items: WatchPartySummaryDto[]; nextCursor?: string }>(`/v1/watch/public?${qs.toString()}`);
  },

  searchYouTube: (q: string, limit = 10) =>
    apiFetch<WatchYouTubeSearchResultDto>(`/v1/watch/youtube/search?q=${encodeURIComponent(q)}&limit=${limit}`),

  listParties: (limit = 20) =>
    apiFetch<{ items: WatchPartySummaryDto[]; nextCursor?: string }>(`/v1/watch/parties?limit=${limit}`),

  getParty: (partyId: string, code?: string) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}${code ? `?code=${encodeURIComponent(code)}` : ''}`),

  createParty: (input: {
    title: string;
    sourceUrl: string;
    videoTitle?: string;
    privacy?: WatchRoomPrivacy;
    controlPolicy?: WatchControlPolicy;
    voicePolicy?: WatchVoicePolicy;
    theme?: WatchRoomTheme;
    tags?: string[];
    language?: string;
    slowModeSec?: number;
    chatFilterEnabled?: boolean;
  }) =>
    apiFetch<WatchPartyStateDto>('/v1/watch/parties', {
      method: 'POST',
      body: JSON.stringify({ sourceType: 'YOUTUBE', ...input, idempotencyKey: crypto.randomUUID() }),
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
      { method: 'POST', body: JSON.stringify({ action, idempotencyKey: crypto.randomUUID() }) },
    ),

  joinParty: (partyId: string, shareCode?: string) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/join`, {
      method: 'POST',
      body: JSON.stringify(shareCode ? { shareCode } : {}),
    }),

  leaveParty: (partyId: string, endRoomForAll = false) =>
    apiFetch<{ party: WatchPartyStateDto; roomEnded: boolean; newHostId: string | null }>(
      `/v1/watch/parties/${encodeURIComponent(partyId)}/leave`,
      { method: 'POST', body: JSON.stringify({ endRoomForAll }) },
    ),

  syncPlayback: (
    partyId: string,
    input: { status: WatchPlaybackStatus; positionMs: number; playbackRate?: number; expectedVersion: number; sourceUrl?: string; videoTitle?: string },
  ) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/sync`, {
      method: 'POST',
      body: JSON.stringify({ playbackRate: 1, ...input, idempotencyKey: crypto.randomUUID() }),
    }),

  updateSettings: (
    partyId: string,
    input: {
      title?: string;
      privacy?: WatchRoomPrivacy;
      evictUnauthorized?: boolean;
      controlPolicy?: WatchControlPolicy;
      voicePolicy?: WatchVoicePolicy;
      locked?: boolean;
      slowModeSec?: number;
      chatFilterEnabled?: boolean;
      theme?: WatchRoomTheme;
      tags?: string[];
      language?: string;
      rotateShareCode?: boolean;
      revokeShareCode?: boolean;
    },
  ) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/settings`, {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: crypto.randomUUID() }),
    }),

  mutateQueue: (
    partyId: string,
    input: { action: 'ADD' | 'REMOVE' | 'PLAY_NEXT' | 'PLAY_ITEM' | 'REORDER' | 'UPVOTE' | 'VOTE_SKIP'; url?: string; title?: string; itemId?: string; direction?: 'UP' | 'DOWN'; addedByName?: string },
  ) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/queue`, {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: crypto.randomUUID() }),
    }),

  moderateMember: (
    partyId: string,
    input: { targetUserId?: string; action: WatchModerationAction; reason?: string; durationSec?: number },
  ) =>
    apiFetch<{ party: WatchPartyStateDto; systemMessage: WatchChatMessageDto | null; clearedChat?: boolean }>(
      `/v1/watch/parties/${encodeURIComponent(partyId)}/moderate`,
      { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: crypto.randomUUID() }) },
    ),

  updateMediaState: (partyId: string, micEnabled: boolean, camEnabled: boolean) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/media-state`, {
      method: 'POST',
      body: JSON.stringify({ micEnabled, camEnabled }),
    }),

  setHandRaised: (partyId: string, raised: boolean) =>
    apiFetch<WatchPartyStateDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/hand`, {
      method: 'POST',
      body: JSON.stringify({ raised }),
    }),

  triggerEffect: (partyId: string, command: WatchEffectKind, arg?: string) =>
    apiFetch<WatchEffectEventDto>(`/v1/watch/parties/${encodeURIComponent(partyId)}/effects`, {
      method: 'POST',
      body: JSON.stringify({ command, ...(arg ? { arg } : {}), idempotencyKey: crypto.randomUUID() }),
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

  listChat: (partyId: string, limit = 50) =>
    apiFetch<{ items: WatchChatMessageDto[]; nextCursor?: string }>(
      `/v1/watch/parties/${encodeURIComponent(partyId)}/chat?limit=${limit}`,
    ),
};
