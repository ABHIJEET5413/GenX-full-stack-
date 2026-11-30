import { randomUUID } from 'node:crypto';
import {
  extractYouTubeVideoId,
  WATCH_INACTIVITY_TIMEOUT_MS,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchQueueItem,
} from '@genx/shared-types';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import {
  InvalidWatchSourceError,
  MediaLimitError,
  PartyEndedError,
  PartyHostOnlyError,
  PartyNotFoundError,
  PartyVersionConflictError,
  type WatchChatPage,
  type WatchModerationInput,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchPostChatInput,
  type WatchQueueMutationInput,
  type WatchSettingsInput,
} from './repository.js';
import { parseQueueJson, toChatRecord, toInviteRecord } from './prisma-helpers.js';
import { normalizeWatchSource, sanitizeWatchText } from './sanitize.js';

export interface PrismaRoomOpsContext {
  prisma: PrismaClient;
  nowMs: () => number;
  ensureAccess: (viewerId: string, partyId: string, allowPendingInvite: boolean) => Promise<{ isHost: boolean; isMember: boolean }>;
  loadFullState: (partyId: string, includeInvites?: boolean, db?: PrismaClient | Prisma.TransactionClient) => Promise<WatchPartyState>;
}

export async function updatePrismaRoomSettings(
  ctx: PrismaRoomOpsContext,
  hostId: string,
  partyId: string,
  input: WatchSettingsInput,
): Promise<WatchPartyState> {
  const { isHost } = await ctx.ensureAccess(hostId, partyId, false);
  if (!isHost) throw new PartyHostOnlyError();
  await ctx.prisma.watchParty.update({
    where: { id: partyId },
    data: {
      ...(input.title ? { title: sanitizeWatchText(input.title, 140) || 'Watch Together' } : {}),
      ...(input.controlPolicy ? { controlPolicy: input.controlPolicy } : {}),
      ...(input.locked !== undefined ? { locked: input.locked } : {}),
      ...(input.theme ? { theme: input.theme } : {}),
      lastActivityAt: new Date(ctx.nowMs()),
    },
  });
  return ctx.loadFullState(partyId, true);
}

export async function mutatePrismaRoomQueue(
  ctx: PrismaRoomOpsContext,
  actorId: string,
  partyId: string,
  input: WatchQueueMutationInput,
): Promise<WatchPartyState> {
  const { isHost } = await ctx.ensureAccess(actorId, partyId, false);
  const party = await ctx.prisma.watchParty.findUnique({ where: { id: partyId } });
  if (!party) throw new PartyNotFoundError();
  if (party.roomState !== 'ACTIVE') throw new PartyEndedError();
  if (party.controlPolicy === 'HOST_ONLY' && !isHost && input.action !== 'ADD') throw new PartyHostOnlyError();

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
      };
      queue = [...queue, item];
    }
  } else if (input.action === 'REMOVE' && input.itemId) {
    queue = queue.filter((q) => q.id !== input.itemId);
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
  return ctx.loadFullState(partyId, isHost);
}

export async function moderatePrismaRoomMember(
  ctx: PrismaRoomOpsContext,
  hostId: string,
  partyId: string,
  input: WatchModerationInput,
): Promise<{ party: WatchPartyState; systemMessage: WatchPartyChatRecord | null }> {
  const { isHost } = await ctx.ensureAccess(hostId, partyId, false);
  if (!isHost) throw new PartyHostOnlyError();
  const now = new Date(ctx.nowMs());
  let sysText = '';

  if (input.action === 'KICK' || input.action === 'BAN') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: input.targetUserId }, data: { active: false, micEnabled: false, camEnabled: false, leftAt: now } });
    await ctx.prisma.watchPartyInvite.updateMany({ where: { partyId, inviteeId: input.targetUserId }, data: { status: 'EXPIRED', respondedAt: now } });
    if (input.action === 'BAN') {
      await ctx.prisma.watchPartyBan.upsert({
        where: { partyId_userId: { partyId, userId: input.targetUserId } },
        create: { partyId, userId: input.targetUserId, bannedBy: hostId, reason: input.reason ?? null },
        update: { bannedBy: hostId, reason: input.reason ?? null },
      });
    }
    sysText = input.action === 'BAN' ? 'A participant was removed and banned from the room.' : 'A participant was removed from the room.';
  } else if (input.action === 'TRANSFER_HOST') {
    await ctx.prisma.watchParty.update({ where: { id: partyId }, data: { hostId: input.targetUserId, lastActivityAt: now } });
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: hostId }, data: { role: 'GUEST' } });
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: input.targetUserId }, data: { role: 'HOST' } });
    sysText = 'Host privileges were transferred.';
  } else if (input.action === 'MUTE_VOICE') {
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId, userId: input.targetUserId }, data: { micEnabled: false } });
    sysText = 'Host muted a participant microphone.';
  }

  const sysRow = sysText
    ? await ctx.prisma.watchPartyChat.create({
        data: { id: randomUUID(), partyId, senderId: hostId, senderUsername: 'system', senderDisplayName: 'Room', kind: 'SYSTEM', body: sysText, idempotencyKey: randomUUID() },
      })
    : null;

  return { party: await ctx.loadFullState(partyId, true), systemMessage: sysRow ? toChatRecord(sysRow) : null };
}

