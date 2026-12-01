import {
  extractYouTubeVideoId,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_PARTICIPANTS,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchControlPolicy,
  type WatchInviteStatus,
  type WatchMemberRole,
  type WatchPlaybackStatus,
  type WatchQueueItem,
  type WatchRoomPrivacy,
  type WatchRoomState,
  type WatchRoomTheme,
  type WatchVoicePolicy,
} from '@genx/shared-types';
import {
  computeEffectivePositionMs,
  type WatchAvatarPreview,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyMemberRecord,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchPartySummary,
} from './repository.js';

export type PrismaPartyRow = {
  id: string;
  hostId: string;
  title: string;
  videoTitle: string;
  sourceType: string;
  sourceUrl: string;
  isPrivate: boolean;
  privacy: string;
  roomState: string;
  controlPolicy: string;
  voicePolicy: string;
  locked: boolean;
  slowModeSec: number;
  chatFilterEnabled: boolean;
  theme: string;
  tags: unknown;
  language: string;
  shareCode: string | null;
  activeMemberCount: number;
  chatClearedAt: Date | null;
  livekitRoomName: string | null;
  queue: unknown;
  status: string;
  positionMs: number;
  playbackRate: number;
  serverTimestampMs: bigint;
  version: number;
  lastActivityAt: Date;
  endedAt: Date | null;
  createdAt: Date;
};

export type PrismaMemberRow = {
  userId: string;
  role: string;
  username: string | null;
  displayName: string | null;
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

export type PrismaInviteRow = {
  id: string;
  partyId: string;
  inviterId: string;
  inviteeId: string;
  status: string;
  dmConversationId: string | null;
  dmMessageId: string | null;
  notificationId: string | null;
  expiresAt: Date;
  respondedAt: Date | null;
  createdAt: Date;
};

export type PrismaChatRow = {
  id: string;
  partyId: string;
  senderId: string;
  senderUsername: string | null;
  senderDisplayName: string | null;
  senderAvatarUrl: string | null;
  kind: string;
  body: string;
  meta: unknown;
  createdAt: Date;
};

export function parseQueueJson(raw: unknown): WatchQueueItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (x): x is WatchQueueItem =>
      typeof x === 'object' &&
      x !== null &&
      typeof (x as WatchQueueItem).id === 'string' &&
      typeof (x as WatchQueueItem).videoId === 'string' &&
      typeof (x as WatchQueueItem).url === 'string' &&
      typeof (x as WatchQueueItem).title === 'string',
  );
}

export function parseTagsJson(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === 'string' && x.length > 0).slice(0, 4);
}

export function toPartyRecord(p: PrismaPartyRow): WatchPartyRecord {
  const privacy = (p.privacy === 'PUBLIC' || p.privacy === 'FRIENDS' || p.privacy === 'PRIVATE'
    ? p.privacy
    : p.isPrivate
      ? 'PRIVATE'
      : 'PUBLIC') as WatchRoomPrivacy;
  return {
    id: p.id,
    hostId: p.hostId,
    title: p.title,
    videoTitle: p.videoTitle,
    sourceType: p.sourceType,
    sourceUrl: p.sourceUrl,
    videoId: p.sourceType === 'YOUTUBE' ? extractYouTubeVideoId(p.sourceUrl) : null,
    isPrivate: privacy === 'PRIVATE',
    privacy,
    roomState: p.roomState as WatchRoomState,
    controlPolicy: p.controlPolicy as WatchControlPolicy,
    voicePolicy: (p.voicePolicy === 'STAGE_APPROVAL' || p.voicePolicy === 'HOST_MOD_ONLY' ? p.voicePolicy : 'OPEN') as WatchVoicePolicy,
    locked: p.locked,
    slowModeSec: p.slowModeSec ?? 0,
    chatFilterEnabled: p.chatFilterEnabled ?? true,
    theme: p.theme as WatchRoomTheme,
    tags: parseTagsJson(p.tags),
    language: p.language || 'en',
    shareCode: p.shareCode ?? null,
    activeMemberCount: p.activeMemberCount ?? 1,
    chatClearedAt: p.chatClearedAt ?? null,
    livekitRoomName: p.livekitRoomName,
    queue: parseQueueJson(p.queue),
    status: p.status as WatchPlaybackStatus,
    positionMs: p.positionMs,
    playbackRate: p.playbackRate,
    serverTimestampMs: Number(p.serverTimestampMs),
    version: p.version,
    lastActivityAt: p.lastActivityAt,
    endedAt: p.endedAt,
    createdAt: p.createdAt,
  };
}

