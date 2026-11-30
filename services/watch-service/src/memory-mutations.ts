import { randomUUID } from 'node:crypto';
import {
  extractYouTubeVideoId,
  WATCH_INACTIVITY_TIMEOUT_MS,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchQueueItem,
} from '@genx/shared-types';
import {
  InvalidWatchSourceError,
  MediaLimitError,
  PartyEndedError,
  PartyHostOnlyError,
  PartyVersionConflictError,
  type WatchModerationInput,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyMemberRecord,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchPostChatInput,
  type WatchQueueMutationInput,
  type WatchSettingsInput,
} from './repository.js';
import { normalizeWatchSource, sanitizeWatchText } from './sanitize.js';

export interface MemoryRoomStores {
  parties: Map<string, WatchPartyRecord>;
  members: Map<string, WatchPartyMemberRecord[]>;
  invites: Map<string, WatchPartyInviteRecord>;
  bans: Map<string, Set<string>>;
  chats: Map<string, WatchPartyChatRecord[]>;
  ops: Map<string, string>;
  chatOps: Map<string, WatchPartyChatRecord>;
  nowMs: () => number;
  toState: (partyId: string, includeInvites?: boolean) => WatchPartyState;
}

export function mutateMemoryQueue(
  s: MemoryRoomStores,
  actorId: string,
  isHost: boolean,
  partyId: string,
  input: WatchQueueMutationInput,
): WatchPartyState {
  const p = s.parties.get(partyId)!;
  if (p.roomState !== 'ACTIVE') throw new PartyEndedError();
  if (p.controlPolicy === 'HOST_ONLY' && !isHost && input.action !== 'ADD') throw new PartyHostOnlyError();

  if (input.action === 'ADD' && input.url) {
    const videoId = extractYouTubeVideoId(input.url);
    if (!videoId) throw new InvalidWatchSourceError();
    if (p.queue.length < WATCH_MAX_QUEUE_ITEMS) {
      const item: WatchQueueItem = {
        id: randomUUID().slice(0, 12),
        videoId,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        title: sanitizeWatchText(input.title ?? `YouTube (${videoId})`, 160),
        addedBy: actorId,
        addedByName: sanitizeWatchText(input.addedByName ?? 'Member', 80),
      };
      p.queue = [...p.queue, item];
    }
  } else if (input.action === 'REMOVE' && input.itemId) {
    p.queue = p.queue.filter((q) => q.id !== input.itemId);
  } else if (input.action === 'PLAY_NEXT' || (input.action === 'PLAY_ITEM' && input.itemId)) {
    const target = input.action === 'PLAY_NEXT' ? p.queue[0] : p.queue.find((q) => q.id === input.itemId);
    if (target) {
      p.queue = p.queue.filter((q) => q.id !== target.id);
      p.sourceUrl = target.url;
      p.videoId = target.videoId;
      p.videoTitle = target.title;
      p.positionMs = 0;
      p.status = 'PLAYING';
      p.serverTimestampMs = s.nowMs();
      p.version += 1;
    }
  }
  p.lastActivityAt = new Date(s.nowMs());
  return s.toState(partyId, isHost);
}

export function moderateMemoryMember(
  s: MemoryRoomStores,
  hostId: string,
  partyId: string,
  input: WatchModerationInput,
): { party: WatchPartyState; systemMessage: WatchPartyChatRecord | null } {
  const p = s.parties.get(partyId)!;
  const list = s.members.get(partyId) ?? [];
  const target = list.find((m) => m.userId === input.targetUserId);
  let body = '';

  if (input.action === 'KICK' || input.action === 'BAN') {
    if (target) { target.active = false; target.micEnabled = false; target.camEnabled = false; }
    for (const inv of s.invites.values()) {
      if (inv.partyId === partyId && inv.inviteeId === input.targetUserId) inv.status = 'EXPIRED';
    }
    if (input.action === 'BAN') s.bans.get(partyId)?.add(input.targetUserId);
    body = input.action === 'BAN' ? 'A participant was removed and banned from the room.' : 'A participant was removed from the room.';
  } else if (input.action === 'TRANSFER_HOST' && target) {
    p.hostId = input.targetUserId;
    for (const m of list) m.role = m.userId === input.targetUserId ? 'HOST' : 'GUEST';
    body = 'Host privileges were transferred.';
  } else if (input.action === 'MUTE_VOICE' && target) {
    target.micEnabled = false;
    body = 'Host muted a participant microphone.';
  }

  const msg: WatchPartyChatRecord | null = body
    ? { id: randomUUID(), partyId, senderId: hostId, senderUsername: 'system', senderDisplayName: 'Room', senderAvatarUrl: null, kind: 'SYSTEM', body, createdAt: new Date(s.nowMs()) }
    : null;
  if (msg) s.chats.get(partyId)?.unshift(msg);
  return { party: s.toState(partyId, true), systemMessage: msg };
}

