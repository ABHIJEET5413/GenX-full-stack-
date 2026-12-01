import { randomUUID } from 'node:crypto';
import { WATCH_MAX_PARTICIPANTS, type WatchEffectKind } from '@genx/shared-types';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import {
  InvalidWatchSourceError,
  InviteExpiredError,
  PartyAccountTooNewError,
  PartyBannedError,
  PartyEndedError,
  PartyFriendsOnlyError,
  PartyFullError,
  PartyInviteRequiredError,
  PartyLockedError,
  PartyNotFoundError,
  PartyPublicLimitError,
  PartyViewOnlyError,
  type CreateWatchPartyInput,
  type WatchEffectBroadcast,
  type WatchJoinInput,
  type WatchLeaveResult,
  type WatchLobbyResponse,
  type WatchModerationInput,
  type WatchPartyInviteRecord,
  type WatchPartyPage,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchPostChatInput,
  type WatchPublicQuery,
  type WatchQueueMutationInput,
  type WatchRepository,
  type WatchRespondInviteInput,
  type WatchSettingsInput,
  type WatchViewerContext,
} from './repository.js';
import { listPrismaChat, postPrismaChat, sweepPrismaInactiveRooms, syncPrismaPlayback, triggerPrismaEffect, updatePrismaMediaState } from './prisma-chat-media.js';
import { getPrismaLobby, listPrismaPublicParties } from './prisma-discovery.js';
import { toInviteRecord, toPartyState, toPartySummary } from './prisma-helpers.js';
import { createPrismaInvites, getPrismaInvite, respondPrismaInvite } from './prisma-invites.js';
import { moderatePrismaRoomMember, mutatePrismaRoomQueue, updatePrismaRoomSettings } from './prisma-mutations.js';
import { normalizeWatchSource, sanitizeWatchText } from './sanitize.js';

type WatchCursor = { createdAt: string; id: string };

