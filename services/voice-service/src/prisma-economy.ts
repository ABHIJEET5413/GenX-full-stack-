import { computeVoiceLevel, findVoiceGift, VOICE_MISSIONS_CATALOG, type VoiceEconomyConfig } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import {
  VoiceError,
  type VoiceGiftHistoryItemDto,
  type VoiceGiftReceiptDto,
  type VoiceLedgerEntryDto,
  type VoiceMissionStatusDto,
  type VoiceRoomDetailDto,
} from './repository.js';
import { hydrateRoomDetail, loadProfilesMap, mapPublicProfile, requireActivePrismaProfile } from './prisma-helpers.js';
import { appendPrismaLedger, bumpPrismaMissionProgress, periodKeyFor } from './prisma-profile.js';
import { createPrismaSystemChat } from './prisma-rooms.js';
import { utcDayKey } from './sanitize.js';

export async function prismaSendGift(
  prisma: PrismaClient,
  userId: string,
  roomId: string,
  input: { giftId: string; quantity: number; targetMode: 'SINGLE' | 'ALL_SEATED'; recipientProfileId?: string; idempotencyKey: string },
  nowMs: number,
): Promise<{ receipt: VoiceGiftReceiptDto; room: VoiceRoomDetailDto }> {
  const sender = await requireActivePrismaProfile(prisma, userId);
  const room = await prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
  if (!room.members.some((m) => m.voiceProfileId === sender.id && m.active)) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room first.');

  const spec = findVoiceGift(input.giftId);
  if (!spec) throw new VoiceError(400, 'INVALID_GIFT', 'Gift not found.');
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 99) throw new VoiceError(400, 'INVALID_QUANTITY', 'Invalid quantity.');

  const recipientIds =
    input.targetMode === 'ALL_SEATED'
      ? [...new Set(room.seats.map((s) => s.occupantProfileId).filter((id): id is string => Boolean(id && id !== sender.id)))]
      : input.recipientProfileId && input.recipientProfileId !== sender.id
        ? [input.recipientProfileId]
        : [];
  if (recipientIds.length === 0) throw new VoiceError(400, 'RECIPIENT_REQUIRED', 'Choose a valid seated recipient.');

  const perRecipientCost = spec.cost * input.quantity;
  const totalCoins = perRecipientCost * recipientIds.length;
  const perRecipientPop = spec.popularity * input.quantity;

  const { senderAfter, recipients, chatMessage, comboCount } = await prisma.$transaction(async (tx) => {
    const ledgerRes = await appendPrismaLedger(tx, sender.id, -totalCoins, 'GIFT_SENT', `gift:${input.idempotencyKey}`, roomId);
    const tenSecAgo = new Date(nowMs - 10_000);
    const recentSame = await tx.voiceGiftTransaction.findFirst({
      where: { roomId, senderProfileId: sender.id, giftId: spec.id, createdAt: { gte: tenSecAgo } },
      orderBy: { createdAt: 'desc' },
    });
    const nextCombo = recentSame ? recentSame.comboCount + input.quantity : input.quantity;

    const recList: VoiceGiftReceiptDto['recipients'] = [];
    for (const rid of recipientIds) {
      const rec = await tx.voiceProfile.findUniqueOrThrow({ where: { id: rid } });
      const prevLvl = computeVoiceLevel(rec.popularity);
      const nextPop = rec.popularity + perRecipientPop;
      const nextLvl = computeVoiceLevel(nextPop);
      if (ledgerRes.created) {
        await tx.voiceProfile.update({ where: { id: rid }, data: { popularity: nextPop, level: nextLvl.level } });
        await tx.voiceRoom.update({ where: { id: roomId }, data: { popularityScore: { increment: perRecipientPop }, lastActivityAt: new Date(nowMs) } });
        await tx.voiceGiftTransaction.create({
          data: {
            roomId, senderProfileId: sender.id, recipientProfileId: rid, giftId: spec.id,
            quantity: input.quantity, totalCoins: perRecipientCost, popularityGained: perRecipientPop,
            comboCount: nextCombo, targetMode: input.targetMode, idempotencyKey: input.idempotencyKey,
          },
        });
        await bumpPrismaMissionProgress(tx, rid, 'POPULARITY_EARNED', perRecipientPop, nowMs);
        await tx.voicePartnerBond.updateMany({
          where: { status: 'ACTIVE', OR: [{ requesterId: sender.id, recipientId: rid }, { requesterId: rid, recipientId: sender.id }] },
          data: { affinityXp: { increment: (10 + (spec.bondXpBonus ?? 0)) * input.quantity } },
        });
      }
      recList.push({
        profileId: rid, displayName: rec.displayName, popularityGained: perRecipientPop, newPopularity: nextPop,
        previousLevel: prevLvl.level, newLevel: nextLvl.level, leveledUp: nextLvl.level > prevLvl.level,
        levelName: nextLvl.name, levelEmoji: nextLvl.emoji,
      });
    }
    if (ledgerRes.created) await bumpPrismaMissionProgress(tx, sender.id, 'GIFTS_SENT', input.quantity, nowMs);
    const label = input.targetMode === 'ALL_SEATED' ? `everyone on seats (${recList.length})` : recList[0]!.displayName;
    const chat = await createPrismaSystemChat(tx, roomId, `${spec.emoji} ${sender.displayName} sent ${input.quantity}× ${spec.name} to ${label}`, 'GIFT', { giftId: spec.id, comboCount: nextCombo });
    return { senderAfter: ledgerRes.balanceAfter, recipients: recList, chatMessage: chat, comboCount: nextCombo };
  });

  const freshRoom = await prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
  const receipt: VoiceGiftReceiptDto = {
    id: chatMessage.id, roomId, giftId: spec.id, giftName: spec.name, giftEmoji: spec.emoji, animKind: spec.animKind, accent: spec.accent,
    quantity: input.quantity, comboCount, targetMode: input.targetMode, totalCoinsCharged: totalCoins, senderBalanceAfter: senderAfter,
    sender: mapPublicProfile(sender), recipients, chatMessage, createdAt: new Date(nowMs).toISOString(),
  };
  return { receipt, room: await hydrateRoomDetail(prisma, freshRoom, sender.id) };
}

