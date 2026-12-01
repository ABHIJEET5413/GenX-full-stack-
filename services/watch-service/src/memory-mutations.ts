import { randomBytes, randomUUID } from 'node:crypto';
import {
  extractYouTubeVideoId,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchQueueItem,
} from '@genx/shared-types';
import {
  InvalidWatchSourceError,
  PartyEndedError,
  PartyHostOnlyError,
  PartyModeratorOnlyError,
  PartyViewOnlyError,
  type WatchModerationInput,
  type WatchModerationResult,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyMemberRecord,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchQueueMutationInput,
  type WatchSettingsInput,
  type WatchSettingsResult,
  type WatchViewerContext,
} from './repository.js';
import { sanitizeWatchText } from './sanitize.js';

export interface MemoryRoomStores {
  parties: Map<string, WatchPartyRecord>;
  members: Map<string, WatchPartyMemberRecord[]>;
  invites: Map<string, WatchPartyInviteRecord>;
  bans: Map<string, Set<string>>;
  chats: Map<string, WatchPartyChatRecord[]>;
  ops: Map<string, string>;
  chatOps: Map<string, WatchPartyChatRecord>;
  lastChatAt: Map<string, number>;
  skipVotes: Map<string, Set<string>>;
  nowMs: () => number;
  toState: (partyId: string, includeInvites?: boolean) => WatchPartyState;
}

const makeSysMsg = (s: MemoryRoomStores, partyId: string, actorId: string, body: string): WatchPartyChatRecord => {
  const msg: WatchPartyChatRecord = {
    id: randomUUID(),
    partyId,
    senderId: actorId,
    senderUsername: 'system',
    senderDisplayName: 'Room',
    senderAvatarUrl: null,
    kind: 'SYSTEM',
    body,
    createdAt: new Date(s.nowMs()),
  };
  s.chats.get(partyId)?.unshift(msg);
  return msg;
};

