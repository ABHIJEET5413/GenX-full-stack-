import { computeVoiceLevel, DEFAULT_VOICE_ECONOMY_CONFIG, type VoiceEconomyConfig, type VoiceGameActionInput } from '@genx/shared-types';
import { Prisma, type PrismaClient } from './generated/prisma/index.js';
import { applyVoiceGameAction, normalizeGameState, removePlayerFromGame } from './game-engine.js';
import { VoiceError, type VoiceChatMessageDto, type VoiceRepository } from './repository.js';
import { hydrateRoomDetail, loadProfilesMap, mapBondDto, requireActivePrismaProfile } from './prisma-helpers.js';
import { appendPrismaLedger, bumpPrismaMissionProgress, hydrateSelfProfile, prismaCheckAccess, prismaCreateProfile, prismaGetPublicProfile, prismaUpdateProfile } from './prisma-profile.js';
import { createPrismaSystemChat, prismaCreateRoom, prismaJoinRoom, prismaListLobby, prismaRankings, prismaUpdateRoom } from './prisma-rooms.js';
import { prismaSeatAction } from './prisma-seats.js';
import { prismaClaimReward, prismaGetMissions, prismaListGiftHistory, prismaListLedger, prismaSendGift } from './prisma-economy.js';
import { sanitizeVoiceChatMessage, utcDayKey } from './sanitize.js';

export class PrismaVoiceRepository implements VoiceRepository {
  constructor(
    private readonly prisma: PrismaClient,
    public readonly economyConfig: VoiceEconomyConfig = DEFAULT_VOICE_ECONOMY_CONFIG,
    private readonly now: () => number = () => Date.now(),
  ) {}

  async ready(): Promise<boolean> {
    try { await this.prisma.$queryRaw`SELECT 1`; return true; } catch { return false; }
  }
  async checkAccess(userId: string, accountAgeYears: number | null) { return prismaCheckAccess(this.prisma, this.economyConfig, userId, accountAgeYears, this.now()); }
  async getSelfProfile(userId: string) {
    const prof = await this.prisma.voiceProfile.findUnique({ where: { userId } });
    if (!prof) return null;
    if (prof.suspendedAt) throw new VoiceError(403, 'VOICE_PROFILE_SUSPENDED', prof.suspendedReason || 'Suspended.');
    return hydrateSelfProfile(this.prisma, this.economyConfig, prof, this.now());
  }
  async getPublicProfile(viewerUserId: string, targetProfileId: string) { return prismaGetPublicProfile(this.prisma, viewerUserId, targetProfileId); }
  async createProfile(userId: string, accountAgeYears: number | null, input: Parameters<VoiceRepository['createProfile']>[2]) {
    return prismaCreateProfile(this.prisma, this.economyConfig, userId, accountAgeYears, input, this.now());
  }
  async updateProfile(userId: string, input: Parameters<VoiceRepository['updateProfile']>[1]) {
    return prismaUpdateProfile(this.prisma, this.economyConfig, userId, input, this.now());
  }
  async submitCorrectionRequest(userId: string, input: Parameters<VoiceRepository['submitCorrectionRequest']>[1]) {
    const prof = await requireActivePrismaProfile(this.prisma, userId);
    const row = await this.prisma.voiceProfileCorrection.upsert({
      where: { voiceProfileId_idempotencyKey: { voiceProfileId: prof.id, idempotencyKey: input.idempotencyKey } },
      create: { voiceProfileId: prof.id, field: input.field, requestedValue: input.requestedValue, reason: input.reason, idempotencyKey: input.idempotencyKey },
      update: {},
    });
    return { id: row.id, status: row.status };
  }
  async adminSuspendProfile(targetProfileId: string, suspended: boolean, reason: string) {
    await this.prisma.voiceProfile.update({
      where: { id: targetProfileId },
      data: { suspendedAt: suspended ? new Date(this.now()) : null, suspendedReason: suspended ? reason : null },
    });
    if (suspended) {
      await this.prisma.voiceRoomSeat.updateMany({ where: { occupantProfileId: targetProfileId }, data: { occupantProfileId: null, micOn: false } });
      await this.prisma.voiceRoomMember.updateMany({ where: { voiceProfileId: targetProfileId }, data: { active: false } });
    }
    return { profileId: targetProfileId, suspended };
  }