export async function prismaGetMissions(prisma: PrismaClient, config: VoiceEconomyConfig, userId: string, nowMs: number) {
  const prof = await requireActivePrismaProfile(prisma, userId);
  const day = utcDayKey(nowMs);
  const [claims, progresses] = await Promise.all([
    prisma.voiceRewardClaim.findMany({ where: { voiceProfileId: prof.id } }),
    prisma.voiceMissionProgress.findMany({ where: { voiceProfileId: prof.id } }),
  ]);
  const claimedSet = new Set(claims.map((c) => `${c.rewardKey}:${c.periodKey}`));
  const roomTimeCoinsToday = claims.filter((c) => c.rewardKey.startsWith('room_time:') && c.periodKey === day).reduce((a, b) => a + b.coinsAwarded, 0);
  const progMap = new Map(progresses.map((p) => [`${p.metric}:${p.periodKey}`, p.value]));

  const missions: VoiceMissionStatusDto[] = VOICE_MISSIONS_CATALOG.map((m) => {
    const pk = periodKeyFor(m.period, nowMs);
    const claimed = claimedSet.has(`mission:${m.id}:${pk}`);
    const progress = Math.min(m.target, m.metric === 'LEVEL_REACHED' ? prof.level : (progMap.get(`${m.metric}:${pk}`) ?? 0));
    return { id: m.id, period: m.period, title: m.title, description: m.description, icon: m.icon, target: m.target, progress, rewardCoins: m.rewardCoins, claimed, claimable: !claimed && progress >= m.target };
  });

  return {
    coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, canClaimDaily: prof.lastCheckinDate !== day,
    nextDailyRewardCoins: config.dailyStreakCoins[prof.dailyStreak % 7] ?? 20,
    roomTimeCoinsToday, roomTimeDailyCap: config.roomTimeDailyCapCoins, missions,
  };
}

export async function prismaClaimReward(
  prisma: PrismaClient,
  config: VoiceEconomyConfig,
  userId: string,
  input: { kind: 'DAILY_CHECKIN' | 'MISSION' | 'PARTICIPATION'; missionId?: string },
  nowMs: number,
) {
  const prof = await requireActivePrismaProfile(prisma, userId);
  const today = utcDayKey(nowMs);
  if (input.kind === 'DAILY_CHECKIN') {
    if (prof.lastCheckinDate === today) {
      return { coinsAwarded: 0, coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, label: 'Already claimed today', alreadyClaimed: true };
    }
    const yesterday = utcDayKey(nowMs - 86_400_000);
    const twoDaysAgo = utcDayKey(nowMs - 2 * 86_400_000);
    const nextStreak = prof.lastCheckinDate === yesterday ? prof.dailyStreak + 1 : prof.lastCheckinDate === twoDaysAgo ? Math.max(1, prof.dailyStreak - 1) : 1;
    const coins = config.dailyStreakCoins[(nextStreak - 1) % 7] ?? 20;
    const balanceAfter = await prisma.$transaction(async (tx) => {
      await tx.voiceRewardClaim.create({ data: { voiceProfileId: prof.id, rewardKey: 'daily_checkin', periodKey: today, coinsAwarded: coins } });
      await tx.voiceProfile.update({ where: { id: prof.id }, data: { dailyStreak: nextStreak, lastCheckinDate: today } });
      const res = await appendPrismaLedger(tx, prof.id, coins, 'DAILY_CHECKIN', `daily_checkin:${today}`, null);
      return res.balanceAfter;
    });
    return { coinsAwarded: coins, coinBalance: balanceAfter, dailyStreak: nextStreak, label: `Day ${nextStreak} check-in bonus`, alreadyClaimed: false };
  }

  const spec = VOICE_MISSIONS_CATALOG.find((m) => m.id === input.missionId);
  if (!spec) throw new VoiceError(404, 'MISSION_NOT_FOUND', 'Mission not found.');
  const pk = periodKeyFor(spec.period, nowMs);
  const already = await prisma.voiceRewardClaim.findUnique({ where: { voiceProfileId_rewardKey_periodKey: { voiceProfileId: prof.id, rewardKey: `mission:${spec.id}`, periodKey: pk } } });
  if (already) return { coinsAwarded: 0, coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, label: `${spec.title} already claimed`, alreadyClaimed: true };
  const progRow = await prisma.voiceMissionProgress.findUnique({ where: { voiceProfileId_metric_periodKey: { voiceProfileId: prof.id, metric: spec.metric, periodKey: pk } } });
  const val = spec.metric === 'LEVEL_REACHED' ? prof.level : (progRow?.value ?? 0);
  if (val < spec.target) throw new VoiceError(400, 'MISSION_INCOMPLETE', `Progress ${val}/${spec.target}.`);

  const balanceAfter = await prisma.$transaction(async (tx) => {
    await tx.voiceRewardClaim.create({ data: { voiceProfileId: prof.id, rewardKey: `mission:${spec.id}`, periodKey: pk, coinsAwarded: spec.rewardCoins } });
    const res = await appendPrismaLedger(tx, prof.id, spec.rewardCoins, `MISSION_${spec.period}`, `mission:${spec.id}:${pk}`, spec.id);
    return res.balanceAfter;
  });
  return { coinsAwarded: spec.rewardCoins, coinBalance: balanceAfter, dailyStreak: prof.dailyStreak, label: spec.title, alreadyClaimed: false };
}

