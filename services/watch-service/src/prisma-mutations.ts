import { randomBytes, randomUUID } from 'node:crypto';
import {
  extractYouTubeVideoId,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchQueueItem,
} from '@genx/shared-types';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import {
  InvalidWatchSourceError,
  PartyEndedError,
  PartyHostOnlyError,
  PartyModeratorOnlyError,
  PartyNotFoundError,
  PartyViewOnlyError,
  type WatchModerationInput,
  type WatchModerationResult,
  type WatchPartyState,
  type WatchQueueMutationInput,
  type WatchSettingsInput,
  type WatchSettingsResult,
  type WatchViewerContext,
} from './repository.js';
import { parseQueueJson, toChatRecord } from './prisma-helpers.js';
import { sanitizeWatchText } from './sanitize.js';

export interface PrismaRoomOpsContext {
  prisma: PrismaClient;
  nowMs: () => number;
  ensureAccess: (viewerId: string, partyId: string, allowJoin: boolean, ctx?: WatchViewerContext) => Promise<{ isHost: boolean; role: 'HOST' | 'MODERATOR' | 'GUEST'; isViewOnly: boolean }>;
  loadFullState: (partyId: string, includeHostMeta?: boolean, db?: PrismaClient | Prisma.TransactionClient) => Promise<WatchPartyState>;
}

export async function updatePrismaRoomSettings(
  ctx: PrismaRoomOpsContext,
  actorId: string,
  partyId: string,
  input: WatchSettingsInput,
  viewerCtx?: WatchViewerContext,
): Promise<WatchSettingsResult> {
  const { role } = await ctx.ensureAccess(actorId, partyId, false);
  if (role === 'GUEST') throw new PartyModeratorOnlyError();
  const isHost = role === 'HOST';
  const hostOnly =
    input.privacy !== undefined || input.controlPolicy !== undefined || input.voicePolicy !== undefined ||
    input.title !== undefined || input.rotateShareCode !== undefined || input.revokeShareCode !== undefined;
  if (hostOnly && !isHost) throw new PartyHostOnlyError();

  const existing = await ctx.prisma.watchParty.findUnique({ where: { id: partyId }, include: { members: { where: { active: true } }, invites: true } });
  if (!existing) throw new PartyNotFoundError();

  const nextPrivacy = input.privacy ?? existing.privacy;
  let nextVoicePolicy = input.voicePolicy ?? existing.voicePolicy;
  if (input.privacy === 'PUBLIC' && existing.privacy !== 'PUBLIC' && !input.voicePolicy && existing.voicePolicy === 'OPEN') {
    nextVoicePolicy = 'STAGE_APPROVAL';
  }
  const shareCodePatch = input.revokeShareCode ? { shareCode: null } : input.rotateShareCode ? { shareCode: randomBytes(9).toString('base64url') } : {};

  const evictedUserIds: string[] = [];
  if (input.privacy && input.privacy !== existing.privacy && input.privacy !== 'PUBLIC') {
    const friends = new Set(viewerCtx?.friendHostIds ?? []);
    for (const m of existing.members) {
      if (m.userId === existing.hostId || m.role === 'MODERATOR') continue;
      if (m.isViewOnly) { evictedUserIds.push(m.userId); continue; }
      if (input.evictUnauthorized) {
        const hasInv = existing.invites.some((i) => i.inviteeId === m.userId && (i.status === 'ACCEPTED' || i.status === 'PENDING'));
        const ok = input.privacy === 'FRIENDS' ? (hasInv || friends.has(m.userId)) : hasInv;
        if (!ok) evictedUserIds.push(m.userId);
      }
    }
    if (evictedUserIds.length > 0) {
      await ctx.prisma.watchPartyMember.updateMany({
        where: { partyId, userId: { in: evictedUserIds } },
        data: { active: false, micEnabled: false, camEnabled: false, leftAt: new Date(ctx.nowMs()) },
      });
    }
  }

  const remainingCount = await ctx.prisma.watchPartyMember.count({ where: { partyId, active: true } });
  await ctx.prisma.watchParty.update({
    where: { id: partyId },
    data: {
      ...(input.title ? { title: sanitizeWatchText(input.title, 140) || 'Watch Together' } : {}),
      ...(input.privacy ? { privacy: nextPrivacy, isPrivate: nextPrivacy === 'PRIVATE' } : {}),
      ...(input.controlPolicy ? { controlPolicy: input.controlPolicy } : {}),
      voicePolicy: nextVoicePolicy,
      ...(input.locked !== undefined ? { locked: input.locked } : {}),
      ...(input.slowModeSec !== undefined ? { slowModeSec: input.slowModeSec } : {}),
      ...(input.chatFilterEnabled !== undefined ? { chatFilterEnabled: input.chatFilterEnabled } : {}),
      ...(input.theme ? { theme: input.theme } : {}),
      ...(input.tags ? { tags: input.tags.map((t) => sanitizeWatchText(t, 24)).filter(Boolean).slice(0, 4) as unknown as Prisma.InputJsonValue } : {}),
      ...(input.language ? { language: sanitizeWatchText(input.language, 16) || 'en' } : {}),
      ...shareCodePatch,
      activeMemberCount: remainingCount,
      lastActivityAt: new Date(ctx.nowMs()),
    },
  });

  let sysRow = null;
  if (input.privacy && input.privacy !== existing.privacy) {
    const sysBody = input.privacy === 'PRIVATE'
      ? 'Room privacy changed to Private (invite-only).'
      : input.privacy === 'FRIENDS'
        ? 'Room privacy changed to Friends (people the host follows).'
        : 'Room is now Public — voice switched to Stage Approval for safety.';
    sysRow = await ctx.prisma.watchPartyChat.create({
      data: { id: randomUUID(), partyId, senderId: actorId, senderUsername: 'system', senderDisplayName: 'Room', kind: 'SYSTEM', body: sysBody, idempotencyKey: randomUUID() },
    });
  }

  return { party: await ctx.loadFullState(partyId, isHost), evictedUserIds, systemMessage: sysRow ? toChatRecord(sysRow) : null };
}

