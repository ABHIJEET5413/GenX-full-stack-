import { randomUUID } from 'node:crypto';
import {
  findWatchSlashCommand,
  WATCH_INACTIVITY_TIMEOUT_MS,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  type WatchEffectKind,
} from '@genx/shared-types';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { Prisma } from './generated/prisma/index.js';
import {
  InvalidWatchSourceError,
  MediaLimitError,
  PartyChatMutedError,
  PartyEndedError,
  PartyHostOnlyError,
  PartyNotFoundError,
  PartySlowModeError,
  PartyVersionConflictError,
  PartyViewOnlyError,
  PartyVoicePermissionError,
  type WatchChatPage,
  type WatchEffectBroadcast,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchPostChatInput,
  type WatchViewerContext,
} from './repository.js';
import { toChatRecord, toInviteRecord } from './prisma-helpers.js';
import type { PrismaRoomOpsContext } from './prisma-mutations.js';
import { filterWatchChatText, normalizeWatchSource, sanitizeWatchText } from './sanitize.js';

export async function updatePrismaMediaState(
  ctx: PrismaRoomOpsContext,
  userId: string,
  partyId: string,
  input: { micEnabled: boolean; camEnabled: boolean },
): Promise<WatchPartyState> {
  const { role, isViewOnly } = await ctx.ensureAccess(userId, partyId, false);
  if (isViewOnly) throw new PartyViewOnlyError();
  const party = await ctx.prisma.watchParty.findUnique({ where: { id: partyId }, select: { voicePolicy: true } });
  const activeMembers = await ctx.prisma.watchPartyMember.findMany({ where: { partyId, active: true } });
  const me = activeMembers.find((m) => m.userId === userId);
  const privileged = role === 'HOST' || role === 'MODERATOR';
  if ((input.micEnabled || input.camEnabled) && !privileged) {
    if (party?.voicePolicy === 'HOST_MOD_ONLY') throw new PartyVoicePermissionError();
    if (party?.voicePolicy === 'STAGE_APPROVAL' && !me?.canSpeak) throw new PartyVoicePermissionError();
  }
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
  return ctx.loadFullState(partyId, privileged);
}

type WatchCursor = { createdAt: string; id: string };

export async function postPrismaChat(
  ctx: PrismaRoomOpsContext,
  senderId: string,
  partyId: string,
  input: WatchPostChatInput,
): Promise<WatchPartyChatRecord> {
  const { role, isViewOnly } = await ctx.ensureAccess(senderId, partyId, false);
  if (isViewOnly) throw new PartyViewOnlyError();
  const existing = await ctx.prisma.watchPartyChat.findUnique({ where: { senderId_idempotencyKey: { senderId, idempotencyKey: input.idempotencyKey } } });
  if (existing) return toChatRecord(existing);

  const [party, member] = await Promise.all([
    ctx.prisma.watchParty.findUnique({ where: { id: partyId }, select: { slowModeSec: true, chatFilterEnabled: true } }),
    ctx.prisma.watchPartyMember.findUnique({ where: { partyId_userId: { partyId, userId: senderId } } }),
  ]);
  const privileged = role === 'HOST' || role === 'MODERATOR';
  if (!privileged && member?.chatMutedUntil && member.chatMutedUntil.getTime() > ctx.nowMs()) {
    throw new PartyChatMutedError();
  }
  if (!privileged && (party?.slowModeSec ?? 0) > 0) {
    const latest = await ctx.prisma.watchPartyChat.findFirst({
      where: { partyId, senderId, kind: 'TEXT' },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    });
    if (latest) {
      const waitMs = (party!.slowModeSec * 1000) - (ctx.nowMs() - latest.createdAt.getTime());
      if (waitMs > 0) throw new PartySlowModeError(Math.ceil(waitMs / 1000));
    }
  }

  const { text } = filterWatchChatText(input.body, party?.chatFilterEnabled ?? true, 500);
  if (!text) throw new InvalidWatchSourceError('Message cannot be empty');
  const row = await ctx.prisma.watchPartyChat.create({
    data: {
      id: randomUUID(),
      partyId,
      senderId,
      senderUsername: input.senderUsername ?? member?.username ?? null,
      senderDisplayName: input.senderDisplayName ?? member?.displayName ?? null,
      senderAvatarUrl: input.senderAvatarUrl ?? member?.avatarUrl ?? null,
      kind: 'TEXT',
      body: text,
      idempotencyKey: input.idempotencyKey,
    },
  });
  await ctx.prisma.watchParty.update({ where: { id: partyId }, data: { lastActivityAt: new Date(ctx.nowMs()) } });
  return toChatRecord(row);
}

