import { randomUUID } from 'node:crypto';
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
import {
  VoiceError,
  type VoiceChatMessageDto,
  type VoiceRankingItemDto,
  type VoiceRoomDetailDto,
  type VoiceRoomSummaryDto,
} from './repository.js';
import type { MemoryVoiceStore, StoredProfile, StoredRoom, StoredSeat } from './memory-state.js';
import { removePlayerFromGame } from './game-engine.js';
import { hashRoomPasscode, stripHtml, utcWeekKey } from './sanitize.js';

export function pushSystemMsg(
  room: StoredRoom,
  body: string,
  kind: VoiceChatMessageDto['kind'] = 'SYSTEM',
  meta: Record<string, unknown> | null = null,
  nowMs: number = Date.now(),
): VoiceChatMessageDto {
  const msg: VoiceChatMessageDto = {
    id: randomUUID(),
    roomId: room.id,
    senderProfileId: null,
    senderHandle: 'system',
    senderName: 'Voice Realm',
    senderLevel: 1,
    senderLevelEmoji: '✨',
    kind,
    body,
    meta,
    createdAt: new Date(nowMs).toISOString(),
  };
  room.messages.push(msg);
  if (room.messages.length > 200) room.messages.splice(0, room.messages.length - 200);
  return msg;
}

export function buildRoomSeats(
  roomType: VoiceRoomType,
  seatCount: number,
  partnerSeatEnabled: boolean,
  _ownerProfileId: string,
): Map<number, StoredSeat> {
  const seats = new Map<number, StoredSeat>();
  seats.set(0, {
    seatIndex: 0,
    genderRule: 'ANY',
    isHostSeat: true,
    isPartnerSeat: false,
    locked: false,
    mutedByHost: false,
    micOn: false,
    occupantProfileId: null,
    disconnectedAtMs: null,
  });
  if (partnerSeatEnabled) {
    seats.set(100, {
      seatIndex: 100,
      genderRule: 'ANY',
      isHostSeat: false,
      isPartnerSeat: true,
      locked: false,
      mutedByHost: false,
      micOn: false,
      occupantProfileId: null,
      disconnectedAtMs: null,
    });
  }
  const guestTotal = roomType === 'CIRCLE' ? 10 : seatCount;
  for (let i = 1; i <= guestTotal; i += 1) {
    const genderRule: StoredSeat['genderRule'] =
      roomType === 'CIRCLE' ? (i <= 5 ? 'MALE' : 'FEMALE') : 'ANY';
    seats.set(i, {
      seatIndex: i,
      genderRule,
      isHostSeat: false,
      isPartnerSeat: false,
      locked: false,
      mutedByHost: false,
      micOn: false,
      occupantProfileId: null,
      disconnectedAtMs: null,
    });
  }
  return seats;
}

export function createVoiceRoom(
  store: MemoryVoiceStore,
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
    idempotencyKey: string;
  },
): VoiceRoomDetailDto {
  const owner = store.requireProfile(userId);
  const idemKey = `${owner.id}:${input.idempotencyKey}`;
  const existingId = store.roomIdByCreateIdem.get(idemKey);
  if (existingId) {
    const existing = store.rooms.get(existingId);
    if (existing) return store.toRoomDetail(existing, owner.id);
  }
  if (input.privacy === 'PASSCODE' && !input.passcode) {
    throw new VoiceError(400, 'PASSCODE_REQUIRED', 'Choose a 4-digit passcode for passcode-protected rooms.');
  }

  // End any prior active room owned by the same profile to prevent ghost room spam
  for (const r of store.rooms.values()) {
    if (r.ownerProfileId === owner.id && r.status === 'ACTIVE') {
      r.status = 'ENDED';
    }
  }

  const nowMs = store.now();
  const seatCount = input.roomType === 'CIRCLE' ? 10 : input.seatCount;
  const room: StoredRoom = {
    id: randomUUID(),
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
    slowModeSec: 0,
    status: 'ACTIVE',
    popularityScore: 0,
    chatClearedAtMs: null,
    lastActivityAtMs: nowMs,
    createdAtMs: nowMs,
    seats: buildRoomSeats(input.roomType, seatCount, input.partnerSeatEnabled, owner.id),
    members: new Map([
      [
        owner.id,
        {
          profileId: owner.id,
          role: 'OWNER',
          active: true,
          seatRequestedIdx: null,
          invitedSeatIdx: null,
          joinedAtMs: nowMs,
          lastHeartbeatAtMs: nowMs,
        },
      ],
    ]),
    bans: new Set(),
    messages: [],
    lastChatByProfile: new Map(),
    hostDistinctListeners: new Map(),
    gameState: null,
  };

  pushSystemMsg(room, VOICE_COMMUNITY_RULES, 'SYSTEM', { rules: true }, nowMs);
  store.rooms.set(room.id, room);
  store.roomIdByCreateIdem.set(idemKey, room.id);
  owner.activeRoomId = room.id;
  owner.lastActiveAtMs = nowMs;
  recordRecentRoom(store, owner.id, room.id);
  return store.toRoomDetail(room, owner.id);
}

