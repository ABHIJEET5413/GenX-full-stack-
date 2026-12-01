import { VoiceError, type VoiceChatMessageDto, type VoiceRoomDetailDto } from './repository.js';
import type { MemoryVoiceStore, StoredProfile, StoredRoom, StoredSeat } from './memory-state.js';
import { appendLedger } from './memory-profile.js';
import { pushSystemMsg } from './memory-rooms.js';
import { utcDayKey } from './sanitize.js';

function assertSeatAllowedForProfile(
  store: MemoryVoiceStore,
  room: StoredRoom,
  seat: StoredSeat,
  profile: StoredProfile,
  invitedToThisSeat: boolean,
): void {
  if (seat.isHostSeat && room.ownerProfileId !== profile.id) {
    throw new VoiceError(403, 'HOST_SEAT_ONLY', 'Seat 0 is reserved for the room host.');
  }
  if (seat.isPartnerSeat) {
    if (room.ownerProfileId === profile.id) {
      throw new VoiceError(403, 'PARTNER_SEAT_ONLY', 'This seat is reserved for the host’s Partner or invited co-seat.');
    }
    const ownerBond = store.getActiveBondBetween(room.ownerProfileId, profile.id);
    if (!ownerBond && !invitedToThisSeat) {
      throw new VoiceError(
        403,
        'PARTNER_SEAT_RESTRICTED',
        'Only the host’s bonded Partner/Bestie or an invited guest can sit in the Partner Seat.',
      );
    }
  }
  if (seat.genderRule === 'MALE' && profile.gender !== 'MALE') {
    throw new VoiceError(
      403,
      'SEAT_GENDER_RESTRICTED',
      'Left Circle seats (1–5) are for male Voice Profiles. Try the right side, the audience, or an Open Seats room.',
    );
  }
  if (seat.genderRule === 'FEMALE' && profile.gender !== 'FEMALE') {
    throw new VoiceError(
      403,
      'SEAT_GENDER_RESTRICTED',
      'Right Circle seats (6–10) are for female Voice Profiles. Try the left side, the audience, or an Open Seats room.',
    );
  }
}

function findCurrentSeat(room: StoredRoom, profileId: string): StoredSeat | undefined {
  for (const s of room.seats.values()) {
    if (s.occupantProfileId === profileId) return s;
  }
  return undefined;
}

function grantTakeSeatDailyReward(
  store: MemoryVoiceStore,
  prof: StoredProfile,
): { coins: number; label: string } | undefined {
  const day = utcDayKey(store.now());
  const claimKey = `${prof.id}:daily_seat:${day}`;
  if (store.rewardClaims.has(claimKey)) return undefined;
  const coins = store.economyConfig.takeSeatDailyCoins;
  if (coins <= 0) return undefined;
  const res = appendLedger(store, prof, coins, 'DAILY_TAKE_SEAT', `daily_seat:${day}`, null);
  store.rewardClaims.set(claimKey, { coins, claimedAtMs: store.now() });
  return res.created ? { coins, label: 'First seat of the day' } : undefined;
}

