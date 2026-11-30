import { randomUUID } from 'node:crypto';
import {
  WATCH_INVITE_TTL_MS,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_PARTICIPANTS,
  WATCH_MAX_QUEUE_ITEMS,
} from '@genx/shared-types';
import { buildCursorPage, decodeCursor } from '@genx/cursor';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import {
  computeEffectivePositionMs,
  InvalidWatchSourceError,
  InviteExpiredError,
  InviteNotFoundError,
  PartyBannedError,
  PartyEndedError,
  PartyFullError,
  PartyHostOnlyError,
  PartyInviteRequiredError,
  PartyLockedError,
  PartyNotFoundError,
  PartyVersionConflictError,
  type CreateWatchPartyInput,
  type WatchChatPage,
  type WatchInviteRespondResult,
  type WatchJoinInput,
  type WatchLeaveResult,
  type WatchModerationInput,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyPage,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchPostChatInput,
  type WatchQueueMutationInput,
  type WatchRepository,
  type WatchRespondInviteInput,
  type WatchSettingsInput,
} from './repository.js';
import { toInviteRecord, toPartyRecord, toPartyState } from './prisma-helpers.js';
import {
  listPrismaChat,
  moderatePrismaRoomMember,
  mutatePrismaRoomQueue,
  postPrismaChat,
  sweepPrismaInactiveRooms,
  syncPrismaPlayback,
  updatePrismaMediaState,
  updatePrismaRoomSettings,
} from './prisma-mutations.js';
import { normalizeWatchSource, sanitizeWatchText } from './sanitize.js';

type WatchCursor = { createdAt: string; id: string };

export class PrismaWatchRepository implements WatchRepository {
  constructor(private readonly prisma: PrismaClient, private readonly nowMs: () => number = () => Date.now()) {}