function recordRecentRoom(store: MemoryVoiceStore, profileId: string, roomId: string): void {
  const prev = store.recentRoomsByProfile.get(profileId) ?? [];
  store.recentRoomsByProfile.set(profileId, [roomId, ...prev.filter((id) => id !== roomId)].slice(0, 20));
  const wkKey = `${profileId}:${utcWeekKey(store.now())}`;
  const set = store.distinctRoomsByWeek.get(wkKey) ?? new Set<string>();
  if (!set.has(roomId)) {
    set.add(roomId);
    store.distinctRoomsByWeek.set(wkKey, set);
    store.bumpMissionProgress(profileId, 'DISTINCT_ROOMS', 1);
  }
}

export function joinVoiceRoom(
  store: MemoryVoiceStore,
  userId: string,
  roomId: string,
  passcode?: string,
): { room: VoiceRoomDetailDto; joinNotice: VoiceChatMessageDto | null; duoAnnouncement: VoiceChatMessageDto | null } {
  const prof = store.requireProfile(userId);
  const room = store.rooms.get(roomId);
  if (!room || room.status !== 'ACTIVE') {
    throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'This Voice Room has ended or does not exist.');
  }
  if (room.bans.has(prof.id)) {
    throw new VoiceError(403, 'VOICE_ROOM_BANNED', 'You have been removed from this room.');
  }
  const existing = room.members.get(prof.id);
  const activeCount = [...room.members.values()].filter((m) => m.active).length;
  if (!existing?.active && activeCount >= VOICE_MAX_ROOM_USERS) {
    throw new VoiceError(409, 'VOICE_ROOM_FULL', `This hall is full (${VOICE_MAX_ROOM_USERS}/${VOICE_MAX_ROOM_USERS} players).`);
  }
  if (!existing && room.privacy === 'PASSCODE' && room.ownerProfileId !== prof.id) {
    if (!passcode || hashRoomPasscode(passcode) !== room.passcodeHash) {
      throw new VoiceError(403, 'VOICE_ROOM_PASSCODE_INVALID', 'Enter the 4-digit room passcode to enter.');
    }
  }

  const nowMs = store.now();
  const isReturningActive = Boolean(existing?.active);
  let restoredSeat = false;
  for (const st of room.seats.values()) {
    if (st.occupantProfileId === prof.id && st.disconnectedAtMs !== null) {
      st.disconnectedAtMs = null;
      restoredSeat = true;
    }
  }

  if (existing) {
    existing.active = true;
    existing.lastHeartbeatAtMs = nowMs;
  } else {
    room.members.set(prof.id, {
      profileId: prof.id,
      role: room.ownerProfileId === prof.id ? 'OWNER' : 'LISTENER',
      active: true,
      seatRequestedIdx: null,
      invitedSeatIdx: null,
      joinedAtMs: nowMs,
      lastHeartbeatAtMs: nowMs,
    });
  }

  if (prof.id !== room.ownerProfileId && !room.hostDistinctListeners.has(prof.id)) {
    room.hostDistinctListeners.set(prof.id, nowMs);
  }
  room.lastActivityAtMs = nowMs;
  prof.activeRoomId = room.id;
  prof.lastActiveAtMs = nowMs;
  recordRecentRoom(store, prof.id, room.id);

  let joinNotice: VoiceChatMessageDto | null = null;
  let duoAnnouncement: VoiceChatMessageDto | null = null;
  if (!isReturningActive) {
    store.bumpMissionProgress(prof.id, 'ROOM_JOINS', 1);
    const lvl = computeVoiceLevel(prof.popularity);
    joinNotice = pushSystemMsg(
      room,
      restoredSeat
        ? `${lvl.emoji} ${prof.displayName} reconnected to their seat.`
        : `${lvl.emoji} ${prof.displayName} entered the room.`,
      'SYSTEM',
      { joinedProfileId: prof.id },
      nowMs,
    );

    // Special Duo Entry Announcement if their bonded Partner is already in the room!
    const partnerBond = store.getActivePartnerBond(prof.id);
    if (partnerBond) {
      const partnerId = partnerBond.requesterId === prof.id ? partnerBond.recipientId : partnerBond.requesterId;
      if (room.members.get(partnerId)?.active) {
        const partner = store.profilesById.get(partnerId);
        const bt = computeBondTier(partnerBond.affinityXp);
        if (partner) {
          duoAnnouncement = pushSystemMsg(
            room,
            `${bt.emoji} Bonded Partners ${prof.displayName} & ${partner.displayName} reunited in the realm!`,
            'BOND',
            { bondId: partnerBond.id, profileAId: prof.id, profileBId: partner.id },
            nowMs,
          );
        }
      }
    }
  }

  return { room: store.toRoomDetail(room, prof.id), joinNotice, duoAnnouncement };
}