export function performSeatAction(
  store: MemoryVoiceStore,
  userId: string,
  roomId: string,
  input: { action: string; seatIndex?: number; targetProfileId?: string; micOn?: boolean },
): { room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null; rewardAwarded?: { coins: number; label: string } } {
  const actor = store.requireProfile(userId);
  const room = store.rooms.get(roomId);
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');

  const member = room.members.get(actor.id);
  if (!member || !member.active) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room first.');
  const isOwner = room.ownerProfileId === actor.id;
  const isStaff = isOwner || member.role === 'MODERATOR';
  const nowMs = store.now();
  let systemMessage: VoiceChatMessageDto | null = null;
  let rewardAwarded: { coins: number; label: string } | undefined;

  if (input.action === 'LEAVE') {
    const cur = findCurrentSeat(room, actor.id);
    if (cur) {
      cur.occupantProfileId = null;
      cur.micOn = false;
      cur.mutedByHost = false;
      cur.disconnectedAtMs = null;
    }
    member.seatRequestedIdx = null;
    room.lastActivityAtMs = nowMs;
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'SET_MIC') {
    const cur = findCurrentSeat(room, actor.id);
    if (!cur) throw new VoiceError(403, 'NOT_SEATED', 'Take a seat before turning on your microphone.');
    if (cur.mutedByHost && input.micOn) {
      throw new VoiceError(403, 'MUTED_BY_HOST', 'A moderator muted your seat.');
    }
    cur.micOn = Boolean(input.micOn);
    room.lastActivityAtMs = nowMs;
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'TAKE' || input.action === 'SHIFT') {
    if (input.seatIndex === undefined) throw new VoiceError(400, 'SEAT_INDEX_REQUIRED', 'Choose a seat.');
    const targetSeat = room.seats.get(input.seatIndex);
    if (!targetSeat) throw new VoiceError(404, 'SEAT_NOT_FOUND', 'Seat does not exist.');
    if (targetSeat.locked && !isStaff) throw new VoiceError(403, 'SEAT_LOCKED', 'This seat is locked by the host.');
    if (targetSeat.occupantProfileId && targetSeat.occupantProfileId !== actor.id) {
      throw new VoiceError(409, 'SEAT_TAKEN', 'Someone else just took that seat.');
    }

    const invitedToThisSeat = member.invitedSeatIdx === targetSeat.seatIndex;
    if (room.seatApprovalRequired && !isStaff && !invitedToThisSeat && input.action === 'TAKE') {
      throw new VoiceError(403, 'SEAT_APPROVAL_REQUIRED', 'Tap Request Seat — the host approves speakers in this room.');
    }
    assertSeatAllowedForProfile(store, room, targetSeat, actor, invitedToThisSeat);

    const prevSeat = findCurrentSeat(room, actor.id);
    const keepMic = input.action === 'SHIFT' && prevSeat ? prevSeat.micOn && !targetSeat.mutedByHost : false;
    if (prevSeat && prevSeat.seatIndex !== targetSeat.seatIndex) {
      prevSeat.occupantProfileId = null;
      prevSeat.micOn = false;
      prevSeat.mutedByHost = false;
      prevSeat.disconnectedAtMs = null;
    }

    targetSeat.occupantProfileId = actor.id;
    targetSeat.micOn = keepMic; // Always OFF by default on initial TAKE!
    targetSeat.disconnectedAtMs = null;
    member.seatRequestedIdx = null;
    member.invitedSeatIdx = null;
    store.bumpMissionProgress(actor.id, 'SEAT_TAKES', 1);
    rewardAwarded = grantTakeSeatDailyReward(store, actor);
    room.lastActivityAtMs = nowMs;
    return {
      room: store.toRoomDetail(room, actor.id),
      systemMessage,
      ...(rewardAwarded ? { rewardAwarded } : {}),
    };
  }

  if (input.action === 'REQUEST') {
    if (input.seatIndex === undefined) throw new VoiceError(400, 'SEAT_INDEX_REQUIRED', 'Pick a seat to request.');
    const seat = room.seats.get(input.seatIndex);
    if (!seat) throw new VoiceError(404, 'SEAT_NOT_FOUND', 'Seat does not exist.');
    if (seat.locked) throw new VoiceError(403, 'SEAT_LOCKED', 'This seat is locked.');
    assertSeatAllowedForProfile(store, room, seat, actor, false);
    member.seatRequestedIdx = seat.seatIndex;
    room.lastActivityAtMs = nowMs;
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'CANCEL_REQUEST') {
    member.seatRequestedIdx = null;
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'ACCEPT_INVITE' || input.action === 'DECLINE_INVITE') {
    if (input.action === 'DECLINE_INVITE') {
      member.invitedSeatIdx = null;
      return { room: store.toRoomDetail(room, actor.id), systemMessage };
    }
    if (member.invitedSeatIdx === null) throw new VoiceError(400, 'NO_SEAT_INVITE', 'No active seat invite.');
    return performSeatAction(store, userId, roomId, { action: 'TAKE', seatIndex: member.invitedSeatIdx });
  }

  // Staff-only actions below
  if (!isStaff) throw new VoiceError(403, 'VOICE_STAFF_ONLY', 'Host or moderator permissions required.');

  if (input.action === 'LOCK' || input.action === 'UNLOCK') {
    if (input.seatIndex === undefined) throw new VoiceError(400, 'SEAT_INDEX_REQUIRED', 'Choose a seat.');
    const seat = room.seats.get(input.seatIndex);
    if (!seat || seat.isHostSeat) throw new VoiceError(400, 'CANNOT_LOCK_SEAT', 'Cannot lock this seat.');
    seat.locked = input.action === 'LOCK';
    if (seat.locked && seat.occupantProfileId) {
      seat.occupantProfileId = null;
      seat.micOn = false;
      seat.disconnectedAtMs = null;
    }
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'MUTE_SEAT' || input.action === 'UNMUTE_SEAT') {
    if (input.seatIndex === undefined) throw new VoiceError(400, 'SEAT_INDEX_REQUIRED', 'Choose a seat.');
    const seat = room.seats.get(input.seatIndex);
    if (!seat) throw new VoiceError(404, 'SEAT_NOT_FOUND', 'Seat not found.');
    seat.mutedByHost = input.action === 'MUTE_SEAT';
    if (seat.mutedByHost) seat.micOn = false;
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'REMOVE_FROM_SEAT') {
    const seat =
      input.seatIndex !== undefined
        ? room.seats.get(input.seatIndex)
        : input.targetProfileId
          ? findCurrentSeat(room, input.targetProfileId)
          : undefined;
    if (!seat || !seat.occupantProfileId) throw new VoiceError(404, 'SEAT_EMPTY', 'Seat is already empty.');
    if (seat.occupantProfileId === room.ownerProfileId && !isOwner) {
      throw new VoiceError(403, 'CANNOT_REMOVE_HOST', 'Cannot remove the host.');
    }
    const removedProf = store.profilesById.get(seat.occupantProfileId);
    seat.occupantProfileId = null;
    seat.micOn = false;
    seat.mutedByHost = false;
    seat.disconnectedAtMs = null;
    systemMessage = pushSystemMsg(room, `${removedProf?.displayName ?? 'Speaker'} was moved back to listeners.`, 'SYSTEM', null, nowMs);
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'APPROVE_REQUEST' || input.action === 'DECLINE_REQUEST') {
    if (!input.targetProfileId) throw new VoiceError(400, 'TARGET_REQUIRED', 'Target profile required.');
    const targetMem = room.members.get(input.targetProfileId);
    const targetProf = store.profilesById.get(input.targetProfileId);
    if (!targetMem || !targetProf || targetMem.seatRequestedIdx === null) {
      throw new VoiceError(404, 'REQUEST_NOT_FOUND', 'Seat request not found.');
    }
    if (input.action === 'DECLINE_REQUEST') {
      targetMem.seatRequestedIdx = null;
      return { room: store.toRoomDetail(room, actor.id), systemMessage };
    }
    const seat = room.seats.get(targetMem.seatRequestedIdx);
    if (!seat || seat.occupantProfileId) throw new VoiceError(409, 'SEAT_TAKEN', 'Requested seat is no longer open.');
    assertSeatAllowedForProfile(store, room, seat, targetProf, true);
    const prev = findCurrentSeat(room, targetProf.id);
    if (prev) { prev.occupantProfileId = null; prev.micOn = false; }
    seat.occupantProfileId = targetProf.id;
    seat.micOn = false;
    seat.disconnectedAtMs = null;
    targetMem.seatRequestedIdx = null;
    systemMessage = pushSystemMsg(room, `${targetProf.displayName} was welcomed to Seat ${seat.seatIndex === 100 ? 'Partner' : seat.seatIndex}.`, 'SYSTEM', null, nowMs);
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  if (input.action === 'INVITE') {
    if (!input.targetProfileId || input.seatIndex === undefined) {
      throw new VoiceError(400, 'TARGET_AND_SEAT_REQUIRED', 'Select both a listener and a seat.');
    }
    const seat = room.seats.get(input.seatIndex);
    const targetMem = room.members.get(input.targetProfileId);
    const targetProf = store.profilesById.get(input.targetProfileId);
    if (!seat || !targetMem || !targetMem.active || !targetProf) {
      throw new VoiceError(404, 'MEMBER_OR_SEAT_NOT_FOUND', 'Listener or seat not found.');
    }
    if (seat.occupantProfileId) throw new VoiceError(409, 'SEAT_TAKEN', 'That seat is occupied.');
    assertSeatAllowedForProfile(store, room, seat, targetProf, true);
    targetMem.invitedSeatIdx = seat.seatIndex;
    return { room: store.toRoomDetail(room, actor.id), systemMessage };
  }

  throw new VoiceError(400, 'UNKNOWN_SEAT_ACTION', `Unsupported action ${input.action}`);
}