  async isReady(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  private async loadFullState(partyId: string, includeInvites = false, db: PrismaClient | Prisma.TransactionClient = this.prisma): Promise<WatchPartyState> {
    const party = await db.watchParty.findUnique({
      where: { id: partyId },
      include: {
        members: { orderBy: { joinedAt: 'asc' } },
        ...(includeInvites ? { invites: { where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' } } } : {}),
      },
    });
    if (!party) throw new PartyNotFoundError();
    return toPartyState(party, party.members, this.nowMs(), includeInvites ? party.invites : undefined);
  }

  private async ensureAccess(viewerId: string, partyId: string, allowPendingInvite: boolean): Promise<{ isHost: boolean; isMember: boolean }> {
    const party = await this.prisma.watchParty.findUnique({
      where: { id: partyId },
      select: { id: true, hostId: true, roomState: true },
    });
    if (!party) throw new PartyNotFoundError();
    const ban = await this.prisma.watchPartyBan.findUnique({ where: { partyId_userId: { partyId, userId: viewerId } } });
    if (ban) throw new PartyBannedError();
    const member = await this.prisma.watchPartyMember.findUnique({ where: { partyId_userId: { partyId, userId: viewerId } } });
    if (party.hostId === viewerId || member?.active) {
      return { isHost: party.hostId === viewerId, isMember: true };
    }
    if (allowPendingInvite) {
      const invite = await this.prisma.watchPartyInvite.findUnique({ where: { partyId_inviteeId: { partyId, inviteeId: viewerId } } });
      if (invite && (invite.status === 'PENDING' || invite.status === 'ACCEPTED') && invite.expiresAt.getTime() > this.nowMs()) {
        return { isHost: false, isMember: false };
      }
    }
    throw new PartyInviteRequiredError();
  }

  async createParty(hostId: string, input: CreateWatchPartyInput): Promise<WatchPartyState> {
    let normalized: { sourceUrl: string; videoId: string | null };
    try {
      normalized = normalizeWatchSource(input.sourceType, input.sourceUrl);
    } catch {
      throw new InvalidWatchSourceError();
    }
    const cleanTitle = sanitizeWatchText(input.title, 140) || 'Watch Together';
    const cleanVideoTitle = sanitizeWatchText(input.videoTitle ?? input.title, 160) || 'YouTube Video';

    return this.prisma.$transaction(async (db) => {
      const prior = await db.watchOperation.findUnique({ where: { userId_idempotencyKey: { userId: hostId, idempotencyKey: input.idempotencyKey } } });
      if (prior) return this.loadFullState(prior.partyId, true, db);

      const partyId = randomUUID();
      const now = new Date(this.nowMs());
      await db.watchParty.create({
        data: {
          id: partyId,
          hostId,
          title: cleanTitle,
          videoTitle: cleanVideoTitle,
          sourceType: input.sourceType,
          sourceUrl: normalized.sourceUrl,
          isPrivate: true,
          roomState: 'ACTIVE',
          controlPolicy: input.controlPolicy,
          locked: false,
          theme: input.theme,
          livekitRoomName: `genx-watch-${partyId}`,
          queue: [],
          status: 'PAUSED',
          positionMs: 0,
          playbackRate: 1,
          serverTimestampMs: BigInt(now.getTime()),
          version: 1,
          lastActivityAt: now,
          members: {
            create: {
              userId: hostId,
              role: 'HOST',
              username: input.hostUsername ?? null,
              displayName: input.hostDisplayName ?? null,
              avatarUrl: input.hostAvatarUrl ?? null,
              micEnabled: false,
              camEnabled: false,
              active: true,
            },
          },
        },
      });
      await db.watchOperation.create({ data: { id: randomUUID(), userId: hostId, idempotencyKey: input.idempotencyKey, partyId, action: 'CREATE' } });
      return this.loadFullState(partyId, true, db);
    });
  }

  async listParties(viewerId: string, cursor: string | undefined, limit: number): Promise<WatchPartyPage> {
    const key = cursor ? decodeCursor<WatchCursor>(cursor) : undefined;
    const keyDate = key ? new Date(key.createdAt) : undefined;
    const now = new Date(this.nowMs());
    const rows = await this.prisma.watchParty.findMany({
      where: {
        roomState: 'ACTIVE',
        bans: { none: { userId: viewerId } },
        OR: [
          { members: { some: { userId: viewerId, active: true } } },
          { invites: { some: { inviteeId: viewerId, status: 'PENDING', expiresAt: { gt: now } } } },
        ],
        ...(key && keyDate ? { AND: [{ OR: [{ createdAt: { lt: keyDate } }, { createdAt: keyDate, id: { lt: key.id } }] }] } : {}),
      },
      include: {
        members: { where: { active: true }, select: { userId: true } },
        invites: { where: { inviteeId: viewerId }, take: 1 },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit + 1,
    });

    const mapped = rows.map((r) => {
      const rec = toPartyRecord(r);
      const myInv = r.invites[0];
      return {
        ...rec,
        effectivePositionMs: computeEffectivePositionMs(rec, this.nowMs()),
        memberCount: r.members.length,
        myInviteId: myInv?.id ?? null,
        myInviteStatus: (myInv?.status as WatchPartyInviteRecord['status']) ?? null,
        limits: { maxParticipants: WATCH_MAX_PARTICIPANTS, maxActiveCameras: WATCH_MAX_ACTIVE_CAMERAS, maxActiveMics: WATCH_MAX_ACTIVE_MICS, maxQueueItems: WATCH_MAX_QUEUE_ITEMS },
      };
    });
    const page = buildCursorPage(mapped, limit, (p) => ({ createdAt: p.createdAt.toISOString(), id: p.id }));
    return page.nextCursor ? { items: page.items, nextCursor: page.nextCursor } : { items: page.items };
  }

  async getParty(viewerId: string, partyId: string): Promise<WatchPartyState | null> {
    const exists = await this.prisma.watchParty.findUnique({ where: { id: partyId }, select: { id: true } });
    if (!exists) return null;
    const { isHost } = await this.ensureAccess(viewerId, partyId, true);
    return this.loadFullState(partyId, isHost);
  }

  async createInvites(inviterId: string, partyId: string, recipientIds: string[]): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }> {
    const { isHost } = await this.ensureAccess(inviterId, partyId, false);
    if (!isHost) throw new PartyHostOnlyError();

    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, include: { members: { where: { active: true } } } });
    if (!party) throw new PartyNotFoundError();
    if (party.roomState !== 'ACTIVE') throw new PartyEndedError();

    const expiresAt = new Date(this.nowMs() + WATCH_INVITE_TTL_MS);
    const created: WatchPartyInviteRecord[] = [];
    for (const inviteeId of [...new Set(recipientIds.filter((id) => id !== inviterId))]) {
      const banned = await this.prisma.watchPartyBan.findUnique({ where: { partyId_userId: { partyId, userId: inviteeId } } });
      if (banned) continue;
      const row = await this.prisma.watchPartyInvite.upsert({
        where: { partyId_inviteeId: { partyId, inviteeId } },
        create: { id: randomUUID(), partyId, inviterId, inviteeId, status: 'PENDING', expiresAt },
        update: { inviterId, status: 'PENDING', expiresAt, respondedAt: null },
      });
      created.push(toInviteRecord(row));
    }
    const state = await this.loadFullState(partyId, true);
    return { party: state, invites: created };
  }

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

  async getInvite(viewerId: string, inviteId: string): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null> {
    const row = await this.prisma.watchPartyInvite.findUnique({ where: { id: inviteId }, include: { party: true } });
    if (!row || (row.inviteeId !== viewerId && row.inviterId !== viewerId)) return null;
    return { invite: toInviteRecord(row), party: toPartyRecord(row.party) };
  }

  async respondInvite(userId: string, inviteId: string, input: WatchRespondInviteInput): Promise<WatchInviteRespondResult> {
    const row = await this.prisma.watchPartyInvite.findUnique({ where: { id: inviteId }, include: { party: true } });
    if (!row || row.inviteeId !== userId) throw new InviteNotFoundError();
    if (row.party.roomState !== 'ACTIVE') {
      const updated = await this.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'ROOM_ENDED', respondedAt: new Date(this.nowMs()) } });
      throw new InviteExpiredError(`Room has ended (${updated.status})`);
    }
    if (row.expiresAt.getTime() <= this.nowMs()) {
      await this.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'EXPIRED', respondedAt: new Date(this.nowMs()) } });
      throw new InviteExpiredError('This invite has expired');
    }
    if (input.action === 'IGNORE') {
      const updated = await this.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'IGNORED', respondedAt: new Date(this.nowMs()) } });
      return { invite: toInviteRecord(updated), party: null };
    }
    const party = await this.joinParty(userId, row.partyId, {
      inviteId,
      ...(input.username ? { username: input.username } : {}),
      ...(input.displayName ? { displayName: input.displayName } : {}),
      ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
    });
    const updated = await this.prisma.watchPartyInvite.update({ where: { id: inviteId }, data: { status: 'ACCEPTED', respondedAt: new Date(this.nowMs()) } });
    return { invite: toInviteRecord(updated), party };
  }

  async joinParty(userId: string, partyId: string, input?: WatchJoinInput): Promise<WatchPartyState> {
    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, include: { members: true } });
    if (!party) throw new PartyNotFoundError();
    if (party.roomState !== 'ACTIVE') throw new PartyEndedError();

    const ban = await this.prisma.watchPartyBan.findUnique({ where: { partyId_userId: { partyId, userId } } });
    if (ban) throw new PartyBannedError();

    const existingMember = party.members.find((m) => m.userId === userId);
    const isAlreadyMember = Boolean(existingMember?.active) || party.hostId === userId;
    if (!isAlreadyMember) {
      if (party.locked) throw new PartyLockedError();
      const invite = await this.prisma.watchPartyInvite.findUnique({ where: { partyId_inviteeId: { partyId, inviteeId: userId } } });
      if (!invite || (input?.inviteId && invite.id !== input.inviteId)) throw new PartyInviteRequiredError();
      if (invite.status === 'IGNORED' || invite.status === 'EXPIRED' || invite.status === 'ROOM_ENDED' || invite.expiresAt.getTime() <= this.nowMs()) {
        throw new InviteExpiredError('Invite is expired or no longer active');
      }
      const activeCount = party.members.filter((m) => m.active).length;
      if (activeCount >= WATCH_MAX_PARTICIPANTS) throw new PartyFullError();
      await this.prisma.watchPartyInvite.update({ where: { id: invite.id }, data: { status: 'ACCEPTED', respondedAt: new Date(this.nowMs()) } });
    }

    await this.prisma.watchPartyMember.upsert({
      where: { partyId_userId: { partyId, userId } },
      create: {
        partyId,
        userId,
        role: party.hostId === userId ? 'HOST' : 'GUEST',
        username: input?.username ?? null,
        displayName: input?.displayName ?? null,
        avatarUrl: input?.avatarUrl ?? null,
        micEnabled: false,
        camEnabled: false,
        active: true,
      },
      update: {
        active: true,
        leftAt: null,
        ...(input?.username ? { username: input.username } : {}),
        ...(input?.displayName ? { displayName: input.displayName } : {}),
        ...(input?.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
      },
    });
    await this.prisma.watchParty.update({ where: { id: partyId }, data: { lastActivityAt: new Date(this.nowMs()) } });
    return this.loadFullState(partyId, party.hostId === userId);
  }

  async leaveParty(userId: string, partyId: string, endRoomForAll = false): Promise<WatchLeaveResult> {
    const party = await this.prisma.watchParty.findUnique({ where: { id: partyId }, include: { members: { orderBy: { joinedAt: 'asc' } } } });
    if (!party) throw new PartyNotFoundError();
    const now = new Date(this.nowMs());
    const isHost = party.hostId === userId;

    await this.prisma.watchPartyMember.updateMany({
      where: { partyId, userId },
      data: { active: false, micEnabled: false, camEnabled: false, leftAt: now },
    });

    const remaining = party.members.filter((m) => m.active && m.userId !== userId);
    const shouldEnd = (endRoomForAll && isHost) || remaining.length === 0;
    let newHostId: string | null = null;
    let expiredInvites: WatchPartyInviteRecord[] = [];

    if (shouldEnd) {
      await this.prisma.watchPartyMember.updateMany({ where: { partyId }, data: { active: false, micEnabled: false, camEnabled: false, leftAt: now } });
      await this.prisma.watchParty.update({ where: { id: partyId }, data: { roomState: 'ENDED', status: 'PAUSED', endedAt: now, lastActivityAt: now } });
      const pending = await this.prisma.watchPartyInvite.findMany({ where: { partyId, status: { in: ['PENDING', 'ACCEPTED'] } } });
      await this.prisma.watchPartyInvite.updateMany({ where: { partyId, status: { in: ['PENDING', 'ACCEPTED'] } }, data: { status: 'ROOM_ENDED', respondedAt: now } });
      expiredInvites = pending.map((inv) => ({ ...toInviteRecord(inv), status: 'ROOM_ENDED' }));
    } else if (isHost && remaining[0]) {
      newHostId = remaining[0].userId;
      await this.prisma.watchParty.update({ where: { id: partyId }, data: { hostId: newHostId, lastActivityAt: now } });
      await this.prisma.watchPartyMember.update({ where: { partyId_userId: { partyId, userId: newHostId } }, data: { role: 'HOST' } });
    }

    return { party: await this.loadFullState(partyId, false), roomEnded: shouldEnd, newHostId, expiredInvites };
  }

  syncPlayback(actorId: string, partyId: string, input: WatchPartySyncInput): Promise<WatchPartyState> {
    return syncPrismaPlayback(this.opsCtx(), actorId, partyId, input);
  }

  private opsCtx() {
    return {
      prisma: this.prisma,
      nowMs: this.nowMs,
      ensureAccess: this.ensureAccess.bind(this),
      loadFullState: this.loadFullState.bind(this),
    };
  }

  updateSettings(hostId: string, partyId: string, input: WatchSettingsInput): Promise<WatchPartyState> {
    return updatePrismaRoomSettings(this.opsCtx(), hostId, partyId, input);
  }

  mutateQueue(actorId: string, partyId: string, input: WatchQueueMutationInput): Promise<WatchPartyState> {
    return mutatePrismaRoomQueue(this.opsCtx(), actorId, partyId, input);
  }

  moderateMember(hostId: string, partyId: string, input: WatchModerationInput): Promise<{ party: WatchPartyState; systemMessage: WatchPartyChatRecord | null }> {
    return moderatePrismaRoomMember(this.opsCtx(), hostId, partyId, input);
  }

  updateMediaState(userId: string, partyId: string, input: { micEnabled: boolean; camEnabled: boolean }): Promise<WatchPartyState> {
    return updatePrismaMediaState(this.opsCtx(), userId, partyId, input);
  }

  postChat(senderId: string, partyId: string, input: WatchPostChatInput): Promise<WatchPartyChatRecord> {
    return postPrismaChat(this.opsCtx(), senderId, partyId, input);
  }

  listChat(viewerId: string, partyId: string, cursor: string | undefined, limit: number): Promise<WatchChatPage> {
    return listPrismaChat(this.opsCtx(), viewerId, partyId, cursor, limit);
  }

  sweepInactiveRooms(): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }> {
    return sweepPrismaInactiveRooms(this.opsCtx());
  }
}