export function updateMemoryMediaState(
  s: MemoryRoomStores,
  userId: string,
  isHost: boolean,
  partyId: string,
  input: { micEnabled: boolean; camEnabled: boolean },
): WatchPartyState {
  const list = (s.members.get(partyId) ?? []).filter((m) => m.active);
  if (input.camEnabled && list.filter((m) => m.userId !== userId && m.camEnabled).length >= WATCH_MAX_ACTIVE_CAMERAS) {
    throw new MediaLimitError('CAMERA', `Camera limit reached (max ${WATCH_MAX_ACTIVE_CAMERAS}).`);
  }
  if (input.micEnabled && list.filter((m) => m.userId !== userId && m.micEnabled).length >= WATCH_MAX_ACTIVE_MICS) {
    throw new MediaLimitError('MIC', `Microphone limit reached (max ${WATCH_MAX_ACTIVE_MICS}).`);
  }
  const me = list.find((m) => m.userId === userId);
  if (me) { me.micEnabled = input.micEnabled; me.camEnabled = input.camEnabled; }
  return s.toState(partyId, isHost);
}

export function postMemoryChat(
  s: MemoryRoomStores,
  senderId: string,
  partyId: string,
  input: WatchPostChatInput,
): WatchPartyChatRecord {
  const opKey = `${senderId}:${input.idempotencyKey}`;
  const prior = s.chatOps.get(opKey);
  if (prior) return prior;
  const body = sanitizeWatchText(input.body, 500);
  if (!body) throw new InvalidWatchSourceError('Message cannot be empty');
  const short = `user_${senderId.slice(0, 6)}`;
  const rec: WatchPartyChatRecord = {
    id: randomUUID(),
    partyId,
    senderId,
    senderUsername: input.senderUsername || short,
    senderDisplayName: input.senderDisplayName || input.senderUsername || short,
    senderAvatarUrl: input.senderAvatarUrl ?? null,
    kind: 'TEXT',
    body,
    createdAt: new Date(s.nowMs()),
  };
  s.chats.get(partyId)?.unshift(rec);
  s.chatOps.set(opKey, rec);
  const p = s.parties.get(partyId);
  if (p) p.lastActivityAt = new Date(s.nowMs());
  return rec;
}

export function sweepMemoryInactiveRooms(s: MemoryRoomStores): { endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] } {
  const now = s.nowMs();
  const cutoff = now - WATCH_INACTIVITY_TIMEOUT_MS;
  const endedPartyIds: string[] = [];
  const expiredInvites: WatchPartyInviteRecord[] = [];
  for (const p of s.parties.values()) {
    if (p.roomState === 'ACTIVE' && p.lastActivityAt.getTime() < cutoff) {
      p.roomState = 'ENDED';
      p.status = 'PAUSED';
      p.endedAt = new Date(now);
      endedPartyIds.push(p.id);
      for (const m of s.members.get(p.id) ?? []) { m.active = false; m.micEnabled = false; m.camEnabled = false; }
      for (const inv of s.invites.values()) {
        if (inv.partyId === p.id && inv.status === 'PENDING') {
          inv.status = 'ROOM_ENDED';
          expiredInvites.push({ ...inv });
        }
      }
    }
  }
  for (const inv of s.invites.values()) {
    if (inv.status === 'PENDING' && inv.expiresAt.getTime() <= now) {
      inv.status = 'EXPIRED';
      expiredInvites.push({ ...inv });
    }
  }
  return { endedPartyIds, expiredInvites };
}

export function syncMemoryPlayback(
  s: MemoryRoomStores,
  actorId: string,
  isHost: boolean,
  partyId: string,
  input: WatchPartySyncInput,
): WatchPartyState {
  const opKey = `${actorId}:${input.idempotencyKey}`;
  if (s.ops.has(opKey)) return s.toState(partyId, isHost);
  const p = s.parties.get(partyId)!;
  if (p.roomState !== 'ACTIVE') throw new PartyEndedError();
  if (p.controlPolicy === 'HOST_ONLY' && !isHost) throw new PartyHostOnlyError();
  if (p.version !== input.expectedVersion) throw new PartyVersionConflictError();
  if (input.sourceUrl) {
    try {
      const norm = normalizeWatchSource(p.sourceType as 'YOUTUBE' | 'HLS' | 'MP4', input.sourceUrl);
      p.sourceUrl = norm.sourceUrl;
      p.videoId = norm.videoId;
    } catch { throw new InvalidWatchSourceError(); }
    p.videoTitle = sanitizeWatchText(input.videoTitle ?? 'YouTube Video', 160) || 'YouTube Video';
  } else if (input.videoTitle) {
    p.videoTitle = sanitizeWatchText(input.videoTitle, 160) || p.videoTitle;
  }
  p.status = input.status;
  p.positionMs = input.positionMs;
  p.playbackRate = input.playbackRate;
  p.serverTimestampMs = s.nowMs();
  p.version += 1;
  p.lastActivityAt = new Date(s.nowMs());
  s.ops.set(opKey, partyId);
  return s.toState(partyId, isHost);
}

export function updateMemorySettings(s: MemoryRoomStores, partyId: string, input: WatchSettingsInput): WatchPartyState {
  const p = s.parties.get(partyId)!;
  if (input.title) p.title = sanitizeWatchText(input.title, 140) || p.title;
  if (input.controlPolicy) p.controlPolicy = input.controlPolicy;
  if (input.locked !== undefined) p.locked = input.locked;
  if (input.theme) p.theme = input.theme;
  p.lastActivityAt = new Date(s.nowMs());
  return s.toState(partyId, true);
}
