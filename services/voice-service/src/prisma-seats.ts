import type { VoiceEconomyConfig } from '@genx/shared-types';
import type { PrismaClient } from './generated/prisma/index.js';
import { VoiceError, type VoiceChatMessageDto, type VoiceRoomDetailDto } from './repository.js';
import { normalizeGameState } from './game-engine.js';
import { hydrateRoomDetail, requireActivePrismaProfile } from './prisma-helpers.js';
import { appendPrismaLedger, bumpPrismaMissionProgress } from './prisma-profile.js';
import { createPrismaSystemChat } from './prisma-rooms.js';
import { utcDayKey } from './sanitize.js';

export async function prismaSeatAction(
  prisma: PrismaClient,
  config: VoiceEconomyConfig,
  userId: string,
  roomId: string,
  input: { action: string; seatIndex?: number; targetProfileId?: string; micOn?: boolean },
  nowMs: number,
): Promise<{ room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null; rewardAwarded?: { coins: number; label: string } }> {
  const actor = await requireActivePrismaProfile(prisma, userId);
  const room = await prisma.voiceRoom.findUnique({ where: { id: roomId }, include: { seats: true, members: true } });
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
  const member = room.members.find((m) => m.voiceProfileId === actor.id && m.active);
  if (!member) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room first.');

  const isOwner = room.ownerProfileId === actor.id;
  const isStaff = isOwner || member.role === 'MODERATOR';
  let systemMessage: VoiceChatMessageDto | null = null;
  let rewardAwarded: { coins: number; label: string } | undefined;

  if (
    normalizeGameState(room.gameState)?.active &&
    input.action !== 'SET_MIC' &&
    input.action !== 'MUTE_SEAT' &&
    input.action !== 'UNMUTE_SEAT'
  ) {
    throw new VoiceError(
      409,
      'VOICE_GAME_SEAT_LOCKED',
      'Seats are managed by Truth & Dare. Use Leave Game to step out of the circle.',
    );
  }

  if (input.action === 'LEAVE') {
    await prisma.$transaction(async (tx) => {
      await tx.voiceRoomSeat.updateMany({ where: { roomId, occupantProfileId: actor.id }, data: { occupantProfileId: null, micOn: false, mutedByHost: false, disconnectedAt: null } });
      await tx.voiceRoomMember.update({ where: { id: member.id }, data: { seatRequestedIdx: null } });
    });
  } else if (input.action === 'SET_MIC') {
    const mySeat = room.seats.find((s) => s.occupantProfileId === actor.id);
    if (mySeat) {
      if (mySeat.mutedByHost && input.micOn) throw new VoiceError(403, 'MUTED_BY_HOST', 'A moderator muted your seat.');
      await prisma.voiceRoomSeat.update({ where: { id: mySeat.id }, data: { micOn: Boolean(input.micOn) } });
    }
  } else if (input.action === 'TAKE' || input.action === 'SHIFT' || input.action === 'ACCEPT_INVITE') {
    const idx = input.action === 'ACCEPT_INVITE' ? member.invitedSeatIdx : input.seatIndex;
    if (idx === null || idx === undefined) throw new VoiceError(400, 'SEAT_INDEX_REQUIRED', 'Choose a seat.');
    const seat = room.seats.find((s) => s.seatIndex === idx);
    if (!seat) throw new VoiceError(404, 'SEAT_NOT_FOUND', 'Seat not found.');
    if (seat.locked && !isStaff) throw new VoiceError(403, 'SEAT_LOCKED', 'Seat is locked.');
    if (seat.isHostSeat && !isOwner) throw new VoiceError(403, 'HOST_SEAT_ONLY', 'The Leader Sofa is reserved exclusively for the room leader.');
    if (seat.isPartnerSeat && isOwner) throw new VoiceError(403, 'PARTNER_SEAT_ONLY', 'The companion seat beside the Leader Sofa is for a guest.');
    const invited = member.invitedSeatIdx === idx;
    if (room.seatApprovalRequired && !isStaff && !invited && input.action === 'TAKE') {
      throw new VoiceError(403, 'SEAT_APPROVAL_REQUIRED', 'Host seat approval required.');
    }
    if (seat.genderRule === 'MALE' && actor.gender !== 'MALE') throw new VoiceError(403, 'SEAT_GENDER_RESTRICTED', 'Male seats only (1–5).');
    if (seat.genderRule === 'FEMALE' && actor.gender !== 'FEMALE') throw new VoiceError(403, 'SEAT_GENDER_RESTRICTED', 'Female seats only (6–10).');

    await prisma.$transaction(async (tx) => {
      const prev = await tx.voiceRoomSeat.findFirst({ where: { roomId, occupantProfileId: actor.id } });
      const keepMic = input.action === 'SHIFT' && prev ? prev.micOn && !seat.mutedByHost : false;
      if (prev && prev.id !== seat.id) {
        await tx.voiceRoomSeat.update({ where: { id: prev.id }, data: { occupantProfileId: null, micOn: false, mutedByHost: false, disconnectedAt: null } });
      }
      // Atomic conditional update prevents race-condition double occupancy!
      const claimed = await tx.voiceRoomSeat.updateMany({
        where: { id: seat.id, OR: [{ occupantProfileId: null }, { occupantProfileId: actor.id }] },
        data: { occupantProfileId: actor.id, micOn: keepMic, disconnectedAt: null },
      });
      if (claimed.count === 0) throw new VoiceError(409, 'SEAT_TAKEN', 'Someone else just took that seat.');
      await tx.voiceRoomMember.update({ where: { id: member.id }, data: { seatRequestedIdx: null, invitedSeatIdx: null } });
      await bumpPrismaMissionProgress(tx, actor.id, 'SEAT_TAKES', 1, nowMs);

      const day = utcDayKey(nowMs);
      const existingClaim = await tx.voiceRewardClaim.findUnique({ where: { voiceProfileId_rewardKey_periodKey: { voiceProfileId: actor.id, rewardKey: 'daily_seat', periodKey: day } } });
      if (!existingClaim && config.takeSeatDailyCoins > 0) {
        await appendPrismaLedger(tx, actor.id, config.takeSeatDailyCoins, 'DAILY_TAKE_SEAT', `daily_seat:${day}`, roomId);
        await tx.voiceRewardClaim.create({ data: { voiceProfileId: actor.id, rewardKey: 'daily_seat', periodKey: day, coinsAwarded: config.takeSeatDailyCoins } });
        rewardAwarded = { coins: config.takeSeatDailyCoins, label: 'First seat of the day' };
      }
    });
  } else if (input.action === 'REQUEST') {
    if (input.seatIndex === undefined) throw new VoiceError(400, 'SEAT_INDEX_REQUIRED', 'Choose a seat.');
    const seat = room.seats.find((s) => s.seatIndex === input.seatIndex);
    if (!seat) throw new VoiceError(404, 'SEAT_NOT_FOUND', 'Seat not found.');
    if (seat.genderRule === 'MALE' && actor.gender !== 'MALE') throw new VoiceError(403, 'SEAT_GENDER_RESTRICTED', 'Male seats only.');
    if (seat.genderRule === 'FEMALE' && actor.gender !== 'FEMALE') throw new VoiceError(403, 'SEAT_GENDER_RESTRICTED', 'Female seats only.');
    await prisma.voiceRoomMember.update({ where: { id: member.id }, data: { seatRequestedIdx: input.seatIndex } });
  } else if (input.action === 'CANCEL_REQUEST') {
    await prisma.voiceRoomMember.update({ where: { id: member.id }, data: { seatRequestedIdx: null } });
  } else if (input.action === 'DECLINE_INVITE') {
    await prisma.voiceRoomMember.update({ where: { id: member.id }, data: { invitedSeatIdx: null } });
  } else {
    if (!isStaff) throw new VoiceError(403, 'VOICE_STAFF_ONLY', 'Host or moderator permissions required.');
    if (input.action === 'LOCK' || input.action === 'UNLOCK') {
      const seat = room.seats.find((s) => s.seatIndex === input.seatIndex);
      if (!seat || seat.isHostSeat) throw new VoiceError(400, 'CANNOT_LOCK_SEAT', 'Cannot lock this seat.');
      await prisma.voiceRoomSeat.update({
        where: { id: seat.id },
        data: { locked: input.action === 'LOCK', ...(input.action === 'LOCK' ? { occupantProfileId: null, micOn: false, disconnectedAt: null } : {}) },
      });
    } else if (input.action === 'MUTE_SEAT' || input.action === 'UNMUTE_SEAT') {
      const seat = room.seats.find((s) => s.seatIndex === input.seatIndex);
      if (!seat) throw new VoiceError(404, 'SEAT_NOT_FOUND', 'Seat not found.');
      await prisma.voiceRoomSeat.update({ where: { id: seat.id }, data: { mutedByHost: input.action === 'MUTE_SEAT', ...(input.action === 'MUTE_SEAT' ? { micOn: false } : {}) } });
    } else if (input.action === 'REMOVE_FROM_SEAT') {
      const seat = input.seatIndex !== undefined ? room.seats.find((s) => s.seatIndex === input.seatIndex) : room.seats.find((s) => s.occupantProfileId === input.targetProfileId);
      if (!seat || !seat.occupantProfileId) throw new VoiceError(404, 'SEAT_EMPTY', 'Seat is empty.');
      await prisma.voiceRoomSeat.update({ where: { id: seat.id }, data: { occupantProfileId: null, micOn: false, mutedByHost: false, disconnectedAt: null } });
      systemMessage = await createPrismaSystemChat(prisma, roomId, 'A speaker was moved back to listeners.');
    } else if (input.action === 'APPROVE_REQUEST' || input.action === 'DECLINE_REQUEST') {
      const targetMem = room.members.find((m) => m.voiceProfileId === input.targetProfileId);
      if (!targetMem || targetMem.seatRequestedIdx === null) throw new VoiceError(404, 'REQUEST_NOT_FOUND', 'Request not found.');
      if (input.action === 'DECLINE_REQUEST') {
        await prisma.voiceRoomMember.update({ where: { id: targetMem.id }, data: { seatRequestedIdx: null } });
      } else {
        const seat = room.seats.find((s) => s.seatIndex === targetMem.seatRequestedIdx);
        if (!seat || seat.occupantProfileId) throw new VoiceError(409, 'SEAT_TAKEN', 'Seat is no longer open.');
        await prisma.$transaction(async (tx) => {
          await tx.voiceRoomSeat.updateMany({ where: { roomId, occupantProfileId: targetMem.voiceProfileId }, data: { occupantProfileId: null, micOn: false } });
          await tx.voiceRoomSeat.update({ where: { id: seat.id }, data: { occupantProfileId: targetMem.voiceProfileId, micOn: false } });
          await tx.voiceRoomMember.update({ where: { id: targetMem.id }, data: { seatRequestedIdx: null } });
        });
      }
    } else if (input.action === 'INVITE') {
      const targetMem = room.members.find((m) => m.voiceProfileId === input.targetProfileId && m.active);
      if (!targetMem || input.seatIndex === undefined) throw new VoiceError(404, 'MEMBER_OR_SEAT_NOT_FOUND', 'Listener or seat not found.');
      await prisma.voiceRoomMember.update({ where: { id: targetMem.id }, data: { invitedSeatIdx: input.seatIndex } });
    }
  }

  const seatedCount = await prisma.voiceRoomSeat.count({ where: { roomId, occupantProfileId: { not: null } } });
  await prisma.voiceRoom.update({ where: { id: roomId }, data: { seatedCount, lastActivityAt: new Date(nowMs) } });
  const fresh = await prisma.voiceRoom.findUniqueOrThrow({ where: { id: roomId }, include: { seats: true, members: true } });
  return { room: await hydrateRoomDetail(prisma, fresh, actor.id), systemMessage, ...(rewardAwarded ? { rewardAwarded } : {}) };
}
