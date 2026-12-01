import {
  computeBondTier,
  computeVoiceLevel,
  VOICE_COMMUNITY_RULES,
  VOICE_MAX_ROOM_USERS,
  VOICE_ROOM_BACKGROUNDS,
  type VoiceRoomBackgroundId,
  type VoiceRoomPrivacy,
  type VoiceRoomType,
} from '@genx/shared-types';
import type { Prisma, PrismaClient } from './generated/prisma/index.js';
import {
  VoiceError,
  type VoiceChatMessageDto,
  type VoiceRankingItemDto,
  type VoiceRoomDetailDto,
  type VoiceRoomSummaryDto,
} from './repository.js';
import {
  hydrateRoomDetail,
  hydrateRoomSummary,
  loadProfilesMap,
  requireActivePrismaProfile,
} from './prisma-helpers.js';
import { bumpPrismaMissionProgress } from './prisma-profile.js';
import { hashRoomPasscode, stripHtml } from './sanitize.js';

export async function createPrismaSystemChat(
  tx: Prisma.TransactionClient | PrismaClient,
  roomId: string,
  body: string,
  kind: VoiceChatMessageDto['kind'] = 'SYSTEM',
  meta?: Record<string, unknown>,
): Promise<VoiceChatMessageDto> {
  const row = await tx.voiceRoomChat.create({
    data: {
      roomId,
      senderHandle: 'system',
      senderName: 'Voice Realm',
      senderLevel: 1,
      kind,
      body,
      ...(meta ? { meta: meta as Prisma.InputJsonValue } : {}),
    },
  });
  return {
    id: row.id,
    roomId: row.roomId,
    senderProfileId: null,
    senderHandle: row.senderHandle,
    senderName: row.senderName,
    senderLevel: 1,
    senderLevelEmoji: '✨',
    kind,
    body: row.body,
    meta: (row.meta as Record<string, unknown> | null) ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function prismaCreateRoom(
  prisma: PrismaClient,
  userId: string,
  input: {
    title: string;
    topic?: string;
    roomType: VoiceRoomType;
    seatCount: number;
    partnerSeatEnabled: boolean;
    seatApprovalRequired: boolean;
    background: VoiceRoomBackgroundId;
    privacy: VoiceRoomPrivacy;
    passcode?: string;
    language: string;
    tags: string[];
  },
  nowMs: number,
): Promise<VoiceRoomDetailDto> {
  const owner = await requireActivePrismaProfile(prisma, userId);
  if (input.privacy === 'PASSCODE' && !input.passcode) {
    throw new VoiceError(400, 'PASSCODE_REQUIRED', 'Choose a 4-digit passcode.');
  }
  const seatCount = input.roomType === 'CIRCLE' ? 10 : input.seatCount;
  const seatCreates: Prisma.VoiceRoomSeatCreateWithoutRoomInput[] = [
    { seatIndex: 0, genderRule: 'ANY', isHostSeat: true, isPartnerSeat: false },
  ];
  if (input.partnerSeatEnabled) {
    seatCreates.push({ seatIndex: 100, genderRule: 'ANY', isHostSeat: false, isPartnerSeat: true });
  }
  for (let i = 1; i <= seatCount; i += 1) {
    seatCreates.push({
      seatIndex: i,
      genderRule: input.roomType === 'CIRCLE' ? (i <= 5 ? 'MALE' : 'FEMALE') : 'ANY',
      isHostSeat: false,
      isPartnerSeat: false,
    });
  }

  const room = await prisma.$transaction(async (tx) => {
    await tx.voiceRoom.updateMany({ where: { ownerProfileId: owner.id, status: 'ACTIVE' }, data: { status: 'ENDED', endedAt: new Date(nowMs) } });
    const created = await tx.voiceRoom.create({
      data: {
        ownerProfileId: owner.id,
        title: stripHtml(input.title, 60) || `${owner.displayName}'s Room`,
        topic: stripHtml(input.topic ?? '', 120),
        roomType: input.roomType,
        seatCount,
        partnerSeatEnabled: input.partnerSeatEnabled,
        seatApprovalRequired: input.seatApprovalRequired,
        background: input.background,
        privacy: input.privacy,
        passcodeHash: input.privacy === 'PASSCODE' && input.passcode ? hashRoomPasscode(input.passcode) : null,
        language: input.language.toLowerCase(),
        tags: input.tags.map((t) => stripHtml(t, 24)).filter(Boolean).slice(0, 4),
        seats: { create: seatCreates },
        members: { create: [{ voiceProfileId: owner.id, role: 'OWNER', active: true }] },
      },
      include: { seats: true, members: true },
    });
    await createPrismaSystemChat(tx, created.id, VOICE_COMMUNITY_RULES, 'SYSTEM', { rules: true });
    await tx.voiceProfile.update({ where: { id: owner.id }, data: { activeRoomId: created.id, lastActiveAt: new Date(nowMs) } });
    return created;
  });

  return hydrateRoomDetail(prisma, room, owner.id);
}

export async function prismaJoinRoom(
  prisma: PrismaClient,
  userId: string,
  roomId: string,
  passcode: string | undefined,
  nowMs: number,
): Promise<{ room: VoiceRoomDetailDto; joinNotice: VoiceChatMessageDto | null; duoAnnouncement: VoiceChatMessageDto | null }> {
  const prof = await requireActivePrismaProfile(prisma, userId);
  const room = await prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room has ended.');
  const banned = await prisma.voiceRoomBan.findUnique({ where: { roomId_voiceProfileId: { roomId, voiceProfileId: prof.id } } });
  if (banned) throw new VoiceError(403, 'VOICE_ROOM_BANNED', 'You have been removed from this room.');

  const existing = room.members.find((m) => m.voiceProfileId === prof.id);
  const activeCountNow = room.members.filter((m) => m.active).length;
  if (!existing?.active && activeCountNow >= VOICE_MAX_ROOM_USERS) {
    throw new VoiceError(409, 'VOICE_ROOM_FULL', `This hall is full (${VOICE_MAX_ROOM_USERS}/${VOICE_MAX_ROOM_USERS} players).`);
  }
  if (!existing && room.privacy === 'PASSCODE' && room.ownerProfileId !== prof.id) {
    if (!passcode || hashRoomPasscode(passcode) !== room.passcodeHash) {
      throw new VoiceError(403, 'VOICE_ROOM_PASSCODE_INVALID', 'Enter the 4-digit room passcode.');
    }
  }

  let joinNotice: VoiceChatMessageDto | null = null;
  let duoAnnouncement: VoiceChatMessageDto | null = null;
  await prisma.$transaction(async (tx) => {
    await tx.voiceRoomSeat.updateMany({ where: { roomId, occupantProfileId: prof.id, disconnectedAt: { not: null } }, data: { disconnectedAt: null } });
    await tx.voiceRoomMember.upsert({
      where: { roomId_voiceProfileId: { roomId, voiceProfileId: prof.id } },
      create: { roomId, voiceProfileId: prof.id, role: room.ownerProfileId === prof.id ? 'OWNER' : 'LISTENER', active: true },
      update: { active: true, lastHeartbeatAt: new Date(nowMs), leftAt: null },
    });
    const activeCount = await tx.voiceRoomMember.count({ where: { roomId, active: true } });
    await tx.voiceRoom.update({ where: { id: roomId }, data: { listenerCount: activeCount, lastActivityAt: new Date(nowMs) } });
    await tx.voiceProfile.update({ where: { id: prof.id }, data: { activeRoomId: roomId, lastActiveAt: new Date(nowMs) } });
    if (!existing?.active) {
      await bumpPrismaMissionProgress(tx, prof.id, 'ROOM_JOINS', 1, nowMs);
      const lvl = computeVoiceLevel(prof.popularity);
      joinNotice = await createPrismaSystemChat(tx, roomId, `${lvl.emoji} ${prof.displayName} entered the room.`);
    }
  });

  if (!existing?.active) {
    const bond = await prisma.voicePartnerBond.findFirst({
      where: { status: 'ACTIVE', bondType: 'PARTNER', OR: [{ requesterId: prof.id }, { recipientId: prof.id }] },
    });
    if (bond) {
      const pid = bond.requesterId === prof.id ? bond.recipientId : bond.requesterId;
      const partnerIn = room.members.some((m) => m.voiceProfileId === pid && m.active);
      if (partnerIn) {
        const partner = await prisma.voiceProfile.findUnique({ where: { id: pid } });
        if (partner) {
          const bt = computeBondTier(bond.affinityXp);
          duoAnnouncement = await createPrismaSystemChat(
            prisma,
            roomId,
            `${bt.emoji} Bonded Partners ${prof.displayName} & ${partner.displayName} reunited in the realm!`,
            'BOND',
          );
        }
      }
    }
  }

  const fresh = await prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
  return { room: await hydrateRoomDetail(prisma, fresh, prof.id), joinNotice, duoAnnouncement };
}

export async function prismaListLobby(
  prisma: PrismaClient,
  userId: string,
  query: { tab: 'POPULAR' | 'NEW' | 'CIRCLE' | 'FOLLOWING' | 'RECENT'; q?: string; language?: string; tag?: string; cursor?: string; limit: number },
): Promise<{ items: VoiceRoomSummaryDto[]; nextCursor?: string }> {
  const viewer = await requireActivePrismaProfile(prisma, userId);
  const [blocks, follows] = await Promise.all([
    prisma.voiceBlock.findMany({ where: { blockerId: viewer.id } }),
    query.tab === 'FOLLOWING' ? prisma.voiceFollow.findMany({ where: { followerId: viewer.id } }) : Promise.resolve([]),
  ]);
  const blockedIds = blocks.map((b) => b.blockedId);

  const where: Prisma.VoiceRoomWhereInput = {
    status: 'ACTIVE',
    ...(blockedIds.length > 0 ? { ownerProfileId: { notIn: blockedIds } } : {}),
    ...(query.tab === 'CIRCLE' ? { roomType: 'CIRCLE' } : {}),
    ...(query.tab === 'FOLLOWING' ? { ownerProfileId: { in: follows.map((f) => f.targetId) } } : {}),
    ...(query.tab === 'RECENT' ? { members: { some: { voiceProfileId: viewer.id } } } : {}),
    ...(query.language && query.language !== 'ALL' ? { language: query.language.toLowerCase() } : {}),
    ...(query.q?.trim() ? { OR: [{ title: { contains: query.q.trim(), mode: 'insensitive' } }, { topic: { contains: query.q.trim(), mode: 'insensitive' } }] } : {}),
  };

  // Keyset cursor pagination (zero offset/skip!)
  let rows = await prisma.voiceRoom.findMany({
    where,
    include: { seats: true, members: true },
    orderBy: query.tab === 'POPULAR'
      ? [{ popularityScore: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }]
      : [{ createdAt: 'desc' }, { id: 'desc' }],
    take: query.limit + 1,
    ...(query.cursor ? { cursor: { id: query.cursor } } : {}),
  });
  if (query.cursor && rows[0]?.id === query.cursor) rows = rows.slice(1);
  if (query.tag && query.tag !== 'ALL') {
    const low = query.tag.toLowerCase();
    rows = rows.filter((r) => Array.isArray(r.tags) && r.tags.some((t) => String(t).toLowerCase() === low));
  }

  const hasMore = rows.length > query.limit;
  const sliced = hasMore ? rows.slice(0, query.limit) : rows;
  const profileIds = sliced.flatMap((r) => [r.ownerProfileId, ...r.seats.map((s) => s.occupantProfileId ?? '')]);
  const profilesById = await loadProfilesMap(prisma, profileIds);
  const items = await Promise.all(sliced.map((r) => hydrateRoomSummary(prisma, r, profilesById)));
  return {
    items,
    ...(hasMore && sliced.length > 0 ? { nextCursor: sliced[sliced.length - 1]!.id } : {}),
  };
}

export async function prismaUpdateRoom(
  prisma: PrismaClient,
  userId: string,
  roomId: string,
  input: {
    title?: string;
    topic?: string;
    background?: VoiceRoomBackgroundId;
    privacy?: VoiceRoomPrivacy;
    passcode?: string | null;
    seatCount?: number;
    partnerSeatEnabled?: boolean;
    seatApprovalRequired?: boolean;
    slowModeSec?: number;
  },
  nowMs: number,
): Promise<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null }> {
  const actor = await requireActivePrismaProfile(prisma, userId);
  const room = await prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
  const isOwner = room.ownerProfileId === actor.id;
  const isMod = room.members.some((m) => m.voiceProfileId === actor.id && m.role === 'MODERATOR');
  if (!isOwner && !isMod) throw new VoiceError(403, 'VOICE_STAFF_ONLY', 'Host or moderator permissions required.');

  const notices: string[] = [];
  const data: Prisma.VoiceRoomUpdateInput = { lastActivityAt: new Date(nowMs) };
  if (input.title !== undefined && isOwner) data.title = stripHtml(input.title, 60) || room.title;
  if (input.topic !== undefined && isOwner) data.topic = stripHtml(input.topic, 120);
  if (input.background !== undefined && isOwner && input.background !== room.background) {
    data.background = input.background;
    const bgName = VOICE_ROOM_BACKGROUNDS.find((b) => b.id === input.background)?.name ?? input.background;
    notices.push(`${actor.displayName} changed the room atmosphere to ${bgName}.`);
  }
  if (input.privacy !== undefined && isOwner) {
    data.privacy = input.privacy;
    data.passcodeHash = input.privacy === 'PASSCODE' && input.passcode ? hashRoomPasscode(input.passcode) : input.privacy === 'PUBLIC' ? null : room.passcodeHash;
  }
  if (input.seatApprovalRequired !== undefined) data.seatApprovalRequired = input.seatApprovalRequired;
  if (input.slowModeSec !== undefined) {
    data.slowModeSec = input.slowModeSec;
    notices.push(input.slowModeSec > 0 ? `Slow mode set to ${input.slowModeSec}s.` : 'Slow mode turned off.');
  }
  if (input.partnerSeatEnabled !== undefined && isOwner && input.partnerSeatEnabled !== room.partnerSeatEnabled) {
    data.partnerSeatEnabled = input.partnerSeatEnabled;
    if (input.partnerSeatEnabled) {
      const hasCompanion = room.seats.some((s) => s.seatIndex === 100);
      if (!hasCompanion) {
        await prisma.voiceRoomSeat.create({
          data: { roomId, seatIndex: 100, genderRule: 'ANY', isHostSeat: false, isPartnerSeat: true },
        });
      }
      notices.push(`${actor.displayName} opened the extra seat beside the Leader Sofa.`);
    } else {
      await prisma.voiceRoomSeat.deleteMany({ where: { roomId, seatIndex: 100 } });
      notices.push(`${actor.displayName} closed the extra seat beside the Leader Sofa.`);
    }
  }
  if (input.seatCount !== undefined && isOwner && room.roomType === 'OPEN_SEATS') data.seatCount = input.seatCount;

  await prisma.voiceRoom.update({ where: { id: roomId }, data });
  const systemMessage = notices.length > 0 ? await createPrismaSystemChat(prisma, roomId, notices.join(' ')) : null;
  const fresh = await prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
  return { room: await hydrateRoomDetail(prisma, fresh, actor.id), systemMessage };
}

export async function prismaRankings(
  prisma: PrismaClient,
  userId: string,
  query: { window: 'HOUR' | 'DAY' | 'WEEK'; kind: 'PEOPLE' | 'ROOMS' | 'BONDS'; limit: number },
  nowMs: number,
): Promise<{ items: VoiceRankingItemDto[] }> {
  await requireActivePrismaProfile(prisma, userId);
  const windowMs = query.window === 'HOUR' ? 3_600_000 : query.window === 'DAY' ? 86_400_000 : 7 * 86_400_000;
  const since = new Date(nowMs - windowMs);

  if (query.kind === 'BONDS') {
    const bonds = await prisma.voicePartnerBond.findMany({ where: { status: 'ACTIVE' }, orderBy: { affinityXp: 'desc' }, take: query.limit });
    const pMap = await loadProfilesMap(prisma, bonds.flatMap((b) => [b.requesterId, b.recipientId]));
    return {
      items: bonds.map((b, i) => {
        const a = pMap.get(b.requesterId);
        const c = pMap.get(b.recipientId);
        const bt = computeBondTier(b.affinityXp);
        return {
          rank: i + 1, id: b.id, title: `${a?.displayName ?? 'Partner'} & ${c?.displayName ?? 'Partner'}`,
          subtitle: `${b.bondType === 'PARTNER' ? 'Partners' : 'Besties'} · Tier ${bt.tier} ${bt.name}`,
          avatarUrl: a?.avatarUrl ?? null, secondaryAvatarUrl: c?.avatarUrl ?? null, badgeEmoji: bt.emoji, score: b.affinityXp,
        };
      }),
    };
  }

  if (query.kind === 'ROOMS') {
    const grouped = await prisma.voiceGiftTransaction.groupBy({
      by: ['roomId'], where: { createdAt: { gte: since } }, _sum: { popularityGained: true }, orderBy: { _sum: { popularityGained: 'desc' } }, take: query.limit,
    });
    const rooms = await prisma.voiceRoom.findMany({ where: { id: { in: grouped.map((g) => g.roomId) } } });
    const roomMap = new Map(rooms.map((r) => [r.id, r]));
    const owners = await loadProfilesMap(prisma, rooms.map((r) => r.ownerProfileId));
    return {
      items: grouped.map((g, i) => {
        const r = roomMap.get(g.roomId);
        const o = r ? owners.get(r.ownerProfileId) : undefined;
        return {
          rank: i + 1, id: g.roomId, title: r?.title ?? 'Voice Room', subtitle: `Hosted by ${o?.displayName ?? 'Host'}`,
          avatarUrl: o?.avatarUrl ?? null, badgeEmoji: r?.roomType === 'CIRCLE' ? '⭕' : '🎙️', score: g._sum.popularityGained ?? 0,
        };
      }),
    };
  }

  const grouped = await prisma.voiceGiftTransaction.groupBy({
    by: ['recipientProfileId'], where: { createdAt: { gte: since } }, _sum: { popularityGained: true }, orderBy: { _sum: { popularityGained: 'desc' } }, take: query.limit,
  });
  const pMap = await loadProfilesMap(prisma, grouped.map((g) => g.recipientProfileId));
  return {
    items: grouped.map((g, i) => {
      const p = pMap.get(g.recipientProfileId);
      const lvl = computeVoiceLevel(p?.popularity ?? 0);
      return {
        rank: i + 1, id: g.recipientProfileId, title: p?.displayName ?? 'Voice Star',
        subtitle: `@${p?.voiceHandle ?? 'star'} · Lv.${lvl.level} ${lvl.name}`,
        avatarUrl: p?.avatarUrl ?? null, badgeEmoji: lvl.emoji, level: lvl.level, score: g._sum.popularityGained ?? 0,
      };
    }),
  };
}
