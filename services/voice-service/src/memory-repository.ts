import { randomUUID } from 'node:crypto';
import { DEFAULT_VOICE_ECONOMY_CONFIG, computeVoiceLevel, type VoiceEconomyConfig, type VoiceGameActionInput } from '@genx/shared-types';
import { applyVoiceGameAction, removePlayerFromGame } from './game-engine.js';
import {
  VoiceError,
  type VoiceChatMessageDto,
  type VoiceRepository,
  type VoiceRoomDetailDto,
} from './repository.js';
import { MemoryVoiceStore } from './memory-state.js';
import { checkVoiceAccess, createVoiceProfile, getPublicVoiceProfile, updateVoiceProfile } from './memory-profile.js';
import { createVoiceRoom, getVoiceRankings, joinVoiceRoom, leaveVoiceRoom, listLobbyVoiceRooms, pushSystemMsg, updateVoiceRoom } from './memory-rooms.js';
import { performSeatAction } from './memory-seats.js';
import {
  claimVoiceReward,
  getVoiceMissions,
  listVoiceGiftHistory,
  listVoiceLedger,
  proposeVoiceBond,
  recordVoicePresenceHeartbeat,
  respondVoiceBond,
  sendVoiceGift,
  sendVoiceRoomChat,
} from './memory-economy.js';

export class MemoryVoiceRepository implements VoiceRepository {
  readonly store: MemoryVoiceStore;
  readonly economyConfig: VoiceEconomyConfig;

  constructor(economyConfig: VoiceEconomyConfig = DEFAULT_VOICE_ECONOMY_CONFIG, now: () => number = () => Date.now()) {
    this.economyConfig = economyConfig;
    this.store = new MemoryVoiceStore(economyConfig, now);
  }

  async ready(): Promise<boolean> { return true; }
  async checkAccess(userId: string, accountAgeYears: number | null) { return checkVoiceAccess(this.store, userId, accountAgeYears); }
  async getSelfProfile(userId: string) {
    const pid = this.store.profileIdByUserId.get(userId);
    const prof = pid ? this.store.profilesById.get(pid) : undefined;
    if (!prof) return null;
    if (prof.suspendedAtMs !== null) throw new VoiceError(403, 'VOICE_PROFILE_SUSPENDED', prof.suspendedReason || 'Profile suspended.');
    return this.store.toSelfProfile(prof);
  }
  async getPublicProfile(viewerUserId: string, targetProfileId: string) { return getPublicVoiceProfile(this.store, viewerUserId, targetProfileId); }
  async createProfile(userId: string, accountAgeYears: number | null, input: Parameters<VoiceRepository['createProfile']>[2]) {
    return createVoiceProfile(this.store, userId, accountAgeYears, input);
  }
  async updateProfile(userId: string, input: Parameters<VoiceRepository['updateProfile']>[1]) {
    return updateVoiceProfile(this.store, userId, input);
  }
  async submitCorrectionRequest(userId: string, input: Parameters<VoiceRepository['submitCorrectionRequest']>[1]) {
    const prof = this.store.requireProfile(userId);
    const k = `${prof.id}:${input.idempotencyKey}`;
    const existing = this.store.corrections.get(k);
    if (existing) return existing;
    const rec = { id: randomUUID(), status: 'PENDING' };
    this.store.corrections.set(k, rec);
    return rec;
  }
  async adminSuspendProfile(targetProfileId: string, suspended: boolean, reason: string) {
    const prof = this.store.profilesById.get(targetProfileId);
    if (!prof) throw new VoiceError(404, 'VOICE_PROFILE_NOT_FOUND', 'Voice profile not found.');
    prof.suspendedAtMs = suspended ? this.store.now() : null;
    prof.suspendedReason = suspended ? reason : null;
    if (suspended) {
      for (const room of this.store.rooms.values()) {
        for (const st of room.seats.values()) {
          if (st.occupantProfileId === prof.id) { st.occupantProfileId = null; st.micOn = false; }
        }
        const m = room.members.get(prof.id);
        if (m) m.active = false;
      }
    }
    return { profileId: prof.id, suspended };
  }

