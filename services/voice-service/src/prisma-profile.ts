import {
  normalizeAvatarConfig,
  VOICE_MISSIONS_CATALOG,
  type VoiceAvatarConfig,
  type VoiceEconomyConfig,
  type VoiceGender,
} from '@genx/shared-types';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import {
  VoiceError,
  type VoiceAccessGateResult,
  type VoiceBondSummaryDto,
  type VoicePublicProfileDto,
  type VoiceSelfProfileDto,
} from './repository.js';
import {
  loadProfilesMap,
  mapBondDto,
  mapPublicProfile,
  requireActivePrismaProfile,
  summarizeRecentGifts,
  type VoicePrismaProfileRow,
} from './prisma-helpers.js';
import { stripHtml, utcDayKey, utcWeekKey } from './sanitize.js';

export function periodKeyFor(period: 'DAILY' | 'WEEKLY' | 'ONE_TIME', nowMs: number): string {
  if (period === 'DAILY') return utcDayKey(nowMs);
  if (period === 'WEEKLY') return utcWeekKey(nowMs);
  return 'ONCE';
}

export async function appendPrismaLedger(
  tx: Prisma.TransactionClient,
  profileId: string,
  deltaCoins: number,
  reason: string,
  idempotencyKey: string,
  refId: string | null = null,
): Promise<{ balanceAfter: number; created: boolean }> {
  const existing = await tx.voiceCoinLedger.findUnique({
    where: { voiceProfileId_idempotencyKey: { voiceProfileId: profileId, idempotencyKey } },
  });
  if (existing) return { balanceAfter: existing.balanceAfter, created: false };

  if (deltaCoins < 0) {
    const cost = Math.abs(deltaCoins);
    const updated = await tx.voiceProfile.updateMany({
      where: { id: profileId, coinBalance: { gte: cost } },
      data: { coinBalance: { decrement: cost } },
    });
    if (updated.count === 0) {
      throw new VoiceError(402, 'INSUFFICIENT_COINS', 'Not enough coins. Earn free coins via daily claims, rooms, or missions.');
    }
  } else if (deltaCoins > 0) {
    await tx.voiceProfile.update({ where: { id: profileId }, data: { coinBalance: { increment: deltaCoins } } });
  }

  const fresh = await tx.voiceProfile.findUniqueOrThrow({ where: { id: profileId } });
  await tx.voiceCoinLedger.create({
    data: { voiceProfileId: profileId, deltaCoins, balanceAfter: fresh.coinBalance, reason, refId, idempotencyKey },
  });
  return { balanceAfter: fresh.coinBalance, created: true };
}

export async function bumpPrismaMissionProgress(
  tx: Prisma.TransactionClient | PrismaClient,
  voiceProfileId: string,
  metric: string,
  delta: number,
  nowMs: number,
): Promise<void> {
  for (const periodKey of [utcDayKey(nowMs), utcWeekKey(nowMs), 'ONCE']) {
    await tx.voiceMissionProgress.upsert({
      where: { voiceProfileId_metric_periodKey: { voiceProfileId, metric, periodKey } },
      create: { voiceProfileId, metric, periodKey, value: delta },
      update: { value: { increment: delta } },
    });
  }
}

