import type {
  VoiceAvatarConfig,
  VoiceEconomyConfig,
  VoiceGameActionInput,
  VoiceGender,
  VoiceMissionPeriod,
  VoiceRoomBackgroundId,
  VoiceRoomGameStateDto,
  VoiceRoomPrivacy,
  VoiceRoomType,
} from '@genx/shared-types';

export class VoiceError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = 'VoiceError';
  }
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
  avatarConfig: VoiceAvatarConfig;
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

export type VoiceLedgerEntryDto = {
  id: string;
  deltaCoins: number;
  balanceAfter: number;
  reason: string;
  refId: string | null;
  createdAt: string;
};

export type VoiceMissionStatusDto = {
  id: string;
  period: VoiceMissionPeriod;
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

export type VoiceAccessGateResult =
  | { allowed: true; hasProfile: boolean; profile: VoiceSelfProfileDto | null; lockedAccountAgeYears: number | null }
  | { allowed: false; code: string; message: string };

export interface VoiceRepository {
  readonly economyConfig: VoiceEconomyConfig;
  ready(): Promise<boolean>;

  // Profile & 18+ gate
  checkAccess(userId: string, accountAgeYears: number | null): Promise<VoiceAccessGateResult>;
  getSelfProfile(userId: string): Promise<VoiceSelfProfileDto | null>;
  getPublicProfile(viewerUserId: string, targetProfileId: string): Promise<VoicePublicProfileDto>;
  createProfile(userId: string, accountAgeYears: number | null, input: {
    voiceHandle: string;
    displayName: string;
    ageYears: number;
    gender: VoiceGender;
    avatarUrl?: string;
    avatarConfig?: VoiceAvatarConfig;
    bio?: string;
    idempotencyKey: string;
  }): Promise<{ profile: VoiceSelfProfileDto; welcomeCoinsGranted: number }>;
  updateProfile(userId: string, input: {
    voiceHandle?: string;
    displayName?: string;
    avatarUrl?: string | null;
    avatarConfig?: VoiceAvatarConfig;
    bio?: string;
  }): Promise<VoiceSelfProfileDto>;
  submitCorrectionRequest(userId: string, input: {
    field: 'AGE' | 'GENDER';
    requestedValue: string;
    reason: string;
    idempotencyKey: string;
  }): Promise<{ id: string; status: string }>;
  adminSuspendProfile(targetProfileId: string, suspended: boolean, reason: string): Promise<{ profileId: string; suspended: boolean }>;

  // Lobby & Rankings
  listLobbyRooms(userId: string, query: {
    tab: 'POPULAR' | 'NEW' | 'CIRCLE' | 'FOLLOWING' | 'RECENT';
    q?: string;
    language?: string;
    tag?: string;
    cursor?: string;
    limit: number;
  }): Promise<{ items: VoiceRoomSummaryDto[]; nextCursor?: string }>;
  getRankings(userId: string, query: { window: 'HOUR' | 'DAY' | 'WEEK'; kind: 'PEOPLE' | 'ROOMS' | 'BONDS'; limit: number }): Promise<{ items: VoiceRankingItemDto[] }>;

  // Rooms & Seats
  createRoom(userId: string, input: {
    title: string;
    topic?: string;
    roomType: VoiceRoomType;
    seatCount: number;
    partnerSeatEnabled: boolean;
    seatApprovalRequired: boolean;
    background: VoiceRoomBackgroundId;
    privacy: VoiceRoomPrivacy;
    passcode?: string;
    language: string;
    tags: string[];
    idempotencyKey: string;
  }): Promise<VoiceRoomDetailDto>;
  getRoom(userId: string, roomId: string): Promise<VoiceRoomDetailDto>;
  joinRoom(userId: string, roomId: string, passcode?: string): Promise<{ room: VoiceRoomDetailDto; joinNotice: VoiceChatMessageDto | null; duoAnnouncement: VoiceChatMessageDto | null }>;
  leaveRoom(userId: string, roomId: string, endForAll?: boolean): Promise<{ room: VoiceRoomDetailDto; ended: boolean }>;
  markDisconnected(userId: string, roomId: string): Promise<VoiceRoomDetailDto | null>;
  updateRoom(userId: string, roomId: string, input: {
    title?: string;
    topic?: string;
    background?: VoiceRoomBackgroundId;
    privacy?: VoiceRoomPrivacy;
    passcode?: string | null;
    seatCount?: number;
    partnerSeatEnabled?: boolean;
    seatApprovalRequired?: boolean;
    slowModeSec?: number;
  }): Promise<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null }>;
  seatAction(userId: string, roomId: string, input: {
    action: string;
    seatIndex?: number;
    targetProfileId?: string;
    micOn?: boolean;
  }): Promise<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null; rewardAwarded?: { coins: number; label: string } }>;
  gameAction(userId: string, roomId: string, input: VoiceGameActionInput): Promise<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null }>;
  isUserAuthorizedForRoomSocket(userId: string, roomId?: string): Promise<{ allowed: boolean; profileId?: string; code?: string }>;

  // Chat & Moderation
  listChat(userId: string, roomId: string, limit?: number): Promise<{ items: VoiceChatMessageDto[] }>;
  sendChat(userId: string, roomId: string, body: string, idempotencyKey: string): Promise<{ message: VoiceChatMessageDto; piiWarned: boolean; rewardAwarded?: { coins: number; label: string } }>;
  moderateRoom(userId: string, roomId: string, input: {
    action: 'PROMOTE_MOD' | 'DEMOTE_MOD' | 'KICK' | 'BAN' | 'CLEAR_CHAT' | 'SLOW_MODE';
    targetProfileId?: string;
    slowModeSec?: number;
    reason?: string;
  }): Promise<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null; affectedProfileId?: string }>;
  setBlock(userId: string, targetProfileId: string, blocked: boolean): Promise<{ blockedProfileIds: string[] }>;
  setFollowHost(userId: string, targetProfileId: string, following: boolean): Promise<{ followingProfileIds: string[] }>;
  createReport(userId: string, input: {
    targetType: 'VOICE_PROFILE' | 'VOICE_ROOM';
    targetId: string;
    roomId?: string;
    category: string;
    details: string;
    idempotencyKey: string;
  }): Promise<{ id: string; status: string }>;

  // Economy, Gifts & Missions
  sendGift(userId: string, roomId: string, input: {
    giftId: string;
    quantity: number;
    targetMode: 'SINGLE' | 'ALL_SEATED';
    recipientProfileId?: string;
    idempotencyKey: string;
  }): Promise<{ receipt: VoiceGiftReceiptDto; room: VoiceRoomDetailDto }>;
  getMissions(userId: string): Promise<{
    coinBalance: number;
    dailyStreak: number;
    canClaimDaily: boolean;
    nextDailyRewardCoins: number;
    roomTimeCoinsToday: number;
    roomTimeDailyCap: number;
    missions: VoiceMissionStatusDto[];
  }>;
  claimReward(userId: string, input: { kind: 'DAILY_CHECKIN' | 'MISSION' | 'PARTICIPATION'; missionId?: string; idempotencyKey: string }): Promise<{
    coinsAwarded: number;
    coinBalance: number;
    dailyStreak: number;
    label: string;
    alreadyClaimed: boolean;
  }>;
  recordPresenceHeartbeat(userId: string, input: { roomId?: string; tabVisible: boolean; activeInteraction: boolean }): Promise<{
    rewardsAwarded: Array<{ coins: number; label: string }>;
    coinBalance: number;
    activeSecondsToday: number;
  }>;
  listLedger(userId: string, cursor?: string, limit?: number): Promise<{ items: VoiceLedgerEntryDto[]; nextCursor?: string }>;
  listGiftHistory(userId: string, direction: 'ALL' | 'SENT' | 'RECEIVED', cursor?: string, limit?: number): Promise<{ items: VoiceGiftHistoryItemDto[]; nextCursor?: string }>;

  // Partner / Bestie Bonds
  proposeBond(userId: string, input: { targetProfileId: string; bondType: 'PARTNER' | 'BESTIE'; roomId?: string }): Promise<VoiceBondSummaryDto>;
  respondBond(userId: string, bondId: string, action: 'ACCEPT' | 'DECLINE' | 'UNBIND'): Promise<{ bond: VoiceBondSummaryDto; roomSystemMsg?: { roomId: string; message: VoiceChatMessageDto } }>;

  // Background sweep
  sweepExpiredSeatsAndIdleRooms(): Promise<{ releasedSeats: number; endedRooms: number }>;
}