export async function prismaListLedger(prisma: PrismaClient, userId: string, cursor?: string, limit = 25): Promise<{ items: VoiceLedgerEntryDto[]; nextCursor?: string }> {
  const prof = await requireActivePrismaProfile(prisma, userId);
  let rows = await prisma.voiceCoinLedger.findMany({
    where: { voiceProfileId: prof.id },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor } } : {}),
  });
  if (cursor && rows[0]?.id === cursor) rows = rows.slice(1);
  const hasMore = rows.length > limit;
  const sliced = hasMore ? rows.slice(0, limit) : rows;
  return {
    items: sliced.map((r) => ({ id: r.id, deltaCoins: r.deltaCoins, balanceAfter: r.balanceAfter, reason: r.reason, refId: r.refId, createdAt: r.createdAt.toISOString() })),
    ...(hasMore && sliced.length > 0 ? { nextCursor: sliced[sliced.length - 1]!.id } : {}),
  };
}

export async function prismaListGiftHistory(
  prisma: PrismaClient,
  userId: string,
  direction: 'ALL' | 'SENT' | 'RECEIVED',
  cursor?: string,
  limit = 25,
): Promise<{ items: VoiceGiftHistoryItemDto[]; nextCursor?: string }> {
  const prof = await requireActivePrismaProfile(prisma, userId);
  let rows = await prisma.voiceGiftTransaction.findMany({
    where: direction === 'SENT' ? { senderProfileId: prof.id } : direction === 'RECEIVED' ? { recipientProfileId: prof.id } : { OR: [{ senderProfileId: prof.id }, { recipientProfileId: prof.id }] },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor } } : {}),
  });
  if (cursor && rows[0]?.id === cursor) rows = rows.slice(1);
  const hasMore = rows.length > limit;
  const sliced = hasMore ? rows.slice(0, limit) : rows;
  const otherIds = sliced.map((r) => (r.senderProfileId === prof.id ? r.recipientProfileId : r.senderProfileId));
  const [pMap, rooms] = await Promise.all([
    loadProfilesMap(prisma, otherIds),
    prisma.voiceRoom.findMany({ where: { id: { in: [...new Set(sliced.map((r) => r.roomId))] } } }),
  ]);
  const rMap = new Map(rooms.map((r) => [r.id, r.title]));

  return {
    items: sliced.map((tx) => {
      const dir: 'SENT' | 'RECEIVED' = tx.senderProfileId === prof.id ? 'SENT' : 'RECEIVED';
      const other = pMap.get(dir === 'SENT' ? tx.recipientProfileId : tx.senderProfileId);
      const lvl = computeVoiceLevel(other?.popularity ?? 0);
      const spec = findVoiceGift(tx.giftId);
      return {
        id: tx.id, roomId: tx.roomId, roomTitle: rMap.get(tx.roomId) ?? 'Voice Room', giftId: tx.giftId,
        giftName: spec?.name ?? tx.giftId, giftEmoji: spec?.emoji ?? '🎁', quantity: tx.quantity, totalCoins: tx.totalCoins,
        popularityGained: tx.popularityGained, comboCount: tx.comboCount, direction: dir,
        counterparty: { profileId: other?.id ?? '', voiceHandle: other?.voiceHandle ?? 'voice', displayName: other?.displayName ?? 'Member', avatarUrl: other?.avatarUrl ?? null, level: lvl.level, levelEmoji: lvl.emoji },
        createdAt: tx.createdAt.toISOString(),
      };
    }),
    ...(hasMore && sliced.length > 0 ? { nextCursor: sliced[sliced.length - 1]!.id } : {}),
  };
}