  async listLobbyRooms(userId: string, query: Parameters<VoiceRepository['listLobbyRooms']>[1]) { return prismaListLobby(this.prisma, userId, query); }
  async getRankings(userId: string, query: Parameters<VoiceRepository['getRankings']>[1]) { return prismaRankings(this.prisma, userId, query, this.now()); }
  async createRoom(userId: string, input: Parameters<VoiceRepository['createRoom']>[1]) { return prismaCreateRoom(this.prisma, userId, input, this.now()); }
  async getRoom(userId: string, roomId: string) {
    const prof = await requireActivePrismaProfile(this.prisma, userId);
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
    if (!room) throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    const banned = await this.prisma.voiceRoomBan.findUnique({ where: { roomId_voiceProfileId: { roomId, voiceProfileId: prof.id } } });
    if (banned) throw new VoiceError(403, 'VOICE_ROOM_BANNED', 'You were removed from this room.');
    return hydrateRoomDetail(this.prisma, room, prof.id);
  }
  async joinRoom(userId: string, roomId: string, passcode?: string) { return prismaJoinRoom(this.prisma, userId, roomId, passcode, this.now()); }
  async leaveRoom(userId: string, roomId: string, endForAll = false) {
    const prof = await requireActivePrismaProfile(this.prisma, userId);
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
    if (!room) throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    const now = new Date(this.now());
    await this.prisma.$transaction(async (tx) => {
      await tx.voiceRoomSeat.updateMany({ where: { roomId, occupantProfileId: prof.id }, data: { occupantProfileId: null, micOn: false, mutedByHost: false, disconnectedAt: null } });
      await tx.voiceRoomMember.updateMany({ where: { roomId, voiceProfileId: prof.id }, data: { active: false, leftAt: now, seatRequestedIdx: null, invitedSeatIdx: null } });
      const activeLeft = await tx.voiceRoomMember.findMany({ where: { roomId, active: true }, orderBy: { joinedAt: 'asc' } });
      if ((endForAll && room.ownerProfileId === prof.id) || activeLeft.length === 0) {
        await tx.voiceRoom.update({ where: { id: roomId }, data: { status: 'ENDED', endedAt: now, listenerCount: 0, seatedCount: 0, gameState: Prisma.DbNull } });
      } else if (room.ownerProfileId === prof.id) {
        const next = activeLeft.find((m) => m.role === 'MODERATOR') ?? activeLeft[0]!;
        const curGame = normalizeGameState(room.gameState);
        const nextGame = curGame ? removePlayerFromGame(curGame, prof.id, next.voiceProfileId, this.now()).next : null;
        await tx.voiceRoom.update({
          where: { id: roomId },
          data: { ownerProfileId: next.voiceProfileId, listenerCount: activeLeft.length, ...(curGame ? { gameState: (nextGame ?? Prisma.DbNull) as Prisma.InputJsonValue } : {}) },
        });
        await tx.voiceRoomMember.update({ where: { id: next.id }, data: { role: 'OWNER' } });
      } else {
        const curGame = normalizeGameState(room.gameState);
        const nextGame = curGame ? removePlayerFromGame(curGame, prof.id, room.ownerProfileId, this.now()).next : null;
        await tx.voiceRoom.update({
          where: { id: roomId },
          data: { listenerCount: activeLeft.length, ...(curGame ? { gameState: (nextGame ?? Prisma.DbNull) as Prisma.InputJsonValue } : {}) },
        });
      }
    });
    const fresh = await this.prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
    return { room: await hydrateRoomDetail(this.prisma, fresh, prof.id), ended: fresh.status === 'ENDED' };
  }
  async markDisconnected(userId: string, roomId: string) {
    const prof = await this.prisma.voiceProfile.findUnique({ where: { userId } });
    if (!prof) return null;
    await this.prisma.voiceRoomSeat.updateMany({ where: { roomId, occupantProfileId: prof.id }, data: { disconnectedAt: new Date(this.now()), micOn: false } });
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
    return room ? hydrateRoomDetail(this.prisma, room, prof.id) : null;
  }
  async updateRoom(userId: string, roomId: string, input: Parameters<VoiceRepository['updateRoom']>[2]) { return prismaUpdateRoom(this.prisma, userId, roomId, input, this.now()); }
  async seatAction(userId: string, roomId: string, input: Parameters<VoiceRepository['seatAction']>[2]) { return prismaSeatAction(this.prisma, this.economyConfig, userId, roomId, input, this.now()); }
  async gameAction(userId: string, roomId: string, input: VoiceGameActionInput) {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
    if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    if (!room.members.some((m) => m.voiceProfileId === actor.id && m.active)) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room first.');
    const activeIds = room.members.filter((m) => m.active).map((m) => m.voiceProfileId);
    const profiles = await loadProfilesMap(this.prisma, activeIds);
    const activeMembers = activeIds
      .map((id) => profiles.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({ profileId: p.id, displayName: p.displayName, voiceHandle: p.voiceHandle, level: computeVoiceLevel(p.popularity).level }));
    const nowMs = this.now();
    const res = applyVoiceGameAction({
      state: normalizeGameState(room.gameState),
      ownerProfileId: room.ownerProfileId,
      actor: { profileId: actor.id, displayName: actor.displayName, voiceHandle: actor.voiceHandle, level: computeVoiceLevel(actor.popularity).level },
      activeMembers,
      action: input,
      nowMs,
    });
    await this.prisma.$transaction(async (tx) => {
      if (res.clearLoungeSeats) {
        await tx.voiceRoomSeat.updateMany({ where: { roomId }, data: { occupantProfileId: null, micOn: false, disconnectedAt: null } });
      }
      await tx.voiceRoom.update({
        where: { id: roomId },
        data: {
          gameState: (res.next ?? Prisma.DbNull) as Prisma.InputJsonValue,
          ...(res.clearLoungeSeats ? { seatedCount: 0 } : {}),
          lastActivityAt: new Date(nowMs),
        },
      });
    });
    const systemMessage = res.systemMessageText ? await createPrismaSystemChat(this.prisma, roomId, res.systemMessageText) : null;
    const fresh = await this.prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
    return { room: await hydrateRoomDetail(this.prisma, fresh, actor.id), systemMessage };
  }
  async isUserAuthorizedForRoomSocket(userId: string, roomId?: string) {
    const denial = await this.prisma.voiceAgeDenial.findUnique({ where: { userId } });
    if (denial) return { allowed: false, code: 'VOICE_ROOMS_UNDER_18_LOCKED' };
    const prof = await this.prisma.voiceProfile.findUnique({ where: { userId } });
    if (!prof) return { allowed: false, code: 'VOICE_PROFILE_REQUIRED' };
    if (prof.suspendedAt) return { allowed: false, code: 'VOICE_PROFILE_SUSPENDED' };
    if (!roomId) return { allowed: true, profileId: prof.id };
    const mem = await this.prisma.voiceRoomMember.findUnique({ where: { roomId_voiceProfileId: { roomId, voiceProfileId: prof.id } } });
    if (!mem?.active) return { allowed: false, code: 'NOT_IN_ROOM' };
    return { allowed: true, profileId: prof.id };
  }