  async listLobbyRooms(userId: string, query: Parameters<VoiceRepository['listLobbyRooms']>[1]) {
    return listLobbyVoiceRooms(this.store, userId, query);
  }
  async getRankings(userId: string, query: Parameters<VoiceRepository['getRankings']>[1]) {
    return getVoiceRankings(this.store, userId, query);
  }
  async createRoom(userId: string, input: Parameters<VoiceRepository['createRoom']>[1]) {
    return createVoiceRoom(this.store, userId, input);
  }
  async getRoom(userId: string, roomId: string) {
    const prof = this.store.requireProfile(userId);
    const room = this.store.rooms.get(roomId);
    if (!room) throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    if (room.bans.has(prof.id)) throw new VoiceError(403, 'VOICE_ROOM_BANNED', 'You were removed from this room.');
    return this.store.toRoomDetail(room, prof.id);
  }
  async joinRoom(userId: string, roomId: string, passcode?: string) {
    return joinVoiceRoom(this.store, userId, roomId, passcode);
  }
  async leaveRoom(userId: string, roomId: string, endForAll = false) {
    return leaveVoiceRoom(this.store, userId, roomId, endForAll);
  }
  async markDisconnected(userId: string, roomId: string): Promise<VoiceRoomDetailDto | null> {
    const pid = this.store.profileIdByUserId.get(userId);
    const room = this.store.rooms.get(roomId);
    if (!pid || !room || room.status !== 'ACTIVE') return null;
    const nowMs = this.store.now();
    for (const st of room.seats.values()) {
      if (st.occupantProfileId === pid) {
        st.disconnectedAtMs = nowMs;
        st.micOn = false;
      }
    }
    return this.store.toRoomDetail(room, pid);
  }
  async updateRoom(userId: string, roomId: string, input: Parameters<VoiceRepository['updateRoom']>[2]) {
    return updateVoiceRoom(this.store, userId, roomId, input);
  }
  async seatAction(userId: string, roomId: string, input: Parameters<VoiceRepository['seatAction']>[2]) {
    return performSeatAction(this.store, userId, roomId, input);
  }
  async gameAction(userId: string, roomId: string, input: VoiceGameActionInput) {
    const actor = this.store.requireProfile(userId);
    const room = this.store.rooms.get(roomId);
    if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    if (!room.members.get(actor.id)?.active) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room first.');
    const nowMs = this.store.now();
    const activeMembers = [...room.members.values()]
      .filter((m) => m.active)
      .map((m) => {
        const p = this.store.profilesById.get(m.profileId)!;
        return { profileId: p.id, displayName: p.displayName, voiceHandle: p.voiceHandle, level: computeVoiceLevel(p.popularity).level };
      });
    const res = applyVoiceGameAction({
      state: room.gameState,
      ownerProfileId: room.ownerProfileId,
      actor: { profileId: actor.id, displayName: actor.displayName, voiceHandle: actor.voiceHandle, level: computeVoiceLevel(actor.popularity).level },
      activeMembers,
      action: input,
      nowMs,
    });
    room.gameState = res.next;
    if (res.clearLoungeSeats) {
      for (const st of room.seats.values()) {
        st.occupantProfileId = null;
        st.micOn = false;
        st.disconnectedAtMs = null;
      }
    }
    room.lastActivityAtMs = nowMs;
    const systemMessage = res.systemMessageText ? pushSystemMsg(room, res.systemMessageText, 'SYSTEM', null, nowMs) : null;
    return { room: this.store.toRoomDetail(room, actor.id), systemMessage };
  }
  async isUserAuthorizedForRoomSocket(userId: string, roomId?: string) {
    if (this.store.ageDenials.has(userId)) return { allowed: false, code: 'VOICE_ROOMS_UNDER_18_LOCKED' };
    const pid = this.store.profileIdByUserId.get(userId);
    const prof = pid ? this.store.profilesById.get(pid) : undefined;
    if (!prof) return { allowed: false, code: 'VOICE_PROFILE_REQUIRED' };
    if (prof.suspendedAtMs !== null) return { allowed: false, code: 'VOICE_PROFILE_SUSPENDED' };
    if (!roomId) return { allowed: true, profileId: prof.id };
    const room = this.store.rooms.get(roomId);
    if (!room || room.status !== 'ACTIVE') return { allowed: false, code: 'VOICE_ROOM_NOT_FOUND' };
    if (room.bans.has(prof.id)) return { allowed: false, code: 'VOICE_ROOM_BANNED' };
    if (!room.members.get(prof.id)?.active) return { allowed: false, code: 'NOT_IN_ROOM' };
    return { allowed: true, profileId: prof.id };
  }

