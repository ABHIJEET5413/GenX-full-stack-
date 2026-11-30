import type { z } from 'zod';
import type {
  WatchControlPolicy,
  WatchInviteStatus,
  WatchPlaybackStatus,
  WatchQueueItem,
  WatchRoomState,
  WatchRoomTheme,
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

export type WatchPartyMemberRecord = {
  userId: string;
  role: 'HOST' | 'GUEST';
  username: string;
  displayName: string;
  avatarUrl: string | null;
  micEnabled: boolean;
  camEnabled: boolean;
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
  roomState: WatchRoomState;
  controlPolicy: WatchControlPolicy;
  locked: boolean;
  theme: WatchRoomTheme;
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
  kind: 'TEXT' | 'SYSTEM';
  body: string;
  createdAt: Date;
};

export type WatchPartySummary = WatchPartyRecord & {
  effectivePositionMs: number;
  memberCount: number;
  myInviteId?: string | null;
  myInviteStatus?: WatchInviteStatus | null;
  limits: { maxParticipants: number; maxActiveCameras: number; maxActiveMics: number; maxQueueItems: number };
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
export class PartyBannedError extends Error { constructor() { super('You cannot join this watch room'); } }
export class PartyLockedError extends Error { constructor() { super('The host has locked this room'); } }
export class PartyFullError extends Error { constructor() { super('This watch room is full (max 12 participants)'); } }
export class PartyEndedError extends Error { constructor() { super('This watch room has already ended'); } }
export class PartyHostOnlyError extends Error { constructor() { super('Only the host can perform this action'); } }
export class PartyVersionConflictError extends Error { constructor() { super('Playback state version conflict'); } }
export class InviteNotFoundError extends Error { constructor() { super('Invite not found'); } }
export class InviteExpiredError extends Error { constructor(msg = 'This invite is no longer valid') { super(msg); } }
export class MediaLimitError extends Error { constructor(public readonly kind: 'CAMERA' | 'MIC', msg: string) { super(msg); } }
export class InvalidWatchSourceError extends Error { constructor(msg = 'Please enter a valid YouTube link or video ID') { super(msg); } }

export interface WatchRepository {
  createParty(hostId: string, input: CreateWatchPartyInput): Promise<WatchPartyState>;
  listParties(viewerId: string, cursor: string | undefined, limit: number): Promise<WatchPartyPage>;
  getParty(viewerId: string, partyId: string): Promise<WatchPartyState | null>;
  joinParty(userId: string, partyId: string, input?: WatchJoinInput): Promise<WatchPartyState>;
  leaveParty(userId: string, partyId: string, endRoomForAll?: boolean): Promise<WatchLeaveResult>;
  createInvites(inviterId: string, partyId: string, recipientIds: string[]): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }>;
  attachInviteDeliveryRefs(inviteId: string, refs: { dmConversationId?: string; dmMessageId?: string; notificationId?: string }): Promise<void>;
  getInvite(viewerId: string, inviteId: string): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null>;
  respondInvite(userId: string, inviteId: string, input: WatchRespondInviteInput): Promise<WatchInviteRespondResult>;
  syncPlayback(actorId: string, partyId: string, input: WatchPartySyncInput): Promise<WatchPartyState>;
  updateSettings(hostId: string, partyId: string, input: WatchSettingsInput): Promise<WatchPartyState>;
  mutateQueue(actorId: string, partyId: string, input: WatchQueueMutationInput): Promise<WatchPartyState>;
  moderateMember(hostId: string, partyId: string, input: WatchModerationInput): Promise<{ party: WatchPartyState; systemMessage: WatchPartyChatRecord | null }>;
  updateMediaState(userId: string, partyId: string, input: { micEnabled: boolean; camEnabled: boolean }): Promise<WatchPartyState>;
  postChat(senderId: string, partyId: string, input: WatchPostChatInput): Promise<WatchPartyChatRecord>;
  listChat(viewerId: string, partyId: string, cursor: string | undefined, limit: number): Promise<WatchChatPage>;
  sweepInactiveRooms(): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }>;
  isReady(): Promise<boolean>;
}

export class UnavailableWatchRepository implements WatchRepository {
  async createParty(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listParties(): Promise<WatchPartyPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async getParty(): Promise<WatchPartyState | null> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async joinParty(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async leaveParty(): Promise<WatchLeaveResult> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async createInvites(): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async attachInviteDeliveryRefs(): Promise<void> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async getInvite(): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async respondInvite(): Promise<WatchInviteRespondResult> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async syncPlayback(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async updateSettings(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async mutateQueue(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async moderateMember(): Promise<{ party: WatchPartyState; systemMessage: WatchPartyChatRecord | null }> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async updateMediaState(): Promise<WatchPartyState> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async postChat(): Promise<WatchPartyChatRecord> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async listChat(): Promise<WatchChatPage> { throw new Error('WATCH_PERSISTENCE_UNAVAILABLE'); }
  async sweepInactiveRooms(): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }> { return { endedPartyIds: [], expiredInvites: [] }; }
  async isReady(): Promise<boolean> { return false; }
}
