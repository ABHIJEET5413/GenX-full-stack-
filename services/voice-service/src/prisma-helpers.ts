import {
  computeBondTier,
  computeVoiceLevel,
  computeVoiceLevelProgress,
  findVoiceGift,
  normalizeAvatarConfig,
  type VoiceGender,
  type VoiceRoomBackgroundId,
  type VoiceRoomPrivacy,
  type VoiceRoomType,
} from '@genx/shared-types';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import { normalizeGameState } from './game-engine.js';
import {
  VoiceError,
  type VoiceBondSummaryDto,
  type VoicePublicProfileDto,
  type VoiceRoomDetailDto,
  type VoiceRoomSummaryDto,
} from './repository.js';

export type VoicePrismaProfileRow = Prisma.VoiceProfileGetPayload<Record<string, never>>;
export type VoicePrismaBondRow = Prisma.VoicePartnerBondGetPayload<Record<string, never>>;
export type VoicePrismaRoomWithRelations = Prisma.VoiceRoomGetPayload<{
  include: { seats: true; members: true };
}>;

export function mapGender(g: string): VoiceGender {
  if (g === 'MALE' || g === 'FEMALE' || g === 'NON_BINARY' || g === 'PREFER_NOT_TO_SAY') return g;
  return 'PREFER_NOT_TO_SAY';
}

export function mapBondDto(
  bond: VoicePrismaBondRow,
  viewerId: string,
  profilesById: Map<string, VoicePrismaProfileRow>,
): VoiceBondSummaryDto | null {
  const partnerId = bond.requesterId === viewerId ? bond.recipientId : bond.requesterId;
  const p = profilesById.get(partnerId);
  if (!p) return null;
  const lvl = computeVoiceLevel(p.popularity);
  const bt = computeBondTier(bond.affinityXp);
  return {
    bondId: bond.id,
    bondType: bond.bondType === 'BESTIE' ? 'BESTIE' : 'PARTNER',
    status: bond.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING',
    direction: bond.status === 'ACTIVE' ? 'MUTUAL' : bond.requesterId === viewerId ? 'OUTGOING' : 'INCOMING',
    affinityXp: bond.affinityXp,
    bondTier: bt.tier,
    bondTierName: bt.name,
    bondTierEmoji: bt.emoji,
    partner: {
      profileId: p.id,
      voiceHandle: p.voiceHandle,
      displayName: p.displayName,
      avatarUrl: p.avatarUrl,
      level: lvl.level,
      levelEmoji: lvl.emoji,
      gender: mapGender(p.gender),
    },
    createdAt: bond.createdAt.toISOString(),
    acceptedAt: bond.acceptedAt ? bond.acceptedAt.toISOString() : null,
  };
}

export function mapPublicProfile(
  prof: VoicePrismaProfileRow,
  opts?: {
    partner?: VoiceBondSummaryDto | null;
    isFollowedByMe?: boolean;
    isBlockedByMe?: boolean;
    recentGiftsReceived?: Array<{ giftId: string; giftName: string; emoji: string; count: number }>;
  },
): VoicePublicProfileDto {
  const prog = computeVoiceLevelProgress(prof.popularity);
  const gender = mapGender(prof.gender);
  return {
    profileId: prof.id,
    voiceHandle: prof.voiceHandle,
    displayName: prof.displayName,
    avatarUrl: prof.avatarUrl,
    avatarConfig: normalizeAvatarConfig(prof.avatarConfig, gender),
    bio: prof.bio,
    gender,
    level: prog.current.level,
    levelName: prog.current.name,
    levelEmoji: prog.current.emoji,
    levelAccent: prog.current.accent,
    popularity: prof.popularity,
    nextLevelPopularity: prog.next?.minPopularity ?? null,
    progressPct: prog.progressPct,
    partner: opts?.partner ?? null,
    ...(opts?.isFollowedByMe !== undefined ? { isFollowedByMe: opts.isFollowedByMe } : {}),
    ...(opts?.isBlockedByMe !== undefined ? { isBlockedByMe: opts.isBlockedByMe } : {}),
    ...(opts?.recentGiftsReceived ? { recentGiftsReceived: opts.recentGiftsReceived } : {}),
    createdAt: prof.createdAt.toISOString(),
  };
}