export async function updatePrismaMediaState(
  ctx: PrismaRoomOpsContext,
  userId: string,
  partyId: string,
  input: { micEnabled: boolean; camEnabled: boolean },
): Promise<WatchPartyState> {
  const { isHost } = await ctx.ensureAccess(userId, partyId, false);
  const activeMembers = await ctx.prisma.watchPartyMember.findMany({ where: { partyId, active: true } });
  if (input.camEnabled && activeMembers.filter((m) => m.userId !== userId && m.camEnabled).length >= WATCH_MAX_ACTIVE_CAMERAS) {
    throw new MediaLimitError('CAMERA', `Camera limit reached (max ${WATCH_MAX_ACTIVE_CAMERAS} simultaneous cameras).`);
  }
  if (input.micEnabled && activeMembers.filter((m) => m.userId !== userId && m.micEnabled).length >= WATCH_MAX_ACTIVE_MICS) {
    throw new MediaLimitError('MIC', `Microphone limit reached (max ${WATCH_MAX_ACTIVE_MICS} active mics).`);
  }
  await ctx.prisma.watchPartyMember.update({
    where: { partyId_userId: { partyId, userId } },
    data: { micEnabled: input.micEnabled, camEnabled: input.camEnabled },
  });
  return ctx.loadFullState(partyId, isHost);
}

type WatchCursor = { createdAt: string; id: string };

export async function postPrismaChat(
  ctx: PrismaRoomOpsContext,
  senderId: string,
  partyId: string,
  input: WatchPostChatInput,
): Promise<WatchPartyChatRecord> {
  await ctx.ensureAccess(senderId, partyId, false);
  const existing = await ctx.prisma.watchPartyChat.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey: input.idempotencyKey } } });
  if (existing) return toChatRecord(existing);
  const cleanBody = sanitizeWatchText(input.body, 500);
  if (!cleanBody) throw new InvalidWatchSourceError('Message cannot be empty');
  const row = await ctx.prisma.watchPartyChat.create({
    data: {
      id: randomUUID(),
      partyId,
      senderId,
      senderUsername: input.senderUsername ?? null,
      senderDisplayName: input.senderDisplayName ?? null,
      senderAvatarUrl: input.senderAvatarUrl ?? null,
      kind: 'TEXT',
      body: cleanBody,
      idempotencyKey: input.idempotencyKey,
    },
  });
  await ctx.prisma.watchParty.update({ where: { id: partyId }, data: { lastActivityAt: new Date(ctx.nowMs()) } });
  return toChatRecord(row);
}

export async function listPrismaChat(
  ctx: PrismaRoomOpsContext,
  viewerId: string,
  partyId: string,
  cursor: string | undefined,
  limit: number,
): Promise<WatchChatPage> {
  await ctx.ensureAccess(viewerId, partyId, false);
  const key = cursor ? decodeCursor<WatchCursor>(cursor) : undefined;
  const keyDate = key ? new Date(key.createdAt) : undefined;
  const rows = await ctx.prisma.watchPartyChat.findMany({
    where: { partyId, ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}) },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
  });
  const page = buildCursorPage(rows.map(toChatRecord), limit, (c) => ({ createdAt: c.createdAt.toISOString(), id: c.id }));
  return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
}