export function leaveVoiceRoom(
  store: MemoryVoiceStore,
  userId: string,
  roomId: string,
  endForAll = false,
): { room: VoiceRoomDetailDto; ended: boolean } {
  const prof = store.requireProfile(userId);
  const room = store.rooms.get(roomId);
  if (!room) throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');

  const member = room.members.get(prof.id);
  if (member) {
    member.active = false;
    member.seatRequestedIdx = null;
    member.invitedSeatIdx = null;
  }
  for (const st of room.seats.values()) {
    if (st.occupantProfileId === prof.id) {
      st.occupantProfileId = null;
      st.micOn = false;
      st.mutedByHost = false;
      st.disconnectedAtMs = null;
    }
  }
  if (prof.activeRoomId === room.id) prof.activeRoomId = null;

  const isOwner = room.ownerProfileId === prof.id;
  const remaining = [...room.members.values()].filter((m) => m.active);
  if (endForAll && isOwner) {
    room.status = 'ENDED';
    room.gameState = null;
  } else if (remaining.length === 0) {
    room.status = 'ENDED';
    room.gameState = null;
  } else if (isOwner) {
    // Cleanly transfer host to longest-standing active Moderator or active member
    const nextHost =
      remaining.find((m) => m.role === 'MODERATOR') ??
      remaining.sort((a, b) => a.joinedAtMs - b.joinedAtMs)[0]!;
    room.ownerProfileId = nextHost.profileId;
    nextHost.role = 'OWNER';
    if (room.gameState?.active) {
      room.gameState = removePlayerFromGame(room.gameState, prof.id, nextHost.profileId, store.now()).next;
    } else {
      const hostSeat = room.seats.get(0);
      if (hostSeat && !hostSeat.occupantProfileId) {
        for (const st of room.seats.values()) {
          if (st.occupantProfileId === nextHost.profileId) {
            st.occupantProfileId = null;
            st.micOn = false;
          }
        }
        hostSeat.occupantProfileId = nextHost.profileId;
        hostSeat.micOn = false;
      }
    }
    const nextProf = store.profilesById.get(nextHost.profileId);
    pushSystemMsg(room, `Host transferred to ${nextProf?.displayName ?? 'new host'}.`, 'SYSTEM', null, store.now());
  } else if (room.gameState?.active) {
    room.gameState = removePlayerFromGame(room.gameState, prof.id, room.ownerProfileId, store.now()).next;
  }

  return { room: store.toRoomDetail(room, prof.id), ended: room.status === 'ENDED' };
}