export async function mutatePrismaRoomQueue(
  ctx: PrismaRoomOpsContext,
  actorId: string,
  partyId: string,
  input: WatchQueueMutationInput,
): Promise<WatchPartyState> {
  const { role, isViewOnly } = await ctx.ensureAccess(actorId, partyId, false);
  if (isViewOnly) throw new PartyViewOnlyError();
  const party = await ctx.prisma.watchParty.findUnique({ where: { id: partyId } });
  if (!party) throw new PartyNotFoundError();
  if (party.roomState !== 'ACTIVE') throw new PartyEndedError();
  const privileged = role === 'HOST' || role === 'MODERATOR';
  const canManage = privileged || party.controlPolicy === 'EVERYONE';
  const voteOnly = input.action === 'ADD' || input.action === 'UPVOTE' || input.action === 'VOTE_SKIP';
  if (!canManage && !voteOnly) throw new PartyHostOnlyError();

  let queue = parseQueueJson(party.queue);
  let nextUrl = party.sourceUrl;
  let nextVideoTitle = party.videoTitle;
  let nextPos = party.positionMs;
  let nextStatus = party.status;
  let bumped = false;

  if (input.action === 'ADD' && input.url) {
    const videoId = extractYouTubeVideoId(input.url);
    if (!videoId) throw new InvalidWatchSourceError();
    if (queue.length < WATCH_MAX_QUEUE_ITEMS) {
      const item: WatchQueueItem = {
        id: randomUUID().slice(0, 12),
        videoId,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        title: sanitizeWatchText(input.title ?? `YouTube (${videoId})`, 160),
        addedBy: actorId,
        addedByName: sanitizeWatchText(input.addedByName ?? 'Member', 80),
        votes: [actorId],
      };
      queue = [...queue, item];
    }
  } else if (input.action === 'REMOVE' && input.itemId) {
    queue = queue.filter((q) => q.id !== input.itemId);
  } else if (input.action === 'REORDER' && input.itemId && input.direction) {
    const idx = queue.findIndex((q) => q.id === input.itemId);
    const swap = input.direction === 'UP' ? idx - 1 : idx + 1;
    if (idx >= 0 && swap >= 0 && swap < queue.length) {
      const next = [...queue];
      const moved = next[idx]!;
      next[idx] = next[swap]!;
      next[swap] = moved;
      queue = next;
    }
  } else if (input.action === 'UPVOTE' && input.itemId) {
    queue = queue.map((q) => {
      if (q.id !== input.itemId) return q;
      const cur = new Set(q.votes ?? []);
      if (cur.has(actorId)) cur.delete(actorId);
      else cur.add(actorId);
      return { ...q, votes: [...cur] };
    });
  } else if (input.action === 'PLAY_NEXT' || (input.action === 'PLAY_ITEM' && input.itemId)) {
    const target = input.action === 'PLAY_NEXT' ? queue[0] : queue.find((q) => q.id === input.itemId);
    if (target) {
      queue = queue.filter((q) => q.id !== target.id);
      nextUrl = target.url;
      nextVideoTitle = target.title;
      nextPos = 0;
      nextStatus = 'PLAYING';
      bumped = true;
    }
  }

  const now = new Date(ctx.nowMs());
  await ctx.prisma.watchParty.update({
    where: { id: partyId },
    data: {
      queue: queue as unknown as Prisma.InputJsonValue,
      sourceUrl: nextUrl,
      videoTitle: nextVideoTitle,
      positionMs: nextPos,
      status: nextStatus,
      ...(bumped ? { serverTimestampMs: BigInt(now.getTime()), version: party.version + 1 } : {}),
      lastActivityAt: now,
    },
  });
  return ctx.loadFullState(partyId, privileged);
}