export class PrismaWatchRepository implements WatchRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly nowMs: () => number = () => Date.now(),
    private readonly publicMinAccountAgeMs: number = Number(process.env.WATCH_PUBLIC_MIN_ACCOUNT_AGE_MS ?? '0') || 0,
  ) {}

  async isReady(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; }
    catch { return false; }
  }

  private async loadFullState(partyId: string, includeHostMeta = false, db: PrismaClient | Prisma.TransactionClient = this.prisma): Promise<WatchPartyState> {
    const party = await db.watchParty.findUnique({
      where: { id: partyId },
      include: {
        members: { orderBy: { joinedAt: 'asc' } },
        ...(includeHostMeta ? { invites: { where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' } } } : {}),
      },
    });
    if (!party) throw new PartyNotFoundError();
    return toPartyState(party, party.members, this.nowMs(), includeHostMeta ? party.invites : undefined, includeHostMeta);
  }

  private async ensureAccess(
    viewerId: string,
    partyId: string,
    allowJoinCheck: boolean,
    ctx?: WatchViewerContext,
    shareCode?: string,
  ): Promise<{ isHost: boolean; role: 'HOST' | 'MODERATOR' | 'GUEST'; isViewOnly: boolean }> {
    const party = await this.prisma.watchParty.findUnique({
      where: { id: partyId },
      select: { id: true, hostId: true, roomState: true, privacy: true, locked: true, shareCode: true },
    });
    if (!party) throw new PartyNotFoundError();
    if (ctx?.blockedUserIds?.includes(party.hostId)) throw new PartyBannedError();
    const ban = await this.prisma.watchPartyBan.findUnique({ where: { partyId_userId: { partyId, userId: viewerId } } });
    if (ban) throw new PartyBannedError();

    const member = await this.prisma.watchPartyMember.findUnique({ where: { partyId_userId: { partyId, userId: viewerId } } });
    if (party.hostId === viewerId) return { isHost: true, role: 'HOST', isViewOnly: false };
    if (member?.active) return { isHost: false, role: member.role === 'MODERATOR' ? 'MODERATOR' : 'GUEST', isViewOnly: member.isViewOnly };
    if (!allowJoinCheck) throw new PartyInviteRequiredError();
    if (ctx?.isAnonymous) {
      if (party.privacy === 'PUBLIC' && !party.locked) return { isHost: false, role: 'GUEST', isViewOnly: true };
      throw new PartyViewOnlyError();
    }
    if (party.privacy === 'PUBLIC') return { isHost: false, role: 'GUEST', isViewOnly: false };
    if (shareCode && party.shareCode && shareCode === party.shareCode && party.privacy === 'PRIVATE') {
      return { isHost: false, role: 'GUEST', isViewOnly: false };
    }
    const invite = await this.prisma.watchPartyInvite.findUnique({ where: { partyId_inviteeId: { partyId, inviteeId: viewerId } } });
    if (invite && (invite.status === 'PENDING' || invite.status === 'ACCEPTED') && invite.expiresAt.getTime() > this.nowMs()) {
      return { isHost: false, role: 'GUEST', isViewOnly: false };
    }
    if (party.privacy === 'FRIENDS') {
      if (ctx?.friendHostIds?.includes(party.hostId)) return { isHost: false, role: 'GUEST', isViewOnly: false };
      throw new PartyFriendsOnlyError();
    }
    throw new PartyInviteRequiredError();
  }

  async createParty(hostId: string, input: CreateWatchPartyInput, ctx?: WatchViewerContext): Promise<WatchPartyState> {
    if (ctx?.isAnonymous) throw new PartyViewOnlyError();
    let normalized: { sourceUrl: string; videoId: string | null };
    try { normalized = normalizeWatchSource(input.sourceType, input.sourceUrl); } catch { throw new InvalidWatchSourceError(); }
    const cleanTitle = sanitizeWatchText(input.title, 140) || 'Watch Together';
    const cleanVideoTitle = sanitizeWatchText(input.videoTitle ?? input.title, 160) || 'YouTube Video';
    const privacy = input.privacy ?? 'PRIVATE';
    const voicePolicy = input.voicePolicy ?? (privacy === 'PUBLIC' ? 'STAGE_APPROVAL' : 'OPEN');

    if (privacy === 'PUBLIC') {
      if (this.publicMinAccountAgeMs > 0 && ctx?.accountCreatedAtMs && this.nowMs() - ctx.accountCreatedAtMs < this.publicMinAccountAgeMs) {
        throw new PartyAccountTooNewError();
      }
      const existingPub = await this.prisma.watchParty.findFirst({ where: { hostId, roomState: 'ACTIVE', privacy: 'PUBLIC' }, select: { id: true } });
      if (existingPub) throw new PartyPublicLimitError();
    }

    return this.prisma.$transaction(async (db) => {
      const prior = await db.watchOperation.findUnique({ where: { userId_idempotencyKey: { userId: hostId, idempotencyKey: input.idempotencyKey } } });
      if (prior) return this.loadFullState(prior.partyId, true, db);
      const partyId = randomUUID();
      const now = new Date(this.nowMs());
      await db.watchParty.create({
        data: {
          id: partyId, hostId, title: cleanTitle, videoTitle: cleanVideoTitle,
          sourceType: input.sourceType, sourceUrl: normalized.sourceUrl,
          isPrivate: privacy === 'PRIVATE', privacy, roomState: 'ACTIVE',
          controlPolicy: input.controlPolicy, voicePolicy, locked: false,
          slowModeSec: input.slowModeSec ?? 0, chatFilterEnabled: input.chatFilterEnabled ?? true,
          theme: input.theme,
          tags: (input.tags ?? []).map((t) => sanitizeWatchText(t, 24)).filter(Boolean).slice(0, 4) as unknown as Prisma.InputJsonValue,
          language: sanitizeWatchText(input.language ?? 'en', 16) || 'en',
          activeMemberCount: 1, livekitRoomName: `genx-watch-${partyId}`, queue: [],
          status: 'PAUSED', positionMs: 0, playbackRate: 1, serverTimestampMs: BigInt(now.getTime()),
          version: 1, lastActivityAt: now,
          members: {
            create: {
              userId: hostId, role: 'HOST',
              username: input.hostUsername ?? null, displayName: input.hostDisplayName ?? null,
              avatarUrl: input.hostAvatarUrl ?? null, micEnabled: false, camEnabled: false,
              canSpeak: true, handRaised: false, isViewOnly: false, active: true,
            },
          },
        },
      });
      await db.watchOperation.create({ data: { id: randomUUID(), userId: hostId, idempotencyKey: input.idempotencyKey, partyId, action: 'CREATE' } });
      return this.loadFullState(partyId, true, db);
    });
  }

  async listParties(viewerId: string, cursor: string | undefined, limit: number, ctx?: WatchViewerContext): Promise<WatchPartyPage> {
    const key = cursor ? decodeCursor<WatchCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const now = new Date(this.nowMs());
    const blocked = [...(ctx?.blockedUserIds ?? [])];
    const rows = await this.prisma.watchParty.findMany({
      where: {
        roomState: 'ACTIVE',
        bans: { none: { userId: viewerId } },
        ...(blocked.length > 0 ? { hostId: { notIn: blocked } } : {}),
        OR: [
          { members: { some: { userId: viewerId, active: true } } },
          { invites: { some: { inviteeId: viewerId, status: 'PENDING', expiresAt: { gt: now } } } },
        ],
        ...(key && keyDate ? { AND: [{ OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] }] } : {}),
      },
      include: { members: { where: { active: true }, orderBy: { joinedAt: 'asc' } }, invites: { where: { inviteeId: viewerId }, take: 1 } },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });
    const mapped = rows.map((r) => toPartySummary(r, r.members, viewerId, this.nowMs(), r.invites[0] ?? null));
    const page = buildCursorPage(mapped, limit, (p) => ({ createdAt: p.createdAt.toISOString(), id: p.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }

  getLobby(viewerId: string, ctx?: WatchViewerContext): Promise<WatchLobbyResponse> { return getPrismaLobby(this.prisma, this.nowMs, viewerId, ctx); }
  listPublicParties(viewerId: string, query: WatchPublicQuery, ctx?: WatchViewerContext): Promise<WatchPartyPage> { return listPrismaPublicParties(this.prisma, this.nowMs, viewerId, query, ctx); }

  async getParty(viewerId: string, partyId: string, ctx?: WatchViewerContext, shareCode?: string): Promise<WatchPartyState | null> {
    const exists = await this.prisma.watchParty.findUnique({ where: { id: partyId }, select: { id: true } });
    if (!exists) return null;
    const { role } = await this.ensureAccess(viewerId, partyId, true, ctx, shareCode);
    return this.loadFullState(partyId, role !== 'GUEST');
  }

  createInvites(inviterId: string, partyId: string, recipientIds: string[]) { return createPrismaInvites(this.opsCtx(), inviterId, partyId, recipientIds); }
  getInvite(viewerId: string, inviteId: string) { return getPrismaInvite(this.opsCtx(), viewerId, inviteId); }
  respondInvite(userId: string, inviteId: string, input: WatchRespondInviteInput) { return respondPrismaInvite(this.opsCtx(), this.joinParty.bind(this), userId, inviteId, input); }

  async attachInviteDeliveryRefs(inviteId: string, refs: { dmConversationId?: string; dmMessageId?: string; notificationId?: string }): Promise<void> {
    await this.prisma.watchPartyInvite.updateMany({
      where: { id: inviteId },
      data: {
        ...(refs.dmConversationId ? { dmConversationId: refs.dmConversationId } : {}),
        ...(refs.dmMessageId ? { dmMessageId: refs.dmMessageId } : {}),
        ...(refs.notificationId ? { notificationId: refs.notificationId } : {}),
      },
    });
  }

  async joinParty(userId: string, partyId: string, input?: WatchJoinInput, ctx?: WatchViewerContext): Promise<WatchPartyState> {
    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, include: { members: true } });
    if (!party) throw new PartyNotFoundError();
    if (party.roomState !== 'ACTIVE') throw new PartyEndedError();
    if (ctx?.blockedUserIds?.includes(party.hostId)) throw new PartyBannedError();
    const ban = await this.prisma.watchPartyBan.findUnique({ where: { partyId_userId: { partyId, userId } } });
    if (ban) throw new PartyBannedError();

    const isAnon = Boolean(ctx?.isAnonymous);
    if (isAnon && party.privacy !== 'PUBLIC') throw new PartyViewOnlyError();
    const existingMember = party.members.find((m) => m.userId === userId);
    const isAlready = Boolean(existingMember?.active) || party.hostId === userId;

    if (!isAlready) {
      if (party.locked) throw new PartyLockedError();
      const invite = await this.prisma.watchPartyInvite.findUnique({ where: { partyId_inviteeId: { partyId, inviteeId: userId } } });
      const validInv = invite && (!input?.inviteId || invite.id === input.inviteId) && invite.status !== 'IGNORED' && invite.status !== 'EXPIRED' && invite.status !== 'ROOM_ENDED' && invite.expiresAt.getTime() > this.nowMs();
      const validShare = Boolean(input?.shareCode && party.shareCode && input.shareCode === party.shareCode);
      if (party.privacy === 'PRIVATE' && !validInv && !validShare) {
        if (invite && invite.expiresAt.getTime() <= this.nowMs()) throw new InviteExpiredError();
        throw new PartyInviteRequiredError();
      }
      if (party.privacy === 'FRIENDS' && !ctx?.friendHostIds?.includes(party.hostId) && !validInv) throw new PartyFriendsOnlyError();
      if (party.members.filter((m) => m.active).length >= WATCH_MAX_PARTICIPANTS) throw new PartyFullError();
      if (validInv && invite) {
        await this.prisma.watchPartyInvite.update({ where: { id: invite.id }, data: { status: 'ACCEPTED', respondedAt: new Date(this.nowMs()) } });
      }
    }

    await this.prisma.watchPartyMember.upsert({
      where: { partyId_userId: { partyId, userId } },
      create: {
        partyId, userId, role: party.hostId === userId ? 'HOST' : 'GUEST',
        username: input?.username ?? null, displayName: input?.displayName ?? null, avatarUrl: input?.avatarUrl ?? null,
        micEnabled: false, camEnabled: false, canSpeak: party.hostId === userId || party.voicePolicy === 'OPEN',
        handRaised: false, isViewOnly: isAnon, active: true,
      },
      update: {
        active: true, isViewOnly: isAnon, leftAt: null,
        ...(input?.username ? { username: input.username } : {}),
        ...(input?.displayName ? { displayName: input.displayName } : {}),
        ...(input?.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
      },
    });
    const cnt = await this.prisma.watchPartyMember.count({ where: { partyId, active: true } });
    await this.prisma.watchParty.update({ where: { id: partyId }, data: { activeMemberCount: cnt, lastActivityAt: new Date(this.nowMs()) } });
    return this.loadFullState(partyId, party.hostId === userId || existingMember?.role === 'MODERATOR');
  }

  async leaveParty(userId: string, partyId: string, endRoomForAll = false): Promise<WatchLeaveResult> {
    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, include: { members: { orderBy: { joinedAt: 'asc' } } } });
    if (!party) throw new PartyNotFoundError();
    const now = new Date(this.nowMs());
    const isHost = party.hostId === userId;
    await this.prisma.watchPartyMember.updateMany({
      where: { partyId, userId },
      data: { active: false, micEnabled: false, camEnabled: false, handRaised: false, leftAt: now },
    });
    const remaining = party.members.filter((m) => m.active && m.userId !== userId);
    const eligible = remaining.filter((m) => !m.isViewOnly);
    const shouldEnd = (endRoomForAll && isHost) || remaining.length === 0 || (isHost && eligible.length === 0);
    let newHostId: string | null = null;
    let expiredInvites: WatchPartyInviteRecord[] = [];
    if (shouldEnd) {
      await this.prisma.watchPartyMember.updateMany({ where: { partyId }, data: { active: false, micEnabled: false, camEnabled: false, leftAt: now } });
      await this.prisma.watchParty.update({ where: { id: partyId }, data: { roomState: 'ENDED', status: 'PAUSED', endedAt: now, activeMemberCount: 0, lastActivityAt: now } });
      const pending = await this.prisma.watchPartyInvite.findMany({ where: { partyId, status: { in: ['PENDING', 'ACCEPTED'] } } });
      await this.prisma.watchPartyInvite.updateMany({ where: { partyId, status: { in: ['PENDING', 'ACCEPTED'] } }, data: { status: 'ROOM_ENDED', respondedAt: now } });
      expiredInvites = pending.map((inv) => ({ ...toInviteRecord(inv), status: 'ROOM_ENDED' }));
    } else if (isHost) {
      const next = eligible.find((m) => m.role === 'MODERATOR') ?? eligible[0]!;
      newHostId = next.userId;
      await this.prisma.watchParty.update({ where: { id: partyId }, data: { hostId: newHostId, activeMemberCount: remaining.length, lastActivityAt: now } });
      await this.prisma.watchPartyMember.update({ where: { partyId_userId: { partyId, userId: newHostId } }, data: { role: 'HOST', canSpeak: true } });
    } else {
      await this.prisma.watchParty.update({ where: { id: partyId }, data: { activeMemberCount: remaining.length, lastActivityAt: now } });
    }
    return { party: await this.loadFullState(partyId, false), roomEnded: shouldEnd, newHostId, expiredInvites };
  }

  private opsCtx() {
    return { prisma: this.prisma, nowMs: this.nowMs, ensureAccess: this.ensureAccess.bind(this), loadFullState: this.loadFullState.bind(this) };
  }

  syncPlayback(actorId: string, partyId: string, input: WatchPartySyncInput) { return syncPrismaPlayback(this.opsCtx(), actorId, partyId, input); }
  updateSettings(actorId: string, partyId: string, input: WatchSettingsInput, ctx?: WatchViewerContext) { return updatePrismaRoomSettings(this.opsCtx(), actorId, partyId, input, ctx); }
  mutateQueue(actorId: string, partyId: string, input: WatchQueueMutationInput) { return mutatePrismaRoomQueue(this.opsCtx(), actorId, partyId, input); }
  moderateMember(actorId: string, partyId: string, input: WatchModerationInput) { return moderatePrismaRoomMember(this.opsCtx(), actorId, partyId, input); }
  updateMediaState(userId: string, partyId: string, input: { micEnabled: boolean; camEnabled: boolean }) { return updatePrismaMediaState(this.opsCtx(), userId, partyId, input); }

  async setHandRaised(userId: string, partyId: string, raised: boolean): Promise<WatchPartyState> {
    const { role, isViewOnly } = await this.ensureAccess(userId, partyId, false);
    if (isViewOnly) throw new PartyViewOnlyError();
    await this.prisma.watchPartyMember.updateMany({ where: { partyId, userId }, data: { handRaised: raised } });
    return this.loadFullState(partyId, role !== 'GUEST');
  }

  triggerEffect(senderId: string, partyId: string, input: { command: WatchEffectKind; arg?: string | undefined; idempotencyKey: string; senderDisplayName?: string | undefined; senderUsername?: string | undefined }): Promise<WatchEffectBroadcast> {
    return triggerPrismaEffect(this.opsCtx(), senderId, partyId, input);
  }
  postChat(senderId: string, partyId: string, input: WatchPostChatInput) { return postPrismaChat(this.opsCtx(), senderId, partyId, input); }
  listChat(viewerId: string, partyId: string, cursor: string | undefined, limit: number, ctx?: WatchViewerContext) { return listPrismaChat(this.opsCtx(), viewerId, partyId, cursor, limit, ctx); }
  sweepInactiveRooms() { return sweepPrismaInactiveRooms(this.opsCtx()); }
}