export function updateVoiceRoom(
  store: MemoryVoiceStore,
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
): { room: VoiceRoomDetailDto; systemMessage: VoiceChatMessageDto | null } {
  const prof = store.requireProfile(userId);
  const room = store.rooms.get(roomId);
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
  const mem = room.members.get(prof.id);
  const isOwner = room.ownerProfileId === prof.id;
  const isStaff = isOwner || mem?.role === 'MODERATOR';
  if (!isStaff) throw new VoiceError(403, 'VOICE_STAFF_ONLY', 'Only the host or moderators can update room settings.');

  const notices: string[] = [];
  if (input.title !== undefined && isOwner) room.title = stripHtml(input.title, 60) || room.title;
  if (input.topic !== undefined && isOwner) room.topic = stripHtml(input.topic, 120);
  if (input.background !== undefined && input.background !== room.background && isOwner) {
    room.background = input.background;
    const bgName = VOICE_ROOM_BACKGROUNDS.find((b) => b.id === input.background)?.name ?? input.background;
    notices.push(`${prof.displayName} changed the room atmosphere to ${bgName}.`);
  }
  if (input.privacy !== undefined && isOwner) {
    if (input.privacy === 'PASSCODE' && !input.passcode && !room.passcodeHash) {
      throw new VoiceError(400, 'PASSCODE_REQUIRED', 'Provide a 4-digit passcode.');
    }
    room.privacy = input.privacy;
    room.passcodeHash = input.privacy === 'PASSCODE' && input.passcode ? hashRoomPasscode(input.passcode) : input.privacy === 'PUBLIC' ? null : room.passcodeHash;
  }
  if (input.seatApprovalRequired !== undefined) room.seatApprovalRequired = input.seatApprovalRequired;
  if (input.slowModeSec !== undefined) {
    room.slowModeSec = input.slowModeSec;
    notices.push(input.slowModeSec > 0 ? `Slow mode enabled (${input.slowModeSec}s).` : 'Slow mode turned off.');
  }
  if (input.partnerSeatEnabled !== undefined && isOwner && input.partnerSeatEnabled !== room.partnerSeatEnabled) {
    room.partnerSeatEnabled = input.partnerSeatEnabled;
    if (input.partnerSeatEnabled && !room.seats.has(100)) {
      room.seats.set(100, {
        seatIndex: 100, genderRule: 'ANY', isHostSeat: false, isPartnerSeat: true,
        locked: false, mutedByHost: false, micOn: false, occupantProfileId: null, disconnectedAtMs: null,
      });
      notices.push(`${prof.displayName} opened the extra seat beside the Leader Sofa.`);
    } else if (!input.partnerSeatEnabled) {
      room.seats.delete(100);
      notices.push(`${prof.displayName} closed the extra seat beside the Leader Sofa.`);
    }
  }
  if (input.seatCount !== undefined && isOwner && room.roomType === 'OPEN_SEATS' && input.seatCount !== room.seatCount) {
    room.seatCount = input.seatCount;
    for (let i = 1; i <= 10; i += 1) {
      if (i <= input.seatCount && !room.seats.has(i)) {
        room.seats.set(i, {
          seatIndex: i, genderRule: 'ANY', isHostSeat: false, isPartnerSeat: false,
          locked: false, mutedByHost: false, micOn: false, occupantProfileId: null, disconnectedAtMs: null,
        });
      } else if (i > input.seatCount) {
        room.seats.delete(i);
      }
    }
  }

  room.lastActivityAtMs = store.now();
  const systemMessage = notices.length > 0 ? pushSystemMsg(room, notices.join(' '), 'SYSTEM', null, store.now()) : null;
  return { room: store.toRoomDetail(room, prof.id), systemMessage };
}

