import {
  extractYouTubeVideoId,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_PARTICIPANTS,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchControlPolicy,
  type WatchInviteStatus,
  type WatchPlaybackStatus,
  type WatchQueueItem,
  type WatchRoomState,
  type WatchRoomTheme,
} from '@genx/shared-types';
import {
  computeEffectivePositionMs,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyMemberRecord,
  type WatchPartyRecord,
  type WatchPartyState,
} from './repository.js';

export type PrismaPartyRow = {
  id: string;
  hostId: string;
  title: string;
  videoTitle: string;
  sourceType: string;
  sourceUrl: string;
  isPrivate: boolean;
  roomState: string;
  controlPolicy: string;
  locked: boolean;
  theme: string;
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

export function toPartyRecord(p: PrismaPartyRow): WatchPartyRecord {
  return {
    id: p.id,
    hostId: p.hostId,
    title: p.title,
    videoTitle: p.videoTitle,
    sourceType: p.sourceType,
    sourceUrl: p.sourceUrl,
    videoId: p.sourceType === 'YOUTUBE' ? extractYouTubeVideoId(p.sourceUrl) : null,
    isPrivate: p.isPrivate,
    roomState: p.roomState as WatchRoomState,
    controlPolicy: p.controlPolicy as WatchControlPolicy,
    locked: p.locked,
    theme: p.theme as WatchRoomTheme,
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
  return {
    userId: m.userId,
    role: m.role === 'HOST' ? 'HOST' : 'GUEST',
    username: m.username || short,
    displayName: m.displayName || m.username || short,
    avatarUrl: m.avatarUrl ?? null,
    micEnabled: m.micEnabled,
    camEnabled: m.camEnabled,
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
  return {
    id: c.id,
    partyId: c.partyId,
    senderId: c.senderId,
    senderUsername: c.senderUsername || short,
    senderDisplayName: c.senderDisplayName || c.senderUsername || short,
    senderAvatarUrl: c.senderAvatarUrl ?? null,
    kind: c.kind === 'SYSTEM' ? 'SYSTEM' : 'TEXT',
    body: c.body,
    createdAt: c.createdAt,
  };
}

export function toPartyState(
  p: PrismaPartyRow,
  membersRaw: PrismaMemberRow[],
  nowMs: number,
  invitesRaw?: PrismaInviteRow[],
): WatchPartyState {
  const rec = toPartyRecord(p);
  const activeMembers = membersRaw.filter((m) => m.active).map(toMemberRecord);
  const activeCameraCount = activeMembers.filter((m) => m.camEnabled).length;
  const activeMicCount = activeMembers.filter((m) => m.micEnabled).length;
  return {
    ...rec,
    effectivePositionMs: computeEffectivePositionMs(rec, nowMs),
    serverNowMs: nowMs,
    memberCount: activeMembers.length,
    activeCameraCount,
    activeMicCount,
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