export function toMemberRecord(m: PrismaMemberRow): WatchPartyMemberRecord {
  const short = `user_${m.userId.slice(0, 6)}`;
  const role: WatchMemberRole = m.role === 'HOST' ? 'HOST' : m.role === 'MODERATOR' ? 'MODERATOR' : 'GUEST';
  return {
    userId: m.userId,
    role,
    username: m.username || short,
    displayName: m.displayName || m.username || short,
    avatarUrl: m.avatarUrl ?? null,
    micEnabled: m.micEnabled,
    camEnabled: m.camEnabled,
    canSpeak: m.canSpeak,
    handRaised: m.handRaised,
    isViewOnly: m.isViewOnly,
    chatMutedUntil: m.chatMutedUntil ?? null,
    active: m.active,
    joinedAt: m.joinedAt,
  };
}

export function toInviteRecord(i: PrismaInviteRow): WatchPartyInviteRecord {
  return {
    id: i.id,
    partyId: i.partyId,
    inviterId: i.inviterId,
    inviteeId: i.inviteeId,
    status: i.status as WatchInviteStatus,
    dmConversationId: i.dmConversationId,
    dmMessageId: i.dmMessageId,
    notificationId: i.notificationId,
    expiresAt: i.expiresAt,
    respondedAt: i.respondedAt,
    createdAt: i.createdAt,
  };
}

export function toChatRecord(c: PrismaChatRow): WatchPartyChatRecord {
  const short = `user_${c.senderId.slice(0, 6)}`;
  const kind = c.kind === 'SYSTEM' ? 'SYSTEM' : c.kind === 'EFFECT' ? 'EFFECT' : 'TEXT';
  return {
    id: c.id,
    partyId: c.partyId,
    senderId: c.senderId,
    senderUsername: c.senderUsername || short,
    senderDisplayName: c.senderDisplayName || c.senderUsername || short,
    senderAvatarUrl: c.senderAvatarUrl ?? null,
    kind,
    body: c.body,
    meta: c.meta && typeof c.meta === 'object' ? (c.meta as Record<string, unknown>) : null,
    createdAt: c.createdAt,
  };
}

export function toPartyState(
  p: PrismaPartyRow,
  membersRaw: PrismaMemberRow[],
  nowMs: number,
  invitesRaw?: PrismaInviteRow[],
  includeShareCode = false,
): WatchPartyState {
  const rec = toPartyRecord(p);
  const activeMembers = membersRaw.filter((m) => m.active).map(toMemberRecord);
  return {
    ...rec,
    shareCode: includeShareCode ? rec.shareCode : null,
    effectivePositionMs: computeEffectivePositionMs(rec, nowMs),
    serverNowMs: nowMs,
    memberCount: activeMembers.length,
    activeCameraCount: activeMembers.filter((m) => m.camEnabled).length,
    activeMicCount: activeMembers.filter((m) => m.micEnabled).length,
    skipVoteCount: 0,
    members: activeMembers,
    ...(invitesRaw ? { pendingInvites: invitesRaw.map(toInviteRecord) } : {}),
    limits: {
      maxParticipants: WATCH_MAX_PARTICIPANTS,
      maxActiveCameras: WATCH_MAX_ACTIVE_CAMERAS,
      maxActiveMics: WATCH_MAX_ACTIVE_MICS,
      maxQueueItems: WATCH_MAX_QUEUE_ITEMS,
    },
  };
}

export function toPartySummary(
  p: PrismaPartyRow,
  membersRaw: PrismaMemberRow[],
  viewerId: string,
  nowMs: number,
  myInv?: PrismaInviteRow | null,
): WatchPartySummary {
  const rec = toPartyRecord(p);
  const active = membersRaw.filter((m) => m.active).map(toMemberRecord);
  const hostMember = active.find((m) => m.userId === rec.hostId) ?? membersRaw.map(toMemberRecord).find((m) => m.userId === rec.hostId);
  const host: WatchAvatarPreview = {
    userId: rec.hostId,
    username: hostMember?.username ?? `user_${rec.hostId.slice(0, 6)}`,
    displayName: hostMember?.displayName ?? 'Host',
    avatarUrl: hostMember?.avatarUrl ?? null,
  };
  return {
    ...rec,
    shareCode: rec.hostId === viewerId ? rec.shareCode : null,
    effectivePositionMs: computeEffectivePositionMs(rec, nowMs),
    memberCount: active.length,
    activeMicCount: active.filter((m) => m.micEnabled).length,
    host,
    participantPreviews: active.slice(0, 5).map((m) => ({
      userId: m.userId,
      username: m.username,
      displayName: m.displayName,
      avatarUrl: m.avatarUrl,
    })),
    myInviteId: myInv?.id ?? null,
    myInviteStatus: (myInv?.status as WatchInviteStatus | undefined) ?? null,
    myInviteExpiresAt: myInv?.expiresAt ?? null,
    limits: {
      maxParticipants: WATCH_MAX_PARTICIPANTS,
      maxActiveCameras: WATCH_MAX_ACTIVE_CAMERAS,
      maxActiveMics: WATCH_MAX_ACTIVE_MICS,
      maxQueueItems: WATCH_MAX_QUEUE_ITEMS,
    },
  };
}