export async function loadProfilesMap(
  prisma: PrismaClient,
  ids: Iterable<string>,
): Promise<Map<string, VoicePrismaProfileRow>> {
  const unique = [...new Set(ids)].filter(Boolean);
  if (unique.length === 0) return new Map();
  const rows = await prisma.voiceProfile.findMany({ where: { id: { in: unique } } });
  return new Map(rows.map((r) => [r.id, r]));
}

export async function requireActivePrismaProfile(
  prisma: PrismaClient,
  userId: string,
): Promise<VoicePrismaProfileRow> {
  const prof = await prisma.voiceProfile.findUnique({ where: { userId } });
  if (!prof) throw new VoiceError(403, 'VOICE_PROFILE_REQUIRED', 'Create your Voice Profile first.');
  if (prof.suspendedAt) {
    throw new VoiceError(403, 'VOICE_PROFILE_SUSPENDED', prof.suspendedReason || 'Your Voice Rooms profile has been suspended.');
  }
  return prof;
}

export async function hydrateRoomSummary(
  prisma: PrismaClient,
  room: VoicePrismaRoomWithRelations,
  profilesById: Map<string, VoicePrismaProfileRow>,
): Promise<VoiceRoomSummaryDto> {
  const owner = profilesById.get(room.ownerProfileId) ?? (await prisma.voiceProfile.findUniqueOrThrow({ where: { id: room.ownerProfileId } }));
  const seatedBadges: VoiceRoomSummaryDto['seatedBadges'] = [];
  let seatedCount = 0;
  for (const s of room.seats) {
    if (s.occupantProfileId) {
      seatedCount += 1;
      const p = profilesById.get(s.occupantProfileId);
      if (p) {
        const lvl = computeVoiceLevel(p.popularity);
        seatedBadges.push({ profileId: p.id, displayName: p.displayName, avatarUrl: p.avatarUrl, level: lvl.level, levelEmoji: lvl.emoji });
      }
    }
  }
  const activeCount = room.members.filter((m) => m.active).length;
  return {
    id: room.id,
    title: room.title,
    topic: room.topic,
    roomType: (room.roomType === 'CIRCLE' ? 'CIRCLE' : 'OPEN_SEATS') as VoiceRoomType,
    seatCount: room.seatCount,
    partnerSeatEnabled: room.partnerSeatEnabled,
    background: room.background as VoiceRoomBackgroundId,
    privacy: (room.privacy === 'PASSCODE' ? 'PASSCODE' : 'PUBLIC') as VoiceRoomPrivacy,
    requiresPasscode: room.privacy === 'PASSCODE',
    language: room.language,
    tags: Array.isArray(room.tags) ? room.tags.map(String) : [],
    popularityScore: room.popularityScore,
    seatedCount,
    totalSeats: room.seats.length,
    listenerCount: activeCount,
    owner: mapPublicProfile(owner),
    seatedBadges: seatedBadges.slice(0, 6),
    createdAt: room.createdAt.toISOString(),
  };
}