  async listChat(userId: string, roomId: string, limit = 60): Promise<{ items: VoiceChatMessageDto[] }> {
    const prof = this.store.requireProfile(userId);
    const room = this.store.rooms.get(roomId);
    if (!room) throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    const blocked = this.store.blocks.get(prof.id) ?? new Set<string>();
    const cutoff = room.chatClearedAtMs ?? 0;
    const filtered = room.messages
      .filter((m) => (m.kind === 'SYSTEM' && Boolean(m.meta?.rules)) || Date.parse(m.createdAt) >= cutoff)
      .filter((m) => !m.senderProfileId || !blocked.has(m.senderProfileId));
    return { items: filtered.slice(-limit) };
  }

  async sendChat(userId: string, roomId: string, body: string) {
    return sendVoiceRoomChat(this.store, userId, roomId, body);
  }

  async moderateRoom(userId: string, roomId: string, input: Parameters<VoiceRepository['moderateRoom']>[2]) {
    const actor = this.store.requireProfile(userId);
    const room = this.store.rooms.get(roomId);
    if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
    const actorMem = room.members.get(actor.id);
    const isOwner = room.ownerProfileId === actor.id;
    const isStaff = isOwner || actorMem?.role === 'MODERATOR';
    if (!isStaff) throw new VoiceError(403, 'VOICE_STAFF_ONLY', 'Host or moderator role required.');

    const nowMs = this.store.now();
    if (input.action === 'CLEAR_CHAT') {
      room.chatClearedAtMs = nowMs;
      const sys = pushSystemMsg(room, `${actor.displayName} cleared room chat.`, 'SYSTEM', null, nowMs);
      return { room: this.store.toRoomDetail(room, actor.id), systemMessage: sys };
    }
    if (input.action === 'SLOW_MODE') {
      room.slowModeSec = input.slowModeSec ?? 0;
      const sys = pushSystemMsg(room, room.slowModeSec > 0 ? `Slow mode set to ${room.slowModeSec}s.` : 'Slow mode turned off.', 'SYSTEM', null, nowMs);
      return { room: this.store.toRoomDetail(room, actor.id), systemMessage: sys };
    }

    if (!input.targetProfileId) throw new VoiceError(400, 'TARGET_REQUIRED', 'Choose a member.');
    if (input.targetProfileId === room.ownerProfileId) throw new VoiceError(403, 'CANNOT_MODERATE_OWNER', 'Cannot moderate the room owner.');
    const targetMem = room.members.get(input.targetProfileId);
    const targetProf = this.store.profilesById.get(input.targetProfileId);
    if (!targetProf) throw new VoiceError(404, 'VOICE_PROFILE_NOT_FOUND', 'Member not found.');

    if (input.action === 'PROMOTE_MOD' || input.action === 'DEMOTE_MOD') {
      if (!isOwner) throw new VoiceError(403, 'OWNER_ONLY', 'Only the room owner can manage moderators.');
      if (!targetMem) throw new VoiceError(404, 'MEMBER_NOT_FOUND', 'Member is not in this room.');
      targetMem.role = input.action === 'PROMOTE_MOD' ? 'MODERATOR' : 'LISTENER';
      const sys = pushSystemMsg(
        room,
        input.action === 'PROMOTE_MOD' ? `${targetProf.displayName} is now a Moderator.` : `${targetProf.displayName} is no longer a Moderator.`,
        'SYSTEM',
        null,
        nowMs,
      );
      return { room: this.store.toRoomDetail(room, actor.id), systemMessage: sys, affectedProfileId: targetProf.id };
    }

    if (input.action === 'KICK' || input.action === 'BAN') {
      if (targetMem?.role === 'MODERATOR' && !isOwner) {
        throw new VoiceError(403, 'OWNER_ONLY', 'Moderators cannot kick other moderators.');
      }
      if (targetMem) { targetMem.active = false; targetMem.seatRequestedIdx = null; targetMem.invitedSeatIdx = null; }
      for (const st of room.seats.values()) {
        if (st.occupantProfileId === targetProf.id) { st.occupantProfileId = null; st.micOn = false; st.disconnectedAtMs = null; }
      }
      if (room.gameState?.active) {
        room.gameState = removePlayerFromGame(room.gameState, targetProf.id, room.ownerProfileId, nowMs).next;
      }
      if (input.action === 'BAN') room.bans.add(targetProf.id);
      const sys = pushSystemMsg(
        room,
        input.action === 'BAN' ? `${targetProf.displayName} was banned from the room.` : `${targetProf.displayName} was removed from the room.`,
        'SYSTEM',
        null,
        nowMs,
      );
      return { room: this.store.toRoomDetail(room, actor.id), systemMessage: sys, affectedProfileId: targetProf.id };
    }

    throw new VoiceError(400, 'INVALID_MOD_ACTION', 'Unknown moderation action.');
  }

