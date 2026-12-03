'use client';

import type {
  VoiceExpressionId,
  VoiceGender,
  VoiceRoomBackgroundId,
  VoiceRoomPrivacy,
  VoiceRoomType,
} from './voice-catalog';
import type { VoiceAvatarConfig } from '../components/voice/engine/voice-3d-types';

type ApiFailure = { code?: string; message?: string; retryAfterSeconds?: number };

const voiceBaseUrl = (): string =>
  typeof window !== 'undefined' && typeof window.location?.origin === 'string'
    ? ''
    : (process.env.NEXT_PUBLIC_GATEWAY_URL ?? 'http://localhost:4000');

async function voiceFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isForm = typeof FormData !== 'undefined' && init.body instanceof FormData;
  const response = await fetch(`${voiceBaseUrl()}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(!isForm && init.body ? { 'content-type': 'application/json' } : {}),
      ...init.headers,
    },
  });
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  let body: unknown;
  if (text) {
    try { body = JSON.parse(text); } catch { body = undefined; }
  }
  if (!response.ok) {
    const err = (body ?? {}) as ApiFailure;
    if (response.status === 401 && typeof window !== 'undefined' && typeof Event === 'function') {
      window.dispatchEvent(new Event('genx:session-expired'));
    }
    throw Object.assign(new Error(err.code ?? err.message ?? 'VOICE_REQUEST_FAILED'), {
      status: response.status,
      code: err.code,
      serverMessage: err.message,
      retryAfterSeconds: err.retryAfterSeconds,
      payload: body,
    });
  }
  return body as T;
}

export type VoiceBondSummaryDto = {
  bondId: string;
  bondType: 'PARTNER' | 'BESTIE';
  status: 'PENDING' | 'ACTIVE';
  direction: 'OUTGOING' | 'INCOMING' | 'MUTUAL';
  affinityXp: number;
  bondTier: number;
  bondTierName: string;
  bondTierEmoji: string;
  partner: {
    profileId: string;
    voiceHandle: string;
    displayName: string;
    avatarUrl: string | null;
    level: number;
    levelEmoji: string;
    gender: VoiceGender;
  };
  createdAt: string;
  acceptedAt: string | null;
};

export type VoicePublicProfileDto = {
  profileId: string;
  voiceHandle: string;
  displayName: string;
  avatarUrl: string | null;
  avatarConfig?: VoiceAvatarConfig;
  bio: string;
  gender: VoiceGender;
  level: number;
  levelName: string;
  levelEmoji: string;
  levelAccent: string;
  popularity: number;
  nextLevelPopularity: number | null;
  progressPct: number;
  partner: VoiceBondSummaryDto | null;
  isFollowedByMe?: boolean;
  isBlockedByMe?: boolean;
  recentGiftsReceived?: Array<{ giftId: string; giftName: string; emoji: string; count: number }>;
  createdAt: string;
};

export type VoiceSelfProfileDto = VoicePublicProfileDto & {
  ageYears: number;
  coinBalance: number;
  dailyStreak: number;
  canClaimDaily: boolean;
  nextDailyRewardCoins: number;
  claimableMissionsCount: number;
  handleEditCooldownUntil: string | null;
  blockedProfileIds: string[];
  followingProfileIds: string[];
  bonds: VoiceBondSummaryDto[];
  pendingBonds: VoiceBondSummaryDto[];
};

export type VoiceSeatDto = {
  seatIndex: number;
  genderRule: 'ANY' | 'MALE' | 'FEMALE';
  isHostSeat: boolean;
  isPartnerSeat: boolean;
  locked: boolean;
  mutedByHost: boolean;
  micOn: boolean;
  disconnectedGrace: boolean;
  occupant: VoicePublicProfileDto | null;
};

export type VoiceRoomMemberDto = {
  profile: VoicePublicProfileDto;
  role: 'OWNER' | 'MODERATOR' | 'LISTENER';
  seatIndex: number | null;
  seatRequestedIdx: number | null;
  invitedSeatIdx: number | null;
  joinedAt: string;
};

export type VoiceRoomSummaryDto = {
  id: string;
  title: string;
  topic: string;
  roomType: VoiceRoomType;
  seatCount: number;
  partnerSeatEnabled: boolean;
  background: VoiceRoomBackgroundId;
  privacy: VoiceRoomPrivacy;
  requiresPasscode: boolean;
  language: string;
  tags: string[];
  popularityScore: number;
  seatedCount: number;
  totalSeats: number;
  listenerCount: number;
  owner: VoicePublicProfileDto;
  seatedBadges: Array<{ profileId: string; displayName: string; avatarUrl: string | null; level: number; levelEmoji: string }>;
  createdAt: string;
};

export type VoiceGameSpinMode = 'TURN_BY_TURN' | 'LEADER_ONLY';
export type VoiceGameChoice = 'TRUTH' | 'DARE';
export type VoiceGamePhase = 'WAITING_PLAYERS' | 'READY_TO_SPIN' | 'CHOOSING' | 'PERFORMING';

export type VoiceGamePlayerDto = {
  profileId: string;
  displayName: string;
  voiceHandle: string;
  level: number;
  seatSlot: number;
  joinedAtMs: number;
};

export type VoiceGamePromptEntryDto = {
  id: string;
  authorProfileId: string;
  authorName: string;
  choice: VoiceGameChoice;
  text: string;
  createdAtMs: number;
};

export type VoiceRoomGameStateDto = {
  kind: 'TRUTH_OR_DARE';
  active: boolean;
  spinMode: VoiceGameSpinMode;
  phase: VoiceGamePhase;
  roundNumber: number;
  inviteWave: number;
  invitedProfileIds: string[];
  declinedProfileIds: string[];
  players: VoiceGamePlayerDto[];
  turnIndex: number;
  currentSpinnerProfileId: string | null;
  bottleAngle: number;
  spinStartAngle: number;
  spinStartedAtMs: number | null;
  spinDurationMs: number;
  selectedProfileId: string | null;
  lastSelectedProfileId: string | null;
  selectedChoice: VoiceGameChoice | null;
  prompts: VoiceGamePromptEntryDto[];
  activePromptId: string | null;
  canReinvite: boolean;
  updatedAtMs: number;
};

export type VoiceRoomDetailDto = VoiceRoomSummaryDto & {
  seatApprovalRequired: boolean;
  slowModeSec: number;
  status: 'ACTIVE' | 'ENDED';
  seats: VoiceSeatDto[];
  members: VoiceRoomMemberDto[];
  seatRequests: Array<{ profile: VoicePublicProfileDto; seatIndex: number }>;
  myRole: 'OWNER' | 'MODERATOR' | 'LISTENER';
  mySeatIndex: number | null;
  myInvitedSeatIdx: number | null;
  activeBondPairs: Array<{ profileAId: string; profileBId: string; bondType: 'PARTNER' | 'BESTIE'; bondTier: number; bondTierEmoji: string }>;
  gameState: VoiceRoomGameStateDto | null;
};

export type VoiceChatMessageDto = {
  id: string;
  roomId: string;
  senderProfileId: string | null;
  senderHandle: string;
  senderName: string;
  senderLevel: number;
  senderLevelEmoji: string;
  kind: 'TEXT' | 'SYSTEM' | 'GIFT' | 'LEVEL_UP' | 'BOND';
  body: string;
  meta?: Record<string, unknown> | null;
  createdAt: string;
};

export type VoiceGiftReceiptDto = {
  id: string;
  roomId: string;
  giftId: string;
  giftName: string;
  giftEmoji: string;
  animKind: string;
  accent: string;
  quantity: number;
  comboCount: number;
  targetMode: 'SINGLE' | 'ALL_SEATED';
  totalCoinsCharged: number;
  senderBalanceAfter: number;
  sender: VoicePublicProfileDto;
  recipients: Array<{
    profileId: string;
    displayName: string;
    popularityGained: number;
    newPopularity: number;
    previousLevel: number;
    newLevel: number;
    leveledUp: boolean;
    levelName: string;
    levelEmoji: string;
  }>;
  chatMessage: VoiceChatMessageDto;
  createdAt: string;
};

export type VoiceMissionStatusDto = {
  id: string;
  period: 'DAILY' | 'WEEKLY' | 'ONE_TIME';
  title: string;
  description: string;
  icon: string;
  target: number;
  progress: number;
  rewardCoins: number;
  claimed: boolean;
  claimable: boolean;
};

export type VoiceRankingItemDto = {
  rank: number;
  id: string;
  title: string;
  subtitle: string;
  avatarUrl: string | null;
  secondaryAvatarUrl?: string | null;
  badgeEmoji: string;
  level?: number;
  score: number;
  roomType?: VoiceRoomType;
};

export type VoiceLedgerEntryDto = {
  id: string;
  deltaCoins: number;
  balanceAfter: number;
  reason: string;
  refId: string | null;
  createdAt: string;
};

export type VoiceGiftHistoryItemDto = {
  id: string;
  roomId: string;
  roomTitle: string;
  giftId: string;
  giftName: string;
  giftEmoji: string;
  quantity: number;
  totalCoins: number;
  popularityGained: number;
  comboCount: number;
  direction: 'SENT' | 'RECEIVED';
  counterparty: { profileId: string; voiceHandle: string; displayName: string; avatarUrl: string | null; level: number; levelEmoji: string };
  createdAt: string;
};

export type VoiceAccessGateDto =
  | { allowed: true; hasProfile: boolean; profile: VoiceSelfProfileDto | null; lockedAccountAgeYears: number | null }
  | { allowed: false; code: string; message: string };

const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export const voiceApi = {
  checkAccess: () => voiceFetch<VoiceAccessGateDto>('/v1/voice/access'),
  getMe: () => voiceFetch<{ profile: VoiceSelfProfileDto | null; lockedAccountAgeYears: number | null }>('/v1/voice/profile/me'),
  getPublicProfile: (profileId: string) => voiceFetch<{ profile: VoicePublicProfileDto }>(`/v1/voice/profiles/${encodeURIComponent(profileId)}`),
  createProfile: (input: {
    voiceHandle: string;
    displayName: string;
    ageYears: number;
    gender: VoiceGender;
    avatarUrl?: string;
    avatarConfig?: VoiceAvatarConfig;
    bio?: string;
  }) =>
    voiceFetch<{ profile: VoiceSelfProfileDto; welcomeCoinsGranted: number }>('/v1/voice/profile', {
      method: 'POST',
      body: JSON.stringify({ ...input, acceptedRules: true, idempotencyKey: uid() }),
    }),
  updateProfile: (input: {
    voiceHandle?: string;
    displayName?: string;
    avatarUrl?: string | null;
    avatarConfig?: VoiceAvatarConfig;
    bio?: string;
  }) =>
    voiceFetch<{ profile: VoiceSelfProfileDto }>('/v1/voice/profile/me', { method: 'PATCH', body: JSON.stringify(input) }),
  uploadAvatar: (blob: Blob) => {
    const fd = new FormData();
    fd.append('file', blob, 'voice-avatar.webp');
    return voiceFetch<{ avatarUrl: string }>('/v1/voice/profile/avatar', { method: 'POST', body: fd });
  },
  submitCorrection: (field: 'AGE' | 'GENDER', requestedValue: string, reason: string) =>
    voiceFetch<{ id: string; status: string }>('/v1/voice/profile/correction-request', {
      method: 'POST',
      body: JSON.stringify({ field, requestedValue, reason, idempotencyKey: uid() }),
    }),

  listRooms: (params: { tab: 'POPULAR' | 'NEW' | 'CIRCLE' | 'FOLLOWING' | 'RECENT'; q?: string; language?: string; tag?: string; cursor?: string; limit?: number }) => {
    const qs = new URLSearchParams({ tab: params.tab, limit: String(params.limit ?? 18) });
    if (params.q) qs.set('q', params.q);
    if (params.language && params.language !== 'ALL') qs.set('language', params.language);
    if (params.tag && params.tag !== 'ALL') qs.set('tag', params.tag);
    if (params.cursor) qs.set('cursor', params.cursor);
    return voiceFetch<{ items: VoiceRoomSummaryDto[]; nextCursor?: string }>(`/v1/voice/rooms?${qs.toString()}`);
  },
  getRankings: (window: 'HOUR' | 'DAY' | 'WEEK', kind: 'PEOPLE' | 'ROOMS' | 'BONDS', limit = 15) =>
    voiceFetch<{ items: VoiceRankingItemDto[] }>(`/v1/voice/rankings?window=${window}&kind=${kind}&limit=${limit}`),
  createRoom: (input: {
    title: string; topic?: string; roomType: VoiceRoomType; seatCount?: number;
    partnerSeatEnabled?: boolean; seatApprovalRequired?: boolean; background?: VoiceRoomBackgroundId;
    privacy?: VoiceRoomPrivacy; passcode?: string; language?: string; tags?: string[];
  }) => voiceFetch<{ room: VoiceRoomDetailDto }>('/v1/voice/rooms', { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: uid() }) }),
  getRoom: (roomId: string) => voiceFetch<{ room: VoiceRoomDetailDto }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}`),
  joinRoom: (roomId: string, passcode?: string) => voiceFetch<{ room: VoiceRoomDetailDto }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/join`, { method: 'POST', body: JSON.stringify(passcode ? { passcode } : {}) }),
  leaveRoom: (roomId: string, endForAll = false) => voiceFetch<{ room: VoiceRoomDetailDto; ended: boolean }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/leave`, { method: 'POST', body: JSON.stringify({ endForAll }) }),
  updateRoom: (roomId: string, patch: Record<string, unknown>) => voiceFetch<{ room: VoiceRoomDetailDto }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}`, { method: 'PATCH', body: JSON.stringify({ ...patch, idempotencyKey: uid() }) }),
  seatAction: (roomId: string, input: {
    action: 'TAKE' | 'LEAVE' | 'SHIFT' | 'REQUEST' | 'CANCEL_REQUEST' | 'APPROVE_REQUEST' | 'DECLINE_REQUEST' | 'INVITE' | 'ACCEPT_INVITE' | 'DECLINE_INVITE' | 'LOCK' | 'UNLOCK' | 'MUTE_SEAT' | 'UNMUTE_SEAT' | 'REMOVE_FROM_SEAT' | 'SET_MIC';
    seatIndex?: number; targetProfileId?: string; micOn?: boolean;
  }) =>
    voiceFetch<{ room: VoiceRoomDetailDto; rewardAwarded?: { coins: number; label: string } }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/seats`, { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: uid() }) }),
  gameAction: (roomId: string, input: {
    action: 'START' | 'UPDATE_SETTINGS' | 'RESPOND_INVITE' | 'SEND_INVITE' | 'LEAVE_GAME' | 'SPIN' | 'CHOOSE' | 'SUBMIT_PROMPT' | 'SELECT_PROMPT' | 'COMPLETE_ROUND' | 'END';
    kind?: 'TRUTH_OR_DARE';
    spinMode?: VoiceGameSpinMode;
    accept?: boolean;
    choice?: VoiceGameChoice;
    text?: string;
    promptId?: string;
  }) =>
    voiceFetch<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/game`, { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: uid() }) }),
  sendExpression: (roomId: string, expressionId: VoiceExpressionId) =>
    voiceFetch<{ emoji: string; profileId: string; seatIndex: number | null }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/expression`, { method: 'POST', body: JSON.stringify({ expressionId }) }),
  listChat: (roomId: string, limit = 60) => voiceFetch<{ items: VoiceChatMessageDto[] }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/chat?limit=${limit}`),
  sendChat: (roomId: string, body: string) =>
    voiceFetch<{ message: VoiceChatMessageDto; piiWarned: boolean; rewardAwarded?: { coins: number; label: string } }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/chat`, { method: 'POST', body: JSON.stringify({ body, idempotencyKey: uid() }) }),
  sendGift: (roomId: string, input: { giftId: string; quantity: number; targetMode: 'SINGLE' | 'ALL_SEATED'; recipientProfileId?: string }) =>
    voiceFetch<{ receipt: VoiceGiftReceiptDto; room: VoiceRoomDetailDto }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/gifts`, { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: uid() }) }),
  moderateRoom: (roomId: string, input: { action: 'PROMOTE_MOD' | 'DEMOTE_MOD' | 'KICK' | 'BAN' | 'CLEAR_CHAT' | 'SLOW_MODE'; targetProfileId?: string; slowModeSec?: number; reason?: string }) =>
    voiceFetch<{ room: VoiceRoomDetailDto }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/moderate`, { method: 'POST', body: JSON.stringify({ ...input, idempotencyKey: uid() }) }),
  getAudioToken: (roomId: string) => voiceFetch<{ configured: boolean; url: string; roomName: string; token: string; canPublish: boolean }>(`/v1/voice/rooms/${encodeURIComponent(roomId)}/audio-token`, { method: 'POST', body: JSON.stringify({}) }),

  getMissions: () =>
    voiceFetch<{
      coinBalance: number;
      dailyStreak: number;
      canClaimDaily: boolean;
      nextDailyRewardCoins: number;
      roomTimeCoinsToday: number;
      roomTimeDailyCap: number;
      missions: VoiceMissionStatusDto[];
    }>('/v1/voice/missions'),
  claimReward: (kind: 'DAILY_CHECKIN' | 'MISSION', missionId?: string) =>
    voiceFetch<{ coinsAwarded: number; coinBalance: number; dailyStreak: number; label: string; alreadyClaimed: boolean }>(
      '/v1/voice/rewards/claim',
      { method: 'POST', body: JSON.stringify({ kind, ...(missionId ? { missionId } : {}), idempotencyKey: uid() }) },
    ),
  heartbeat: (roomId: string | undefined, tabVisible: boolean, activeInteraction: boolean) =>
    voiceFetch<{ rewardsAwarded: Array<{ coins: number; label: string }>; coinBalance: number; activeSecondsToday: number }>(
      '/v1/voice/presence/heartbeat',
      { method: 'POST', body: JSON.stringify({ ...(roomId ? { roomId } : {}), tabVisible, activeInteraction }) },
    ),
  listLedger: (cursor?: string) =>
    voiceFetch<{ items: VoiceLedgerEntryDto[]; nextCursor?: string }>(`/v1/voice/ledger?limit=25${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`),
  listGiftHistory: (direction: 'ALL' | 'SENT' | 'RECEIVED' = 'ALL', cursor?: string) =>
    voiceFetch<{ items: VoiceGiftHistoryItemDto[]; nextCursor?: string }>(
      `/v1/voice/gifts/history?direction=${direction}&limit=25${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`,
    ),

  proposeBond: (targetProfileId: string, bondType: 'PARTNER' | 'BESTIE', roomId?: string) =>
    voiceFetch<{ bond: VoiceBondSummaryDto }>('/v1/voice/bonds/propose', {
      method: 'POST',
      body: JSON.stringify({ targetProfileId, bondType, ...(roomId ? { roomId } : {}), idempotencyKey: uid() }),
    }),
  respondBond: (bondId: string, action: 'ACCEPT' | 'DECLINE' | 'UNBIND') =>
    voiceFetch<{ bond: VoiceBondSummaryDto }>(`/v1/voice/bonds/${encodeURIComponent(bondId)}/respond`, {
      method: 'POST',
      body: JSON.stringify({ action, idempotencyKey: uid() }),
    }),
  setBlock: (targetProfileId: string, blocked: boolean) =>
    voiceFetch<{ blockedProfileIds: string[] }>('/v1/voice/blocks', { method: 'POST', body: JSON.stringify({ targetProfileId, blocked }) }),
  setFollowHost: (targetProfileId: string, following: boolean) =>
    voiceFetch<{ followingProfileIds: string[] }>('/v1/voice/follows', { method: 'POST', body: JSON.stringify({ targetProfileId, following }) }),
  createReport: (input: { targetType: 'VOICE_PROFILE' | 'VOICE_ROOM'; targetId: string; roomId?: string; category: string; details: string }) =>
    voiceFetch<{ id: string; status: string }>('/v1/voice/reports', {
      method: 'POST',
      body: JSON.stringify({ ...input, idempotencyKey: uid() }),
    }),
};