export async function hydrateSelfProfile(
  prisma: PrismaClient,
  config: VoiceEconomyConfig,
  prof: VoicePrismaProfileRow,
  nowMs: number,
): Promise<VoiceSelfProfileDto> {
  const today = utcDayKey(nowMs);
  const canClaimDaily = prof.lastCheckinDate !== today;
  const nextDailyRewardCoins = config.dailyStreakCoins[prof.dailyStreak % 7] ?? 20;
  const cooldownMs = config.handleEditCooldownDays * 86_400_000;
  const handleEditCooldownUntil =
    prof.lastHandleChangedAt && nowMs - prof.lastHandleChangedAt.getTime() < cooldownMs
      ? new Date(prof.lastHandleChangedAt.getTime() + cooldownMs).toISOString()
      : null;

  const [blocks, follows, bonds, claims, progresses, recentGiftsReceived] = await Promise.all([
    prisma.voiceBlock.findMany({ where: { blockerId: prof.id } }),
    prisma.voiceFollow.findMany({ where: { followerId: prof.id } }),
    prisma.voicePartnerBond.findMany({
      where: { status: { in: ['ACTIVE', 'PENDING'] }, OR: [{ requesterId: prof.id }, { recipientId: prof.id }] },
    }),
    prisma.voiceRewardClaim.findMany({ where: { voiceProfileId: prof.id, rewardKey: { startsWith: 'mission:' } } }),
    prisma.voiceMissionProgress.findMany({ where: { voiceProfileId: prof.id } }),
    summarizeRecentGifts(prisma, prof.id),
  ]);

  const bondPartnerIds = bonds.flatMap((b) => [b.requesterId, b.recipientId]);
  const partnerMap = await loadProfilesMap(prisma, bondPartnerIds);
  const activeBonds: VoiceBondSummaryDto[] = [];
  const pendingBonds: VoiceBondSummaryDto[] = [];
  for (const b of bonds) {
    const dto = mapBondDto(b, prof.id, partnerMap);
    if (!dto) continue;
    if (b.status === 'ACTIVE') activeBonds.push(dto);
    else pendingBonds.push(dto);
  }

  const claimedSet = new Set(claims.map((c) => `${c.rewardKey}:${c.periodKey}`));
  const progMap = new Map(progresses.map((p) => [`${p.metric}:${p.periodKey}`, p.value]));
  let claimableMissionsCount = canClaimDaily ? 1 : 0;
  for (const m of VOICE_MISSIONS_CATALOG) {
    const pk = periodKeyFor(m.period, nowMs);
    const val = m.metric === 'LEVEL_REACHED' ? prof.level : (progMap.get(`${m.metric}:${pk}`) ?? 0);
    if (!claimedSet.has(`mission:${m.id}:${pk}`) && val >= m.target) claimableMissionsCount += 1;
  }

  const primaryPartner = activeBonds.find((b) => b.bondType === 'PARTNER') ?? null;
  return {
    ...mapPublicProfile(prof, { partner: primaryPartner, recentGiftsReceived }),
    ageYears: prof.ageYears,
    coinBalance: prof.coinBalance,
    dailyStreak: prof.dailyStreak,
    canClaimDaily,
    nextDailyRewardCoins,
    claimableMissionsCount,
    handleEditCooldownUntil,
    blockedProfileIds: blocks.map((b) => b.blockedId),
    followingProfileIds: follows.map((f) => f.targetId),
    bonds: activeBonds,
    pendingBonds,
  };
}

export async function prismaCheckAccess(
  prisma: PrismaClient,
  config: VoiceEconomyConfig,
  userId: string,
  accountAgeYears: number | null,
  nowMs: number,
): Promise<VoiceAccessGateResult> {
  if (accountAgeYears !== null && accountAgeYears < 18) {
    return { allowed: false, code: 'VOICE_ROOMS_UNDER_18', message: 'Voice Rooms is strictly 18+.' };
  }
  const denial = await prisma.voiceAgeDenial.findUnique({ where: { userId } });
  if (denial) {
    return { allowed: false, code: 'VOICE_ROOMS_UNDER_18_LOCKED', message: 'Voice Rooms is strictly 18+. Access is locked because an age under 18 was declared.' };
  }
  const existing = await prisma.voiceProfile.findUnique({ where: { userId } });
  if (existing?.suspendedAt) {
    return { allowed: false, code: 'VOICE_PROFILE_SUSPENDED', message: existing.suspendedReason || 'Your Voice Rooms profile is suspended.' };
  }
  return {
    allowed: true,
    hasProfile: Boolean(existing),
    profile: existing ? await hydrateSelfProfile(prisma, config, existing, nowMs) : null,
    lockedAccountAgeYears: accountAgeYears,
  };
}

export async function prismaCreateProfile(
  prisma: PrismaClient,
  config: VoiceEconomyConfig,
  userId: string,
  accountAgeYears: number | null,
  input: { voiceHandle: string; displayName: string; ageYears: number; gender: VoiceGender; avatarUrl?: string; avatarConfig?: VoiceAvatarConfig; bio?: string; idempotencyKey: string },
  nowMs: number,
): Promise<{ profile: VoiceSelfProfileDto; welcomeCoinsGranted: number }> {
  const gate = await prismaCheckAccess(prisma, config, userId, accountAgeYears, nowMs);
  if (!gate.allowed) throw new VoiceError(403, gate.code, gate.message);
  if (gate.profile) return { profile: gate.profile, welcomeCoinsGranted: 0 };

  if (input.ageYears < 18) {
    await prisma.voiceAgeDenial.upsert({
      where: { userId },
      create: { userId, declaredAge: input.ageYears },
      update: { declaredAge: input.ageYears },
    });
    throw new VoiceError(403, 'VOICE_ROOMS_UNDER_18', 'Voice Rooms is strictly 18+.');
  }
  if (accountAgeYears !== null && input.ageYears !== accountAgeYears) {
    throw new VoiceError(403, 'AGE_MISMATCH_WITH_ACCOUNT', `Age must match your verified GenX account age (${accountAgeYears}).`);
  }

  const cleanHandle = input.voiceHandle.trim().toLowerCase();
  const taken = await prisma.voiceProfile.findUnique({ where: { voiceHandle: cleanHandle } });
  if (taken) throw new VoiceError(409, 'VOICE_HANDLE_TAKEN', 'That Voice username is already taken.');

  const result = await prisma.$transaction(async (tx) => {
    const prof = await tx.voiceProfile.create({
      data: {
        userId,
        voiceHandle: cleanHandle,
        displayName: stripHtml(input.displayName, 30) || cleanHandle,
        avatarUrl: input.avatarUrl ?? null,
        avatarConfig: normalizeAvatarConfig(input.avatarConfig, input.gender) as unknown as Prisma.InputJsonValue,
        bio: stripHtml(input.bio ?? '', 120),
        ageYears: accountAgeYears ?? input.ageYears,
        gender: input.gender,
      },
    });
    const grant = await appendPrismaLedger(tx, prof.id, config.welcomeGrantCoins, 'WELCOME_BONUS', `welcome:${userId}`, userId);
    const updated = await tx.voiceProfile.findUniqueOrThrow({ where: { id: prof.id } });
    return { updated, granted: grant.created ? config.welcomeGrantCoins : 0 };
  });

  return {
    profile: await hydrateSelfProfile(prisma, config, result.updated, nowMs),
    welcomeCoinsGranted: result.granted,
  };
}