export function mutateMemoryQueue(
  s: MemoryRoomStores,
  actorId: string,
  role: 'HOST' | 'MODERATOR' | 'GUEST',
  isViewOnly: boolean,
  partyId: string,
  input: WatchQueueMutationInput,
): WatchPartyState {
  if (isViewOnly) throw new PartyViewOnlyError();
  const p = s.parties.get(partyId)!;
  if (p.roomState !== 'ACTIVE') throw new PartyEndedError();
  const privileged = role === 'HOST' || role === 'MODERATOR';
  const canManage = privileged || p.controlPolicy === 'EVERYONE';
  const voteOnly = input.action === 'ADD' || input.action === 'UPVOTE' || input.action === 'VOTE_SKIP';
  if (!canManage && !voteOnly) throw new PartyHostOnlyError();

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
        votes: [actorId],
      };
      p.queue = [...p.queue, item];
    }
  } else if (input.action === 'REMOVE' && input.itemId) {
    p.queue = p.queue.filter((q) => q.id !== input.itemId);
  } else if (input.action === 'REORDER' && input.itemId && input.direction) {
    const idx = p.queue.findIndex((q) => q.id === input.itemId);
    const swap = input.direction === 'UP' ? idx - 1 : idx + 1;
    if (idx >= 0 && swap >= 0 && swap < p.queue.length) {
      const next = [...p.queue];
      const moved = next[idx]!;
      next[idx] = next[swap]!;
      next[swap] = moved;
      p.queue = next;
    }
  } else if (input.action === 'UPVOTE' && input.itemId) {
    p.queue = p.queue.map((q) => {
      if (q.id !== input.itemId) return q;
      const cur = new Set(q.votes ?? []);
      if (cur.has(actorId)) cur.delete(actorId);
      else cur.add(actorId);
      return { ...q, votes: [...cur] };
    });
  } else if (input.action === 'VOTE_SKIP') {
    let voters = s.skipVotes.get(partyId);
    if (!voters) { voters = new Set(); s.skipVotes.set(partyId, voters); }
    voters.add(actorId);
    const eligibleCount = Math.max(1, (s.members.get(partyId) ?? []).filter((m) => m.active && !m.isViewOnly).length);
    if (voters.size >= Math.max(1, Math.ceil(eligibleCount / 2)) && p.queue.length > 0) {
      voters.clear();
      const target = p.queue[0]!;
      p.queue = p.queue.slice(1);
      p.sourceUrl = target.url;
      p.videoId = target.videoId;
      p.videoTitle = target.title;
      p.positionMs = 0;
      p.status = 'PLAYING';
      p.serverTimestampMs = s.nowMs();
      p.version += 1;
      makeSysMsg(s, partyId, actorId, `Vote-skip passed — now playing "${target.title}".`);
    }
  } else if (input.action === 'PLAY_NEXT' || (input.action === 'PLAY_ITEM' && input.itemId)) {
    const target = input.action === 'PLAY_NEXT' ? p.queue[0] : p.queue.find((q) => q.id === input.itemId);
    if (target) {
      s.skipVotes.get(partyId)?.clear();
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
  return s.toState(partyId, privileged);
}

export function moderateMemoryMember(
  s: MemoryRoomStores,
  actorId: string,
  actorRole: 'HOST' | 'MODERATOR' | 'GUEST',
  partyId: string,
  input: WatchModerationInput,
): WatchModerationResult {
  if (actorRole === 'GUEST') throw new PartyModeratorOnlyError();
  const isHost = actorRole === 'HOST';
  const p = s.parties.get(partyId)!;
  const list = s.members.get(partyId) ?? [];

  if (input.action === 'CLEAR_CHAT') {
    p.chatClearedAt = new Date(s.nowMs());
    s.chats.set(partyId, []);
    const msg = makeSysMsg(s, partyId, actorId, 'Chat history was cleared by a moderator.');
    return { party: s.toState(partyId, isHost), systemMessage: msg, clearedChat: true };
  }

  const targetId = input.targetUserId!;
  const target = list.find((m) => m.userId === targetId);
  if ((input.action === 'TRANSFER_HOST' || input.action === 'PROMOTE_MOD' || input.action === 'DEMOTE_MOD') && !isHost) {
    throw new PartyHostOnlyError();
  }
  if ((input.action === 'KICK' || input.action === 'BAN' || input.action === 'MUTE_VOICE' || input.action === 'MUTE_CHAT' || input.action === 'REVOKE_SPEAKER') && (targetId === p.hostId || (!isHost && target?.role === 'MODERATOR'))) {
    throw new PartyHostOnlyError();
  }

  let body = '';
  if (input.action === 'KICK' || input.action === 'BAN') {
    if (target) { target.active = false; target.micEnabled = false; target.camEnabled = false; target.handRaised = false; target.canSpeak = false; }
    for (const inv of s.invites.values()) { if (inv.partyId === partyId && inv.inviteeId === targetId) inv.status = 'EXPIRED'; }
    if (input.action === 'BAN') s.bans.get(partyId)?.add(targetId);
    p.activeMemberCount = list.filter((m) => m.active).length;
    body = input.action === 'BAN' ? `${target?.displayName ?? 'A participant'} was removed and banned.` : `${target?.displayName ?? 'A participant'} was removed from the room.`;
  } else if (input.action === 'TRANSFER_HOST' && target) {
    p.hostId = targetId;
    for (const m of list) {
      if (m.userId === targetId) { m.role = 'HOST'; m.canSpeak = true; }
      else if (m.role === 'HOST') m.role = 'MODERATOR';
    }
    body = `${target.displayName} is now the room host.`;
  } else if (input.action === 'PROMOTE_MOD' && target) {
    target.role = 'MODERATOR'; target.canSpeak = true; target.handRaised = false;
    body = `${target.displayName} was promoted to Moderator.`;
  } else if (input.action === 'DEMOTE_MOD' && target) {
    target.role = 'GUEST';
    body = `${target.displayName} is no longer a Moderator.`;
  } else if (input.action === 'MUTE_VOICE' && target) {
    target.micEnabled = false;
    body = `${target.displayName}'s microphone was muted.`;
  } else if (input.action === 'MUTE_CHAT' && target) {
    const dur = input.durationSec ?? 300;
    target.chatMutedUntil = new Date(s.nowMs() + dur * 1000);
    body = `${target.displayName} was muted in chat for ${Math.round(dur / 60)}m.`;
  } else if (input.action === 'APPROVE_SPEAKER' && target) {
    target.canSpeak = true; target.handRaised = false;
    body = `${target.displayName} was invited onto the stage to speak.`;
  } else if (input.action === 'REVOKE_SPEAKER' && target) {
    target.canSpeak = false; target.micEnabled = false; target.camEnabled = false; target.handRaised = false;
    body = `${target.displayName} returned to the audience.`;
  }

  return { party: s.toState(partyId, isHost), systemMessage: body ? makeSysMsg(s, partyId, actorId, body) : null };
}

export function updateMemorySettings(
  s: MemoryRoomStores,
  actorId: string,
  actorRole: 'HOST' | 'MODERATOR' | 'GUEST',
  partyId: string,
  input: WatchSettingsInput,
  ctx?: WatchViewerContext,
): WatchSettingsResult {
  if (actorRole === 'GUEST') throw new PartyModeratorOnlyError();
  const isHost = actorRole === 'HOST';
  const hostOnly =
    input.privacy !== undefined || input.controlPolicy !== undefined || input.voicePolicy !== undefined ||
    input.title !== undefined || input.rotateShareCode !== undefined || input.revokeShareCode !== undefined;
  if (hostOnly && !isHost) throw new PartyHostOnlyError();

  const p = s.parties.get(partyId)!;
  const evictedUserIds: string[] = [];
  let sysText = '';

  if (input.title) p.title = sanitizeWatchText(input.title, 140) || p.title;
  if (input.controlPolicy) p.controlPolicy = input.controlPolicy;
  if (input.locked !== undefined) p.locked = input.locked;
  if (input.slowModeSec !== undefined) p.slowModeSec = input.slowModeSec;
  if (input.chatFilterEnabled !== undefined) p.chatFilterEnabled = input.chatFilterEnabled;
  if (input.theme) p.theme = input.theme;
  if (input.tags) p.tags = input.tags.map((t) => sanitizeWatchText(t, 24)).filter(Boolean).slice(0, 4);
  if (input.language) p.language = sanitizeWatchText(input.language, 16) || 'en';
  if (input.voicePolicy) p.voicePolicy = input.voicePolicy;
  if (input.revokeShareCode) p.shareCode = null;
  else if (input.rotateShareCode) p.shareCode = randomBytes(9).toString('base64url');

  if (input.privacy && input.privacy !== p.privacy) {
    const prev = p.privacy;
    p.privacy = input.privacy;
    p.isPrivate = input.privacy === 'PRIVATE';
    if (input.privacy === 'PUBLIC' && prev !== 'PUBLIC' && !input.voicePolicy && p.voicePolicy === 'OPEN') {
      p.voicePolicy = 'STAGE_APPROVAL';
    }
    const list = s.members.get(partyId) ?? [];
    if (input.privacy !== 'PUBLIC') {
      const friendSet = new Set(ctx?.friendHostIds ?? []);
      for (const m of list) {
        if (!m.active || m.userId === p.hostId || m.role === 'MODERATOR') continue;
        if (m.isViewOnly) {
          m.active = false; evictedUserIds.push(m.userId); continue;
        }
        if (input.evictUnauthorized) {
          const hasInv = [...s.invites.values()].some((i) => i.partyId === partyId && i.inviteeId === m.userId && (i.status === 'ACCEPTED' || i.status === 'PENDING'));
          const ok = input.privacy === 'FRIENDS' ? (hasInv || friendSet.has(m.userId)) : hasInv;
          if (!ok) { m.active = false; m.micEnabled = false; m.camEnabled = false; evictedUserIds.push(m.userId); }
        }
      }
      p.activeMemberCount = list.filter((m) => m.active).length;
    }
    sysText = input.privacy === 'PRIVATE'
      ? 'Room privacy changed to Private (invite-only).'
      : input.privacy === 'FRIENDS'
        ? 'Room privacy changed to Friends (people the host follows).'
        : 'Room is now Public — voice switched to Stage Approval for safety.';
  }

  p.lastActivityAt = new Date(s.nowMs());
  return { party: s.toState(partyId, isHost), evictedUserIds, systemMessage: sysText ? makeSysMsg(s, partyId, actorId, sysText) : null };
}