  async listChat(userId: string, roomId: string, limit = 60): Promise<{ items: VoiceChatMessageDto[] }> {
    const prof = await requireActivePrismaProfile(this.prisma, userId);
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId } });
    if (!room) throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    const blocks = await this.prisma.voiceBlock.findMany({ where: { blockerId: prof.id } });
    const blockedSet = new Set(blocks.map((b) => b.blockedId));
    const rows = await this.prisma.voiceRoomChat.findMany({
      where: { roomId, ...(room.chatClearedAt ? { createdAt: { gte: room.chatClearedAt } } : {}) },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: limit,
    });
    const items = rows
      .reverse()
      .filter((r) => !r.senderProfileId || !blockedSet.has(r.senderProfileId))
      .map((r) => ({
        id: r.id, roomId: r.roomId, senderProfileId: r.senderProfileId, senderHandle: r.senderHandle, senderName: r.senderName,
        senderLevel: r.senderLevel, senderLevelEmoji: computeVoiceLevel(0).emoji,
        kind: (r.kind as VoiceChatMessageDto['kind']) || 'TEXT', body: r.body,
        meta: (r.meta as Record<string, unknown> | null) ?? null, createdAt: r.createdAt.toISOString(),
      }));
    return { items };
  }

  async sendChat(userId: string, roomId: string, body: string) {
    const prof = await requireActivePrismaProfile(this.prisma, userId);
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { members: true } });
    if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    if (!room.members.some((m) => m.voiceProfileId === prof.id && m.active)) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room first.');
    const san = sanitizeVoiceChatMessage(body);
    if (!san.body) throw new VoiceError(400, 'EMPTY_MESSAGE', 'Enter a message.');
    const lvl = computeVoiceLevel(prof.popularity);
    const nowMs = this.now();
    let rewardAwarded: { coins: number; label: string } | undefined;
    const row = await this.prisma.$transaction(async (tx) => {
      const msg = await tx.voiceRoomChat.create({
        data: { roomId, senderProfileId: prof.id, senderHandle: prof.voiceHandle, senderName: prof.displayName, senderLevel: lvl.level, kind: 'TEXT', body: san.body },
      });
      await bumpPrismaMissionProgress(tx, prof.id, 'CHAT_MESSAGES', 1, nowMs);
      const day = utcDayKey(nowMs);
      const exists = await tx.voiceRewardClaim.findUnique({ where: { voiceProfileId_rewardKey_periodKey: { voiceProfileId: prof.id, rewardKey: 'daily_chat', periodKey: day } } });
      if (!san.piiBlocked && !exists && this.economyConfig.chatDailyCoins > 0) {
        await appendPrismaLedger(tx, prof.id, this.economyConfig.chatDailyCoins, 'DAILY_CHAT', `daily_chat:${day}`, roomId);
        await tx.voiceRewardClaim.create({ data: { voiceProfileId: prof.id, rewardKey: 'daily_chat', periodKey: day, coinsAwarded: this.economyConfig.chatDailyCoins } });
        rewardAwarded = { coins: this.economyConfig.chatDailyCoins, label: 'First chat of the day' };
      }
      return msg;
    });
    return {
      message: { id: row.id, roomId, senderProfileId: prof.id, senderHandle: prof.voiceHandle, senderName: prof.displayName, senderLevel: lvl.level, senderLevelEmoji: lvl.emoji, kind: 'TEXT' as const, body: row.body, meta: san.piiBlocked ? { piiFiltered: true } : null, createdAt: row.createdAt.toISOString() },
      piiWarned: san.piiBlocked,
      ...(rewardAwarded ? { rewardAwarded } : {}),
    };
  }

  async moderateRoom(userId: string, roomId: string, input: Parameters<VoiceRepository['moderateRoom']>[2]) {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    const room = await this.prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
    if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    const isOwner = room.ownerProfileId === actor.id;
    const isStaff = isOwner || room.members.some((m) => m.voiceProfileId === actor.id && m.role === 'MODERATOR');
    if (!isStaff) throw new VoiceError(403, 'VOICE_STAFF_ONLY', 'Staff only.');

    let systemMessage: VoiceChatMessageDto | null = null;
    if (input.action === 'CLEAR_CHAT') {
      await this.prisma.voiceRoom.update({ where: { id: roomId }, data: { chatClearedAt: new Date(this.now()) } });
      systemMessage = await createPrismaSystemChat(this.prisma, roomId, `${actor.displayName} cleared room chat.`);
    } else if (input.action === 'SLOW_MODE') {
      await this.prisma.voiceRoom.update({ where: { id: roomId }, data: { slowModeSec: input.slowModeSec ?? 0 } });
      systemMessage = await createPrismaSystemChat(this.prisma, roomId, input.slowModeSec ? `Slow mode set to ${input.slowModeSec}s.` : 'Slow mode turned off.');
    } else if (input.targetProfileId) {
      if (input.targetProfileId === room.ownerProfileId) throw new VoiceError(403, 'CANNOT_MODERATE_OWNER', 'Cannot moderate owner.');
      if (input.action === 'PROMOTE_MOD' || input.action === 'DEMOTE_MOD') {
        if (!isOwner) throw new VoiceError(403, 'OWNER_ONLY', 'Owner only.');
        await this.prisma.voiceRoomMember.updateMany({ where: { roomId, voiceProfileId: input.targetProfileId }, data: { role: input.action === 'PROMOTE_MOD' ? 'MODERATOR' : 'LISTENER' } });
      } else if (input.action === 'KICK' || input.action === 'BAN') {
        await this.prisma.$transaction(async (tx) => {
          await tx.voiceRoomSeat.updateMany({ where: { roomId, occupantProfileId: input.targetProfileId! }, data: { occupantProfileId: null, micOn: false } });
          await tx.voiceRoomMember.updateMany({ where: { roomId, voiceProfileId: input.targetProfileId! }, data: { active: false } });
          const curGame = normalizeGameState(room.gameState);
          if (curGame) {
            const nextGame = removePlayerFromGame(curGame, input.targetProfileId!, room.ownerProfileId, this.now()).next;
            await tx.voiceRoom.update({ where: { id: roomId }, data: { gameState: (nextGame ?? Prisma.DbNull) as Prisma.InputJsonValue } });
          }
          if (input.action === 'BAN') {
            await tx.voiceRoomBan.upsert({ where: { roomId_voiceProfileId: { roomId, voiceProfileId: input.targetProfileId! } }, create: { roomId, voiceProfileId: input.targetProfileId!, bannedById: actor.id, ...(input.reason ? { reason: input.reason } : {}) }, update: {} });
          }
        });
      }
    }
    const fresh = await this.prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
    return { room: await hydrateRoomDetail(this.prisma, fresh, actor.id), systemMessage, ...(input.targetProfileId ? { affectedProfileId: input.targetProfileId } : {}) };
  }

  async setBlock(userId: string, targetProfileId: string, blocked: boolean) {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    if (blocked) await this.prisma.voiceBlock.upsert({ where: { blockerId_blockedId: { blockerId: actor.id, blockedId: targetProfileId } }, create: { blockerId: actor.id, blockedId: targetProfileId }, update: {} });
    else await this.prisma.voiceBlock.deleteMany({ where: { blockerId: actor.id, blockedId: targetProfileId } });
    const rows = await this.prisma.voiceBlock.findMany({ where: { blockerId: actor.id } });
    return { blockedProfileIds: rows.map((r) => r.blockedId) };
  }

  async setFollowHost(userId: string, targetProfileId: string, following: boolean) {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    if (following) await this.prisma.voiceFollow.upsert({ where: { followerId_targetId: { followerId: actor.id, targetId: targetProfileId } }, create: { followerId: actor.id, targetId: targetProfileId }, update: {} });
    else await this.prisma.voiceFollow.deleteMany({ where: { followerId: actor.id, targetId: targetProfileId } });
    const rows = await this.prisma.voiceFollow.findMany({ where: { followerId: actor.id } });
    return { followingProfileIds: rows.map((r) => r.targetId) };
  }

  async createReport(userId: string, input: Parameters<VoiceRepository['createReport']>[1]) {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    const row = await this.prisma.voiceSafetyReport.upsert({
      where: { reporterId_idempotencyKey: { reporterId: actor.id, idempotencyKey: input.idempotencyKey } },
      create: { reporterId: actor.id, targetType: input.targetType, targetId: input.targetId, ...(input.roomId ? { roomId: input.roomId } : {}), category: input.category, details: input.details, idempotencyKey: input.idempotencyKey },
      update: {},
    });
    return { id: row.id, status: row.status };
  }

  async sendGift(userId: string, roomId: string, input: Parameters<VoiceRepository['sendGift']>[2]) { return prismaSendGift(this.prisma, userId, roomId, input, this.now()); }
  async getMissions(userId: string) { return prismaGetMissions(this.prisma, this.economyConfig, userId, this.now()); }
  async claimReward(userId: string, input: Parameters<VoiceRepository['claimReward']>[1]) { return prismaClaimReward(this.prisma, this.economyConfig, userId, input, this.now()); }

  async recordPresenceHeartbeat(userId: string, input: { roomId?: string; tabVisible: boolean; activeInteraction: boolean }) {
    const prof = await requireActivePrismaProfile(this.prisma, userId);
    if (!input.tabVisible || !input.activeInteraction || !input.roomId) return { rewardsAwarded: [], coinBalance: prof.coinBalance, activeSecondsToday: 0 };
    const nowMs = this.now();
    const day = utcDayKey(nowMs);
    const mem = await this.prisma.voiceRoomMember.findUnique({ where: { roomId_voiceProfileId: { roomId: input.roomId, voiceProfileId: prof.id } } });
    if (!mem?.active) return { rewardsAwarded: [], coinBalance: prof.coinBalance, activeSecondsToday: 0 };
    const deltaSec = Math.min(45, Math.max(15, Math.round((nowMs - mem.lastHeartbeatAt.getTime()) / 1000)));
    await this.prisma.voiceRoomMember.update({ where: { id: mem.id }, data: { lastHeartbeatAt: new Date(nowMs) } });
    const prog = await this.prisma.voiceMissionProgress.upsert({
      where: { voiceProfileId_metric_periodKey: { voiceProfileId: prof.id, metric: 'ACTIVE_SECONDS', periodKey: day } },
      create: { voiceProfileId: prof.id, metric: 'ACTIVE_SECONDS', periodKey: day, value: deltaSec },
      update: { value: { increment: deltaSec } },
    });
    const rewardsAwarded: Array<{ coins: number; label: string }> = [];
    const maxSteps = Math.floor(this.economyConfig.roomTimeDailyCapCoins / Math.max(1, this.economyConfig.roomTimeStepCoins));
    const earnedSteps = Math.min(maxSteps, Math.floor(prog.value / this.economyConfig.roomTimeStepSeconds));
    let bal = prof.coinBalance;
    for (let s = 1; s <= earnedSteps; s += 1) {
      const rk = `room_time:${s}`;
      const ex = await this.prisma.voiceRewardClaim.findUnique({ where: { voiceProfileId_rewardKey_periodKey: { voiceProfileId: prof.id, rewardKey: rk, periodKey: day } } });
      if (!ex) {
        bal = await this.prisma.$transaction(async (tx) => {
          await tx.voiceRewardClaim.create({ data: { voiceProfileId: prof.id, rewardKey: rk, periodKey: day, coinsAwarded: this.economyConfig.roomTimeStepCoins } });
          return (await appendPrismaLedger(tx, prof.id, this.economyConfig.roomTimeStepCoins, 'ROOM_TIME_REWARD', `${rk}:${day}`, input.roomId ?? null)).balanceAfter;
        });
        rewardsAwarded.push({ coins: this.economyConfig.roomTimeStepCoins, label: 'Active room time reward' });
      }
    }
    return { rewardsAwarded, coinBalance: bal, activeSecondsToday: prog.value };
  }

  async listLedger(userId: string, cursor?: string, limit = 25) { return prismaListLedger(this.prisma, userId, cursor, limit); }
  async listGiftHistory(userId: string, direction: 'ALL' | 'SENT' | 'RECEIVED', cursor?: string, limit = 25) { return prismaListGiftHistory(this.prisma, userId, direction, cursor, limit); }

  async proposeBond(userId: string, input: { targetProfileId: string; bondType: 'PARTNER' | 'BESTIE'; roomId?: string }) {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    if (actor.id === input.targetProfileId) throw new VoiceError(400, 'CANNOT_BOND_SELF', 'Choose another member.');
    if (input.bondType === 'PARTNER') {
      const existing = await this.prisma.voicePartnerBond.findFirst({ where: { status: 'ACTIVE', bondType: 'PARTNER', OR: [{ requesterId: actor.id }, { recipientId: actor.id }, { requesterId: input.targetProfileId }, { recipientId: input.targetProfileId }] } });
      if (existing) throw new VoiceError(409, 'ALREADY_HAS_PARTNER', 'One of you already has an active Partner bond.');
    }
    const row = await this.prisma.voicePartnerBond.create({ data: { requesterId: actor.id, recipientId: input.targetProfileId, bondType: input.bondType, status: 'PENDING', ...(input.roomId ? { roomId: input.roomId } : {}) } });
    const map = await loadProfilesMap(this.prisma, [actor.id, input.targetProfileId]);
    return mapBondDto(row, actor.id, map)!;
  }

  async respondBond(userId: string, bondId: string, action: 'ACCEPT' | 'DECLINE' | 'UNBIND') {
    const actor = await requireActivePrismaProfile(this.prisma, userId);
    const bond = await this.prisma.voicePartnerBond.findUnique({ where: { id: bondId } });
    if (!bond || (bond.requesterId !== actor.id && bond.recipientId !== actor.id)) throw new VoiceError(404, 'BOND_NOT_FOUND', 'Bond not found.');
    const updated = await this.prisma.voicePartnerBond.update({
      where: { id: bondId },
      data: action === 'ACCEPT' ? { status: 'ACTIVE', acceptedAt: new Date(this.now()) } : { status: action === 'DECLINE' ? 'DECLINED' : 'ENDED', endedAt: new Date(this.now()) },
    });
    if (action === 'ACCEPT') {
      await bumpPrismaMissionProgress(this.prisma, bond.requesterId, 'PARTNER_BONDS', 1, this.now());
      await bumpPrismaMissionProgress(this.prisma, bond.recipientId, 'PARTNER_BONDS', 1, this.now());
    }
    const map = await loadProfilesMap(this.prisma, [bond.requesterId, bond.recipientId]);
    return { bond: mapBondDto(updated, actor.id, map)! };
  }

  async sweepExpiredSeatsAndIdleRooms() {
    const graceCutoff = new Date(this.now() - this.economyConfig.seatDisconnectGraceSeconds * 1000);
    const idleCutoff = new Date(this.now() - this.economyConfig.roomIdleCleanupMinutes * 60_000);
    const seats = await this.prisma.voiceRoomSeat.updateMany({ where: { disconnectedAt: { lt: graceCutoff } }, data: { occupantProfileId: null, micOn: false, mutedByHost: false, disconnectedAt: null } });
    const rooms = await this.prisma.voiceRoom.updateMany({ where: { status: 'ACTIVE', lastActivityAt: { lt: idleCutoff } }, data: { status: 'ENDED', endedAt: new Date(this.now()) } });
    return { releasedSeats: seats.count, endedRooms: rooms.count };
  }
}