export function listLobbyVoiceRooms(
  store: MemoryVoiceStore,
  userId: string,
  query: { tab: 'POPULAR' | 'NEW' | 'CIRCLE' | 'FOLLOWING' | 'RECENT'; q?: string; language?: string; tag?: string; cursor?: string; limit: number },
): { items: VoiceRoomSummaryDto[]; nextCursor?: string } {
  const viewer = store.requireProfile(userId);
  const blocked = store.blocks.get(viewer.id) ?? new Set<string>();
  const following = store.follows.get(viewer.id) ?? new Set<string>();
  const recentIds = store.recentRoomsByProfile.get(viewer.id) ?? [];

  let rooms = [...store.rooms.values()].filter((r) => r.status === 'ACTIVE' && !blocked.has(r.ownerProfileId));
  if (query.tab === 'CIRCLE') rooms = rooms.filter((r) => r.roomType === 'CIRCLE');
  if (query.tab === 'FOLLOWING') rooms = rooms.filter((r) => following.has(r.ownerProfileId));
  if (query.tab === 'RECENT') {
    const order = new Map(recentIds.map((id, idx) => [id, idx]));
    rooms = rooms.filter((r) => order.has(r.id)).sort((a, b) => (order.get(a.id) ?? 99) - (order.get(b.id) ?? 99));
  }
  if (query.language && query.language !== 'ALL') {
    const lang = query.language.toLowerCase();
    rooms = rooms.filter((r) => r.language === lang);
  }
  if (query.tag && query.tag !== 'ALL') {
    const tagLow = query.tag.toLowerCase();
    rooms = rooms.filter((r) => r.tags.some((t) => t.toLowerCase() === tagLow));
  }
  if (query.q?.trim()) {
    const q = query.q.trim().toLowerCase();
    rooms = rooms.filter((r) => {
      const owner = store.profilesById.get(r.ownerProfileId);
      return (
        r.title.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)) ||
        (owner?.displayName.toLowerCase().includes(q) ?? false) ||
        (owner?.voiceHandle.toLowerCase().includes(q) ?? false)
      );
    });
  }

  if (query.tab === 'NEW' || query.tab === 'CIRCLE' || query.tab === 'FOLLOWING') {
    rooms.sort((a, b) => b.createdAtMs - a.createdAtMs || b.id.localeCompare(a.id));
  } else if (query.tab === 'POPULAR') {
    rooms.sort((a, b) => {
      const scoreA = a.popularityScore + [...a.members.values()].filter((m) => m.active).length * 25;
      const scoreB = b.popularityScore + [...b.members.values()].filter((m) => m.active).length * 25;
      return scoreB - scoreA || b.createdAtMs - a.createdAtMs || b.id.localeCompare(a.id);
    });
  }

  // Keyset cursor slicing (by last roomId boundary — zero numeric offset!)
  let startIdx = 0;
  if (query.cursor) {
    const idx = rooms.findIndex((r) => r.id === query.cursor);
    if (idx >= 0) startIdx = idx + 1;
  }
  const page = rooms.slice(startIdx, startIdx + query.limit + 1);
  const hasMore = page.length > query.limit;
  const sliced = hasMore ? page.slice(0, query.limit) : page;
  const nextCursor = hasMore ? sliced[sliced.length - 1]?.id : undefined;
  return {
    items: sliced.map((r) => store.toRoomSummary(r, viewer.id)),
    ...(nextCursor ? { nextCursor } : {}),
  };
}

