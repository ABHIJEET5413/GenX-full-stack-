import type { z } from 'zod';
import type {
  WatchControlPolicy,
  WatchEffectKind,
  WatchInviteStatus,
  WatchLobbySort,
  WatchMemberRole,
  WatchPlaybackStatus,
  WatchQueueItem,
  WatchRoomPrivacy,
  WatchRoomState,
  WatchRoomTheme,
  WatchVoicePolicy,
  watchCreateRoomSchema,
  watchJoinRoomSchema,
  watchModerationSchema,
  watchPostChatSchema,
  watchQueueMutationSchema,
  watchRespondInviteSchema,
  watchSyncPlaybackSchema,
  watchUpdateSettingsSchema,
} from '@genx/shared-types';

export type CreateWatchPartyInput = z.infer<typeof watchCreateRoomSchema>;
export type WatchPartySyncInput = z.infer<typeof watchSyncPlaybackSchema>;
export type WatchJoinInput = z.infer<typeof watchJoinRoomSchema>;
export type WatchSettingsInput = z.infer<typeof watchUpdateSettingsSchema>;
export type WatchQueueMutationInput = z.infer<typeof watchQueueMutationSchema>;
export type WatchModerationInput = z.infer<typeof watchModerationSchema>;
export type WatchRespondInviteInput = z.infer<typeof watchRespondInviteSchema>;
export type WatchPostChatInput = z.infer<typeof watchPostChatSchema>;

/** Trusted viewer social/account context forwarded by api-gateway (never client-controlled). */
export type WatchViewerContext = {
  /** Hosts who follow the viewer (used for FRIENDS privacy: "People the host follows can join"). */
  friendHostIds?: readonly string[];
  /** Bilateral block set: users the viewer blocked OR who blocked the viewer. */
  blockedUserIds?: readonly string[];
  isAnonymous?: boolean;
  accountCreatedAtMs?: number;
};

export type WatchPublicQuery = {
  cursor?: string | undefined;
  limit: number;
  sort: WatchLobbySort;
  tag?: string | undefined;
  language?: string | undefined;
  q?: string | undefined;
};

export type WatchAvatarPreview = {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
};

export type WatchPartyMemberRecord = {
  userId: string;
  role: WatchMemberRole;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  micEnabled: boolean;
  camEnabled: boolean;
  canSpeak: boolean;
  handRaised: boolean;
  isViewOnly: boolean;
  chatMutedUntil: Date | null;
  active: boolean;
  joinedAt: Date;
};

export type WatchPartyInviteRecord = {
  id: string;
  partyId: string;
  inviterId: string;
  inviteeId: string;
  status: WatchInviteStatus;
  dmConversationId: string | null;
  dmMessageId: string | null;
  notificationId: string | null;
  expiresAt: Date;
  respondedAt: Date | null;
  createdAt: Date;
};

export type WatchPartyRecord = {
  id: string;
  hostId: string;
  title: string;
  videoTitle: string;
  sourceType: string;
  sourceUrl: string;
  videoId: string | null;
  isPrivate: boolean;
  privacy: WatchRoomPrivacy;
  roomState: WatchRoomState;
  controlPolicy: WatchControlPolicy;
  voicePolicy: WatchVoicePolicy;
  locked: boolean;
  slowModeSec: number;
  chatFilterEnabled: boolean;
  theme: WatchRoomTheme;
  tags: string[];
  language: string;
  shareCode: string | null;
  activeMemberCount: number;
  chatClearedAt: Date | null;
  livekitRoomName: string | null;
  queue: WatchQueueItem[];
  status: WatchPlaybackStatus;
  positionMs: number;
  playbackRate: number;
  serverTimestampMs: number;
  version: number;
  lastActivityAt: Date;
  endedAt: Date | null;
  createdAt: Date;
};

export type WatchPartyState = WatchPartyRecord & {
  effectivePositionMs: number;
  serverNowMs: number;
  memberCount: number;
  activeCameraCount: number;
  activeMicCount: number;
  skipVoteCount: number;
  members: WatchPartyMemberRecord[];
  pendingInvites?: WatchPartyInviteRecord[];
  limits: {
    maxParticipants: number;
    maxActiveCameras: number;
    maxActiveMics: number;
    maxQueueItems: number;
  };
};