export async function prismaUpdateProfile(
  prisma: PrismaClient,
  config: VoiceEconomyConfig,
  userId: string,
  input: { voiceHandle?: string; displayName?: string; avatarUrl?: string | null; avatarConfig?: VoiceAvatarConfig; bio?: string },
  nowMs: number,
): Promise<VoiceSelfProfileDto> {
  const prof = await requireActivePrismaProfile(prisma, userId);
  const data: Prisma.VoiceProfileUpdateInput = { lastActiveAt: new Date(nowMs) };
  if (input.voiceHandle !== undefined) {
    const nextHandle = input.voiceHandle.trim().toLowerCase();
    if (nextHandle !== prof.voiceHandle) {
      const cooldownMs = config.handleEditCooldownDays * 86_400_000;
      if (prof.lastHandleChangedAt && nowMs - prof.lastHandleChangedAt.getTime() < cooldownMs) {
        const retrySec = Math.ceil((prof.lastHandleChangedAt.getTime() + cooldownMs - nowMs) / 1000);
        throw new VoiceError(429, 'VOICE_HANDLE_COOLDOWN', `Username can change once every ${config.handleEditCooldownDays} days.`, retrySec);
      }
      const exists = await prisma.voiceProfile.findUnique({ where: { voiceHandle: nextHandle } });
      if (exists) throw new VoiceError(409, 'VOICE_HANDLE_TAKEN', 'That Voice username is already taken.');
      data.voiceHandle = nextHandle;
      data.lastHandleChangedAt = new Date(nowMs);
    }
  }
  if (input.displayName !== undefined) data.displayName = stripHtml(input.displayName, 30) || prof.displayName;
  if (input.avatarUrl !== undefined) data.avatarUrl = input.avatarUrl;
  if (input.avatarConfig !== undefined) {
    const g = prof.gender === 'MALE' || prof.gender === 'FEMALE' || prof.gender === 'NON_BINARY' ? prof.gender : 'PREFER_NOT_TO_SAY';
    data.avatarConfig = normalizeAvatarConfig(input.avatarConfig, g) as unknown as Prisma.InputJsonValue;
  }
  if (input.bio !== undefined) data.bio = stripHtml(input.bio, 120);
  const updated = await prisma.voiceProfile.update({ where: { id: prof.id }, data });
  return hydrateSelfProfile(prisma, config, updated, nowMs);
}

export async function prismaGetPublicProfile(
  prisma: PrismaClient,
  viewerUserId: string,
  targetProfileId: string,
): Promise<VoicePublicProfileDto> {
  const viewer = await requireActivePrismaProfile(prisma, viewerUserId);
  const target = await prisma.voiceProfile.findUnique({ where: { id: targetProfileId } });
  if (!target || target.suspendedAt) throw new VoiceError(404, 'VOICE_PROFILE_NOT_FOUND', 'Voice profile not found.');

  const [block, follow, partnerBond, recentGiftsReceived] = await Promise.all([
    prisma.voiceBlock.findUnique({ where: { blockerId_blockedId: { blockerId: viewer.id, blockedId: target.id } } }),
    prisma.voiceFollow.findUnique({ where: { followerId_targetId: { followerId: viewer.id, targetId: target.id } } }),
    prisma.voicePartnerBond.findFirst({
      where: { status: 'ACTIVE', bondType: 'PARTNER', OR: [{ requesterId: target.id }, { recipientId: target.id }] },
    }),
    summarizeRecentGifts(prisma, target.id),
  ]);
  const pMap = partnerBond ? await loadProfilesMap(prisma, [partnerBond.requesterId, partnerBond.recipientId]) : new Map();
  return mapPublicProfile(target, {
    partner: partnerBond ? mapBondDto(partnerBond, target.id, pMap) : null,
    isBlockedByMe: Boolean(block),
    isFollowedByMe: Boolean(follow),
    recentGiftsReceived,
  });
}