export async function moderatePrismaRoomMember(
  ctx: PrismaRoomOpsContext,
  actorId: string,
  partyId: string,
  input: WatchModerationInput,
): Promise<WatchModerationResult> {
  const { role } = await ctx.ensureAccess(actorId, partyId, false);
  if (role === 'GUEST') throw new PartyModeratorOnlyError();
  const isHost = role === 'HOST';
  const now = new Date(ctx.nowMs());

  if (input.action === 'CLEAR_CHAT') {
    await ctx.prisma.watchParty.update({ where: { id: partyId }, data: { chatClearedAt: now, lastActivityAt: now } });
    const sysRow = await ctx.prisma.watchPartyChat.create({
      data: { id: randomUUID(), partyId, senderId: actorId, senderUsername: 'system', senderDisplayName: 'Room', kind: 'SYSTEM', body: 'Chat history was cleared by a moderator.', idempotencyKey: randomUUID() },
    });
    return { party: await ctx.loadFullState(partyId, isHost), systemMessage: toChatRecord(sysRow), clearedChat: true };
  }

  const targetId = input.targetUserId!;
  const party = await ctx.prisma.watchParty.findUnique({ where: { id: partyId }, select: { hostId: true } });
  const target = await ctx.prisma.watchPartyMember.findUnique({ where: { partyId_userId: { partyId, userId: targetId } } });
  if ((input.action === 'TRANSFER_HOST' || input.action === 'PROMOTE_MOD' || input.action === 'DEMOTE_MOD') && !isHost) {
    throw new PartyHostOnlyError();
  }
  if ((input.action === 'KICK' || input.action === 'BAN' || input.action === 'MUTE_VOICE' || input.action === 'MUTE_CHAT' || input.action === 'REVOKE_SPEAKER') && (targetId === party?.hostId || (!isHost && target?.role === 'MODERATOR'))) {
    throw new PartyHostOnlyError();
  }

  const name = target?.displayName || target?.username || 'A participant';
  let sysText = '';

  if (input.action === 'KICK' || input.action === 'BAN') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { active: false, micEnabled: false, camEnabled: false, handRaised: false, canSpeak: false, leftAt: now } });
    await ctx.prisma.watchPartyInvite.updateMany({ where: { partyId, inviteeId: targetId }, data: { status: 'EXPIRED', respondedAt: now } });
    if (input.action === 'BAN') {
      await ctx.prisma.watchPartyBan.upsert({
        where: { partyId_userId: { partyId, userId: targetId } },
        create: { partyId, userId: targetId, bannedBy: actorId, reason: input.reason ?? null },
        update: { bannedBy: actorId, reason: input.reason ?? null },
      });
    }
    const cnt = await ctx.prisma.watchPartyMember.count({ where: { partyId, active: true } });
    await ctx.prisma.watchParty.update({ where: { id: partyId }, data: { activeMemberCount: cnt } });
    sysText = input.action === 'BAN' ? `${name} was removed and banned.` : `${name} was removed from the room.`;
  } else if (input.action === 'TRANSFER_HOST') {
    await ctx.prisma.watchParty.update({ where: { id: partyId }, data: { hostId: targetId, lastActivityAt: now } });
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: actorId }, data: { role: 'MODERATOR' } });
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { role: 'HOST', canSpeak: true } });
    sysText = `${name} is now the room host.`;
  } else if (input.action === 'PROMOTE_MOD') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { role: 'MODERATOR', canSpeak: true, handRaised: false } });
    sysText = `${name} was promoted to Moderator.`;
  } else if (input.action === 'DEMOTE_MOD') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { role: 'GUEST' } });
    sysText = `${name} is no longer a Moderator.`;
  } else if (input.action === 'MUTE_VOICE') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { micEnabled: false } });
    sysText = `${name}'s microphone was muted.`;
  } else if (input.action === 'MUTE_CHAT') {
    const dur = input.durationSec ?? 300;
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { chatMutedUntil: new Date(ctx.nowMs() + dur * 1000) } });
    sysText = `${name} was muted in chat for ${Math.round(dur / 60)}m.`;
  } else if (input.action === 'APPROVE_SPEAKER') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { canSpeak: true, handRaised: false } });
    sysText = `${name} was invited onto the stage to speak.`;
  } else if (input.action === 'REVOKE_SPEAKER') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: targetId }, data: { canSpeak: false, micEnabled: false, camEnabled: false, handRaised: false } });
    sysText = `${name} returned to the audience.`;
  }

  const sysRow = sysText
    ? await ctx.prisma.watchPartyChat.create({
        data: { id: randomUUID(), partyId, senderId: actorId, senderUsername: 'system', senderDisplayName: 'Room', kind: 'SYSTEM', body: sysText, idempotencyKey: randomUUID() },
      })
    : null;
  return { party: await ctx.loadFullState(partyId, isHost), systemMessage: sysRow ? toChatRecord(sysRow) : null };
}