export type WatchPartyChatRecord = {
  id: string;
  partyId: string;
  senderId: string;
  senderUsername: string;
  senderDisplayName: string;
  senderAvatarUrl: string | null;
  kind: 'TEXT' | 'SYSTEM' | 'EFFECT';
  body: string;
  meta?: Record<string, unknown> | null;
  createdAt: Date;
};

export type WatchPartySummary = WatchPartyRecord & {
  effectivePositionMs: number;
  memberCount: number;
  activeMicCount: number;
  host: WatchAvatarPreview;
  participantPreviews: WatchAvatarPreview[];
  myInviteId?: string | null;
  myInviteStatus?: WatchInviteStatus | null;
  myInviteExpiresAt?: Date | null;
  limits: { maxParticipants: number; maxActiveCameras: number; maxActiveMics: number; maxQueueItems: number };
};

export type WatchLobbyResponse = {
  invited: WatchPartySummary[];
  myRooms: WatchPartySummary[];
  friendsWatching: WatchPartySummary[];
  publicRooms: WatchPartySummary[];
  publicNextCursor?: string;
  livePublicCount: number;
};

export type WatchPartyPage = { items: WatchPartySummary[]; nextCursor?: string };
export type WatchChatPage = { items: WatchPartyChatRecord[]; nextCursor?: string };

export type WatchLeaveResult = {
  party: WatchPartyState;
  roomEnded: boolean;
  newHostId: string | null;
  expiredInvites: WatchPartyInviteRecord[];
};

export type WatchInviteRespondResult = {
  invite: WatchPartyInviteRecord;
  party: WatchPartyState | null;
};

export type WatchSettingsResult = {
  party: WatchPartyState;
  evictedUserIds: string[];
  systemMessage: WatchPartyChatRecord | null;
};

export type WatchModerationResult = {
  party: WatchPartyState;
  systemMessage: WatchPartyChatRecord | null;
  clearedChat?: boolean;
};

export type WatchEffectBroadcast = {
  id: string;
  partyId: string;
  senderId: string;
  senderDisplayName: string;
  command: WatchEffectKind;
  arg: string;
  secret: boolean;
  createdAtMs: number;
  chatMessage: WatchPartyChatRecord;
};

export const computeEffectivePositionMs = (
  party: { status: string; positionMs: number; playbackRate: number; serverTimestampMs: number },
  nowMs: number,
): number => {
  if (party.status !== 'PLAYING') return party.positionMs;
  const elapsed = Math.max(0, nowMs - party.serverTimestampMs);
  return Math.round(party.positionMs + elapsed * party.playbackRate);
};

export class PartyNotFoundError extends Error { constructor() { super('Watch room not found'); } }
export class PartyInviteRequiredError extends Error { constructor() { super('This watch room is private and invite-only'); } }
export class PartyFriendsOnlyError extends Error { constructor() { super('This room is for people the host follows'); } }
export class PartyBannedError extends Error { constructor() { super('You cannot join this watch room'); } }
export class PartyLockedError extends Error { constructor() { super('The host has locked this room'); } }
export class PartyFullError extends Error { constructor() { super('This watch room is full (max 12 participants)'); } }
export class PartyEndedError extends Error { constructor() { super('This watch room has already ended'); } }
export class PartyHostOnlyError extends Error { constructor() { super('Only the host can perform this action'); } }
export class PartyModeratorOnlyError extends Error { constructor() { super('Only the host or a moderator can perform this action'); } }
export class PartyViewOnlyError extends Error { constructor() { super('Sign in with a full account to participate in this room'); } }
export class PartyVoicePermissionError extends Error { constructor() { super('Raise your hand and wait for the host or a moderator to approve you to speak'); } }
export class PartySlowModeError extends Error { constructor(public readonly retryAfterSeconds: number) { super(`Slow mode is active. Please wait ${retryAfterSeconds}s.`); } }
export class PartyChatMutedError extends Error { constructor() { super('You are temporarily muted in this room chat'); } }
export class PartyAccountTooNewError extends Error { constructor() { super('New accounts can host private or friends rooms first. Public room hosting unlocks after 24 hours.'); } }
export class PartyPublicLimitError extends Error { constructor() { super('You already have an active public room. Close it before opening another public room.'); } }
export class PartyVersionConflictError extends Error { constructor() { super('Playback state version conflict'); } }
export class InviteNotFoundError extends Error { constructor() { super('Invite not found'); } }
export class InviteExpiredError extends Error { constructor(msg = 'This invite is no longer valid') { super(msg); } }
export class MediaLimitError extends Error { constructor(public readonly kind: 'CAMERA' | 'MIC', msg: string) { super(msg); } }
export class InvalidWatchSourceError extends Error { constructor(msg = 'Please enter a valid YouTube link or video ID') { super(msg); } }