export function getVoiceRankings(
  store: MemoryVoiceStore,
  userId: string,
  query: { window: 'HOUR' | 'DAY' | 'WEEK'; kind: 'PEOPLE' | 'ROOMS' | 'BONDS'; limit: number },
): { items: VoiceRankingItemDto[] } {
  store.requireProfile(userId);
  const nowMs = store.now();
  const windowMs = query.window === 'HOUR' ? 3_600_000 : query.window === 'DAY' ? 86_400_000 : 7 * 86_400_000;
  const cutoff = nowMs - windowMs;

  if (query.kind === 'BONDS') {
    const activeBonds = [...store.bonds.values()]
      .filter((b) => b.status === 'ACTIVE')
      .sort((a, b) => b.affinityXp - a.affinityXp)
      .slice(0, query.limit);
    return {
      items: activeBonds.map((b, i) => {
        const a = store.profilesById.get(b.requesterId)!;
        const c = store.profilesById.get(b.recipientId)!;
        const bt = computeBondTier(b.affinityXp);
        return {
          rank: i + 1,
          id: b.id,
          title: `${a.displayName} & ${c.displayName}`,
          subtitle: `${b.bondType === 'PARTNER' ? 'Partners' : 'Besties'} · Tier ${bt.tier} ${bt.name}`,
          avatarUrl: a.avatarUrl,
          secondaryAvatarUrl: c.avatarUrl,
          badgeEmoji: bt.emoji,
          score: b.affinityXp,
        };
      }),
    };
  }

  if (query.kind === 'ROOMS') {
    const roomScores = new Map<string, number>();
    for (const tx of store.giftTxs) {
      if (tx.createdAtMs >= cutoff) {
        roomScores.set(tx.roomId, (roomScores.get(tx.roomId) ?? 0) + tx.popularityGained);
      }
    }
    for (const r of store.rooms.values()) {
      if (r.status === 'ACTIVE' && !roomScores.has(r.id)) {
        roomScores.set(r.id, r.popularityScore);
      }
    }
    const ranked = [...roomScores.entries()]
      .map(([id, score]) => ({ room: store.rooms.get(id), score }))
      .filter((x): x is { room: StoredRoom; score: number } => Boolean(x.room))
      .sort((a, b) => b.score - a.score)
      .slice(0, query.limit);
    return {
      items: ranked.map((x, i) => {
        const owner = store.profilesById.get(x.room.ownerProfileId)!;
        return {
          rank: i + 1,
          id: x.room.id,
          title: x.room.title,
          subtitle: `Hosted by ${owner.displayName} · ${x.room.roomType === 'CIRCLE' ? 'Circle' : 'Open Seats'}`,
          avatarUrl: owner.avatarUrl,
          badgeEmoji: x.room.roomType === 'CIRCLE' ? '⭕' : '🎙️',
          score: x.score,
          roomType: x.room.roomType,
        };
      }),
    };
  }

  const popByProfile = new Map<string, number>();
  for (const tx of store.giftTxs) {
    if (tx.createdAtMs >= cutoff) {
      popByProfile.set(tx.recipientProfileId, (popByProfile.get(tx.recipientProfileId) ?? 0) + tx.popularityGained);
    }
  }
  for (const p of store.profilesById.values()) {
    if (p.suspendedAtMs === null && !popByProfile.has(p.id) && p.popularity > 0) {
      popByProfile.set(p.id, p.popularity);
    }
  }
  const rankedPeople = [...popByProfile.entries()]
    .map(([id, score]) => ({ prof: store.profilesById.get(id), score }))
    .filter((x): x is { prof: StoredProfile; score: number } => Boolean(x.prof && x.prof.suspendedAtMs === null))
    .sort((a, b) => b.score - a.score || b.prof.popularity - a.prof.popularity)
    .slice(0, query.limit);

  return {
    items: rankedPeople.map((x, i) => {
      const lvl = computeVoiceLevel(x.prof.popularity);
      return {
        rank: i + 1,
        id: x.prof.id,
        title: x.prof.displayName,
        subtitle: `@${x.prof.voiceHandle} · Lv.${lvl.level} ${lvl.name}`,
        avatarUrl: x.prof.avatarUrl,
        badgeEmoji: lvl.emoji,
        level: lvl.level,
        score: x.score,
      };
    }),
  };
}