export async function triggerPrismaEffect(
  ctx: PrismaRoomOpsContext,
  senderId: string,
  partyId: string,
  input: { command: WatchEffectKind; arg?: string | undefined; idempotencyKey: string; senderDisplayName?: string | undefined; senderUsername?: string | undefined },
): Promise<WatchEffectBroadcast> {
  const { isViewOnly } = await ctx.ensureAccess(senderId, partyId, false);
  if (isViewOnly) throw new PartyViewOnlyError();
  const [party, member] = await Promise.all([
    ctx.prisma.watchParty.findUnique({ where: { id: partyId }, select: { roomState: true, chatFilterEnabled: true } }),
    ctx.prisma.watchPartyMember.findUnique({ where: { partyId_userId: { partyId, userId: senderId } } }),
  ]);
  if (!party || party.roomState !== 'ACTIVE') throw new PartyEndedError();
  const spec = findWatchSlashCommand(input.command);
  if (!spec) throw new InvalidWatchSourceError('Unknown slash command');
  const cleanArg = input.arg ? filterWatchChatText(input.arg, party.chatFilterEnabled, 80).text : '';
  const senderDisplayName = input.senderDisplayName || member?.displayName || `User ${senderId.slice(0, 4)}`;
  const body = cleanArg
    ? `${senderDisplayName} sent ${spec.icon} ${spec.label}: "${cleanArg}"`
    : `${senderDisplayName} triggered ${spec.icon} ${spec.label}`;
  const row = await ctx.prisma.watchPartyChat.create({
    data: {
      id: randomUUID(),
      partyId,
      senderId,
      senderUsername: input.senderUsername ?? member?.username ?? null,
      senderDisplayName,
      senderAvatarUrl: member?.avatarUrl ?? null,
      kind: 'EFFECT',
      body,
      meta: { command: spec.command, arg: cleanArg, secret: spec.secret, icon: spec.icon } as unknown as Prisma.InputJsonValue,
      idempotencyKey: input.idempotencyKey,
    },
  });
  return {
    id: row.id,
    partyId,
    senderId,
    senderDisplayName,
    command: spec.command,
    arg: cleanArg,
    secret: spec.secret,
    createdAtMs: ctx.nowMs(),
    chatMessage: toChatRecord(row),
  };
}

export async function listPrismaChat(
  ctx: PrismaRoomOpsContext,
  viewerId: string,
  partyId: string,
  cursor: string | undefined,
  limit: number,
  viewerCtx?: WatchViewerContext,
): Promise<WatchChatPage> {
  await ctx.ensureAccess(viewerId, partyId, true, viewerCtx);
  const party = await ctx.prisma.watchParty.findUnique({ where: { id: partyId }, select: { chatClearedAt: true } });
  const key = cursor ? decodeCursor<WatchCursor>(cursor) : undefined;
  const keyDate = key ? new Date(key.createdAt) : undefined;
  const rows = await ctx.prisma.watchPartyChat.findMany({
    where: {
      partyId,
      ...(party?.chatClearedAt ? { createdAt: { gte: party.chatClearedAt } } : {}),
      ...(key && keyDate ? { OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] } : {}),
    },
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
    await ctx.prisma.watchParty.updateMany({ where: { id: { in: endedPartyIds } }, data: { roomState: 'ENDED', status: 'PAUSED', endedAt: now, activeMemberCount: 0 } });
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
  const { role, isViewOnly } = await ctx.ensureAccess(actorId, partyId, false);
  if (isViewOnly) throw new PartyViewOnlyError();
  const privileged = role === 'HOST' || role === 'MODERATOR';
  return ctx.prisma.$transaction(async (db) => {
    const prior = await db.watchOperation.findUnique({ where: { userId_idempotencyKey: { userId: actorId, idempotencyKey: input.idempotencyKey } } });
    if (prior) return ctx.loadFullState(prior.partyId, privileged, db);
    const party = await db.watchParty.findUnique({ where: { id: partyId } });
    if (!party) throw new PartyNotFoundError();
    if (party.roomState !== 'ACTIVE') throw new PartyEndedError();
    if (party.controlPolicy === 'HOST_ONLY' && !privileged) throw new PartyHostOnlyError();
    let nextSourceUrl = party.sourceUrl;
    let nextVideoTitle = party.videoTitle;
    if (input.sourceUrl) {
      try { nextSourceUrl = normalizeWatchSource(party.sourceType as 'YOUTUBE' | 'HLS' | 'MP4', input.sourceUrl).sourceUrl; }
      catch { throw new InvalidWatchSourceError(); }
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
    return ctx.loadFullState(partyId, privileged, db);
  });
}