export async function hydrateRoomDetail(
  prisma: PrismaClient,
  room: VoicePrismaRoomWithRelations,
  viewerProfileId: string,
): Promise<VoiceRoomDetailDto> {
  const neededIds = [
    room.ownerProfileId,
    ...room.seats.map((s) => s.occupantProfileId ?? ''),
    ...room.members.filter((m) => m.active).map((m) => m.voiceProfileId),
  ];
  const profilesById = await loadProfilesMap(prisma, neededIds);
  const summary = await hydrateRoomSummary(prisma, room, profilesById);

  const seatByProfile = new Map<string, number>();
  for (const st of room.seats) {
    if (st.occupantProfileId) seatByProfile.set(st.occupantProfileId, st.seatIndex);
  }

  const activeMemberIds = room.members.filter((m) => m.active).map((m) => m.voiceProfileId);
  const activeBonds = activeMemberIds.length >= 2
    ? await prisma.voicePartnerBond.findMany({
        where: { status: 'ACTIVE', requesterId: { in: activeMemberIds }, recipientId: { in: activeMemberIds } },
      })
    : [];

  const seats = [...room.seats]
    .sort((a, b) => a.seatIndex - b.seatIndex)
    .map((st) => {
      const occ = st.occupantProfileId ? profilesById.get(st.occupantProfileId) ?? null : null;
      return {
        seatIndex: st.seatIndex,
        genderRule: (st.genderRule === 'MALE' || st.genderRule === 'FEMALE' ? st.genderRule : 'ANY') as 'ANY' | 'MALE' | 'FEMALE',
        isHostSeat: st.isHostSeat,
        isPartnerSeat: st.isPartnerSeat,
        locked: st.locked,
        mutedByHost: st.mutedByHost,
        micOn: st.micOn,
        disconnectedGrace: st.disconnectedAt !== null,
        occupant: occ ? mapPublicProfile(occ) : null,
      };
    });

  const members = room.members
    .filter((m) => m.active)
    .map((m) => {
      const p = profilesById.get(m.voiceProfileId);
      if (!p) return null;
      return {
        profile: mapPublicProfile(p),
        role: (m.role === 'OWNER' || m.role === 'MODERATOR' ? m.role : 'LISTENER') as 'OWNER' | 'MODERATOR' | 'LISTENER',
        seatIndex: seatByProfile.get(m.voiceProfileId) ?? null,
        seatRequestedIdx: m.seatRequestedIdx,
        invitedSeatIdx: m.invitedSeatIdx,
        joinedAt: m.joinedAt.toISOString(),
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);

  const me = room.members.find((m) => m.voiceProfileId === viewerProfileId);
  return {
    ...summary,
    seatApprovalRequired: room.seatApprovalRequired,
    slowModeSec: room.slowModeSec,
    status: room.status === 'ENDED' ? 'ENDED' : 'ACTIVE',
    seats,
    members,
    seatRequests: members.filter((m) => m.seatRequestedIdx !== null && m.seatIndex === null).map((m) => ({ profile: m.profile, seatIndex: m.seatRequestedIdx! })),
    myRole: (me?.role === 'OWNER' || me?.role === 'MODERATOR' ? me.role : 'LISTENER') as 'OWNER' | 'MODERATOR' | 'LISTENER',
    mySeatIndex: seatByProfile.get(viewerProfileId) ?? null,
    myInvitedSeatIdx: me?.invitedSeatIdx ?? null,
    activeBondPairs: activeBonds.map((b) => {
      const bt = computeBondTier(b.affinityXp);
      return {
        profileAId: b.requesterId,
        profileBId: b.recipientId,
        bondType: b.bondType === 'BESTIE' ? 'BESTIE' : 'PARTNER',
        bondTier: bt.tier,
        bondTierEmoji: bt.emoji,
      };
    }),
    gameState: normalizeGameState(room.gameState),
  };
}

export async function summarizeRecentGifts(prisma: PrismaClient, profileId: string) {
  const rows = await prisma.voiceGiftTransaction.groupBy({
    by: ['giftId'],
    where: { recipientProfileId: profileId },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: 6,
  });
  return rows.map((r) => {
    const spec = findVoiceGift(r.giftId);
    return { giftId: r.giftId, giftName: spec?.name ?? r.giftId, emoji: spec?.emoji ?? '🎁', count: r._sum.quantity ?? 0 };
  });
}