export async function sweepPrismaInactiveRooms(
  ctx: PrismaRoomOpsContext,
): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }> {
  const now = new Date(ctx.nowMs());
  const cutoff = new Date(ctx.nowMs() - WATCH_INACTIVITY_TIMEOUT_MS);
  const stale = await ctx.prisma.watchParty.findMany({ where: { roomState: 'ACTIVE', lastActivityAt: { lt: cutoff } }, select: { id: true } });
  const endedPartyIds = stale.map((s) => s.id);
  const expiredInvites: WatchPartyInviteRecord[] = [];
  if (endedPartyIds.length > 0) {
    await ctx.prisma.watchParty.updateMany({ where: { id: { in: endedPartyIds } }, data: { roomState: 'ENDED', status: 'PAUSED', endedAt: now } });
    await ctx.prisma.watchPartyMember.updateMany({ where: { partyId: { in: endedPartyIds } }, data: { active: false, micEnabled: false, camEnabled: false, leftAt: now } });
    const roomInvs = await ctx.prisma.watchPartyInvite.findMany({ where: { partyId: { in: endedPartyIds }, status: 'PENDING' } });
    await ctx.prisma.watchPartyInvite.updateMany({ where: { partyId: { in: endedPartyIds }, status: 'PENDING' }, data: { status: 'ROOM_ENDED', respondedAt: now } });
    expiredInvites.push(...roomInvs.map((inv) => ({ ...toInviteRecord(inv), status: 'ROOM_ENDED' as const })));
  }
  const ttlInvs = await ctx.prisma.watchPartyInvite.findMany({ where: { status: 'PENDING', expiresAt: { lte: now } } });
  if (ttlInvs.length > 0) {
    await ctx.prisma.watchPartyInvite.updateMany({ where: { id: { in: ttlInvs.map((i) => i.id) } }, data: { status: 'EXPIRED', respondedAt: now } });
    expiredInvites.push(...ttlInvs.map((inv) => ({ ...toInviteRecord(inv), status: 'EXPIRED' as const })));
  }
  return { endedPartyIds, expiredInvites };
}

export async function syncPrismaPlayback(
  ctx: PrismaRoomOpsContext,
  actorId: string,
  partyId: string,
  input: WatchPartySyncInput,
): Promise<WatchPartyState> {
  const { isHost } = await ctx.ensureAccess(actorId, partyId, false);
  return ctx.prisma.$transaction(async (db) => {
    const prior = await db.watchOperation.findUnique({ where: { userId_idempotencyKey: { userId: actorId, idempotencyKey: input.idempotencyKey } } });
    if (prior) return ctx.loadFullState(prior.partyId, isHost, db);
    const party = await db.watchParty.findUnique({ where: { id: partyId } });
    if (!party) throw new PartyNotFoundError();
    if (party.roomState !== 'ACTIVE') throw new PartyEndedError();
    if (party.controlPolicy === 'HOST_ONLY' && !isHost) throw new PartyHostOnlyError();
    let nextSourceUrl = party.sourceUrl;
    let nextVideoTitle = party.videoTitle;
    if (input.sourceUrl) {
      try {
        nextSourceUrl = normalizeWatchSource(party.sourceType as 'YOUTUBE' | 'HLS' | 'MP4', input.sourceUrl).sourceUrl;
      } catch {
        throw new InvalidWatchSourceError();
      }
      nextVideoTitle = sanitizeWatchText(input.videoTitle ?? 'YouTube Video', 160) || 'YouTube Video';
    } else if (input.videoTitle) {
      nextVideoTitle = sanitizeWatchText(input.videoTitle, 160) || party.videoTitle;
    }
    const now = new Date(ctx.nowMs());
    const updated = await db.watchParty.updateMany({
      where: { id: partyId, version: input.expectedVersion },
      data: {
        status: input.status,
        positionMs: input.positionMs,
        playbackRate: input.playbackRate,
        sourceUrl: nextSourceUrl,
        videoTitle: nextVideoTitle,
        serverTimestampMs: BigInt(now.getTime()),
        version: input.expectedVersion + 1,
        lastActivityAt: now,
      },
    });
    if (updated.count === 0) throw new PartyVersionConflictError();
    await db.watchOperation.create({ data: { id: randomUUID(), userId: actorId, idempotencyKey: input.idempotencyKey, partyId, action: 'SYNC' } });
    await db.outboxEvent.create({
      data: { id: randomUUID(), topic: 'watch.party.synced.v1', aggregateId: partyId, payload: { partyId, actorId, status: input.status, positionMs: input.positionMs, version: input.expectedVersion + 1 } },
    });
    return ctx.loadFullState(partyId, isHost, db);
  });
}