  async setBlock(userId: string, targetProfileId: string, blocked: boolean) {
    const actor = this.store.requireProfile(userId);
    if (actor.id === targetProfileId) throw new VoiceError(400, 'CANNOT_BLOCK_SELF', 'Cannot block yourself.');
    const set = this.store.blocks.get(actor.id) ?? new Set<string>();
    if (blocked) set.add(targetProfileId);
    else set.delete(targetProfileId);
    this.store.blocks.set(actor.id, set);
    return { blockedProfileIds: [...set] };
  }

  async setFollowHost(userId: string, targetProfileId: string, following: boolean) {
    const actor = this.store.requireProfile(userId);
    if (actor.id === targetProfileId) throw new VoiceError(400, 'CANNOT_FOLLOW_SELF', 'Cannot follow yourself.');
    const set = this.store.follows.get(actor.id) ?? new Set<string>();
    if (following) set.add(targetProfileId);
    else set.delete(targetProfileId);
    this.store.follows.set(actor.id, set);
    return { followingProfileIds: [...set] };
  }

  async createReport(userId: string, input: Parameters<VoiceRepository['createReport']>[1]) {
    const actor = this.store.requireProfile(userId);
    const k = `${actor.id}:${input.idempotencyKey}`;
    const existing = this.store.reports.get(k);
    if (existing) return existing;
    const rec = { id: randomUUID(), status: 'OPEN' };
    this.store.reports.set(k, rec);
    return rec;
  }

  async sendGift(userId: string, roomId: string, input: Parameters<VoiceRepository['sendGift']>[2]) {
    return sendVoiceGift(this.store, userId, roomId, input);
  }
  async getMissions(userId: string) { return getVoiceMissions(this.store, userId); }
  async claimReward(userId: string, input: Parameters<VoiceRepository['claimReward']>[1]) {
    return claimVoiceReward(this.store, userId, input);
  }
  async recordPresenceHeartbeat(userId: string, input: Parameters<VoiceRepository['recordPresenceHeartbeat']>[1]) {
    return recordVoicePresenceHeartbeat(this.store, userId, input);
  }
  async listLedger(userId: string, cursor?: string, limit = 25) { return listVoiceLedger(this.store, userId, cursor, limit); }
  async listGiftHistory(userId: string, direction: 'ALL' | 'SENT' | 'RECEIVED', cursor?: string, limit = 25) {
    return listVoiceGiftHistory(this.store, userId, direction, cursor, limit);
  }
  async proposeBond(userId: string, input: Parameters<VoiceRepository['proposeBond']>[1]) {
    return proposeVoiceBond(this.store, userId, input);
  }
  async respondBond(userId: string, bondId: string, action: 'ACCEPT' | 'DECLINE' | 'UNBIND') {
    return respondVoiceBond(this.store, userId, bondId, action);
  }

  async sweepExpiredSeatsAndIdleRooms(): Promise<{ releasedSeats: number; endedRooms: number }> {
    const nowMs = this.store.now();
    const graceMs = this.economyConfig.seatDisconnectGraceSeconds * 1000;
    const idleMs = this.economyConfig.roomIdleCleanupMinutes * 60_000;
    let releasedSeats = 0;
    let endedRooms = 0;
    for (const room of this.store.rooms.values()) {
      if (room.status !== 'ACTIVE') continue;
      for (const st of room.seats.values()) {
        if (st.occupantProfileId && st.disconnectedAtMs !== null && nowMs - st.disconnectedAtMs >= graceMs) {
          st.occupantProfileId = null;
          st.micOn = false;
          st.mutedByHost = false;
          st.disconnectedAtMs = null;
          releasedSeats += 1;
        }
      }
      if (nowMs - room.lastActivityAtMs >= idleMs) {
        room.status = 'ENDED';
        endedRooms += 1;
      }
    }
    return { releasedSeats, endedRooms };
  }
}

export class UnavailableVoiceRepository extends MemoryVoiceRepository {
  override async ready(): Promise<boolean> { return false; }
}