export interface WatchRepository {
  createParty(hostId: string, input: CreateWatchPartyInput, ctx?: WatchViewerContext): Promise<WatchPartyState>;
  listParties(viewerId: string, cursor: string | undefined, limit: number, ctx?: WatchViewerContext): Promise<WatchPartyPage>;
  getLobby(viewerId: string, ctx?: WatchViewerContext): Promise<WatchLobbyResponse>;
  listPublicParties(viewerId: string, query: WatchPublicQuery, ctx?: WatchViewerContext): Promise<WatchPartyPage>;
  getParty(viewerId: string, partyId: string, ctx?: WatchViewerContext, shareCode?: string): Promise<WatchPartyState | null>;
  joinParty(userId: string, partyId: string, input?: WatchJoinInput, ctx?: WatchViewerContext): Promise<WatchPartyState>;
  leaveParty(userId: string, partyId: string, endRoomForAll?: boolean): Promise<WatchLeaveResult>;
  createInvites(inviterId: string, partyId: string, recipientIds: string[]): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }>;
  attachInviteDeliveryRefs(inviteId: string, refs: { dmConversationId?: string; dmMessageId?: string; notificationId?: string }): Promise<void>;
  getInvite(viewerId: string, inviteId: string): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null>;
  respondInvite(userId: string, inviteId: string, input: WatchRespondInviteInput): Promise<WatchInviteRespondResult>;
  syncPlayback(actorId: string, partyId: string, input: WatchPartySyncInput): Promise<WatchPartyState>;
  updateSettings(actorId: string, partyId: string, input: WatchSettingsInput, ctx?: WatchViewerContext): Promise<WatchSettingsResult>;
  mutateQueue(actorId: string, partyId: string, input: WatchQueueMutationInput): Promise<WatchPartyState>;
  moderateMember(actorId: string, partyId: string, input: WatchModerationInput): Promise<WatchModerationResult>;
  updateMediaState(userId: string, partyId: string, input: { micEnabled: boolean; camEnabled: boolean }): Promise<WatchPartyState>;
  setHandRaised(userId: string, partyId: string, raised: boolean): Promise<WatchPartyState>;
  triggerEffect(senderId: string, partyId: string, input: { command: WatchEffectKind; arg?: string | undefined; idempotencyKey: string; senderDisplayName?: string | undefined; senderUsername?: string | undefined }): Promise<WatchEffectBroadcast>;
  postChat(senderId: string, partyId: string, input: WatchPostChatInput): Promise<WatchPartyChatRecord>;
  listChat(viewerId: string, partyId: string, cursor: string | undefined, limit: number, ctx?: WatchViewerContext): Promise<WatchChatPage>;
  sweepInactiveRooms(): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }>;
  isReady(): Promise<boolean>;
}

export class UnavailableWatchRepository implements WatchRepository {
  async createParty(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listParties(): Promise<WatchPartyPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async getLobby(): Promise<WatchLobbyResponse> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listPublicParties(): Promise<WatchPartyPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async getParty(): Promise<WatchPartyState | null> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async joinParty(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async leaveParty(): Promise<WatchLeaveResult> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async createInvites(): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async attachInviteDeliveryRefs(): Promise<void> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async getInvite(): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async respondInvite(): Promise<WatchInviteRespondResult> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async syncPlayback(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async updateSettings(): Promise<WatchSettingsResult> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async mutateQueue(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async moderateMember(): Promise<WatchModerationResult> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async updateMediaState(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async setHandRaised(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async triggerEffect(): Promise<WatchEffectBroadcast> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async postChat(): Promise<WatchPartyChatRecord> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listChat(): Promise<WatchChatPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async sweepInactiveRooms(): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }> { return { endedPartyIds: [], expiredInvites: [] }; }
  async isReady(): Promise<boolean> { return false; }
}
