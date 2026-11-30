import { randomUUID } from 'node:crypto';
import {
  WATCH_INVITE_TTL_MS,
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_PARTICIPANTS,
  WATCH_MAX_QUEUE_ITEMS,
} from '@genx/shared-types';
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
  type WatchPartyMemberRecord,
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
import {
  moderateMemoryMember,
  mutateMemoryQueue,
  postMemoryChat,
  sweepMemoryInactiveRooms,
  syncMemoryPlayback,
  updateMemoryMediaState,
  updateMemorySettings,
} from './memory-mutations.js';
import { normalizeWatchSource, sanitizeWatchText } from './sanitize.js';

/** Full-fidelity in-memory WatchRepository for unit/integration tests and isolated local verification. */
export class MemoryWatchRepository implements WatchRepository {
  private readonly parties = new Map<string, WatchPartyRecord>();
  private readonly members = new Map<string, WatchPartyMemberRecord[]>();
  private readonly invites = new Map<string, WatchPartyInviteRecord>();
  private readonly bans = new Map<string, Set<string>>();
  private readonly chats = new Map<string, WatchPartyChatRecord[]>();
  private readonly ops = new Map<string, string>();
  private readonly chatOps = new Map<string, WatchPartyChatRecord>();

  constructor(private readonly nowMs: () => number = () => Date.now()) {}

  async isReady(): Promise<boolean> { return true; }

  private toState(partyId: string, includeInvites = false): WatchPartyState {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    const activeMembers = (this.members.get(partyId) ?? []).filter((m) => m.active);
    const pendingInvites = includeInvites
      ? [...this.invites.values()].filter((i) => i.partyId === partyId && i.status === 'PENDING')
      : undefined;
    return {
      ...p,
      effectivePositionMs: computeEffectivePositionMs(p, this.nowMs()),
      serverNowMs: this.nowMs(),
      memberCount: activeMembers.length,
      activeCameraCount: activeMembers.filter((m) => m.camEnabled).length,
      activeMicCount: activeMembers.filter((m) => m.micEnabled).length,
      members: activeMembers.map((m) => ({ ...m })),
      ...(pendingInvites ? { pendingInvites } : {}),
      limits: {
        maxParticipants: WATCH_MAX_PARTICIPANTS,
        maxActiveCameras: WATCH_MAX_ACTIVE_CAMERAS,
        maxActiveMics: WATCH_MAX_ACTIVE_MICS,
        maxQueueItems: WATCH_MAX_QUEUE_ITEMS,
      },
    };
  }

  private ensureAccess(viewerId: string, partyId: string, allowInvite: boolean): { isHost: boolean } {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    if (this.bans.get(partyId)?.has(viewerId)) throw new PartyBannedError();
    const member = (this.members.get(partyId) ?? []).find((m) => m.userId === viewerId && m.active);
    if (p.hostId === viewerId || member) return { isHost: p.hostId === viewerId };
    if (allowInvite) {
      const inv = [...this.invites.values()].find(
        (i) => i.partyId === partyId && i.inviteeId === viewerId && (i.status === 'PENDING' || i.status === 'ACCEPTED') && i.expiresAt.getTime() > this.nowMs(),
      );
      if (inv) return { isHost: false };
    }
    throw new PartyInviteRequiredError();
  }

  async createParty(hostId: string, input: CreateWatchPartyInput): Promise<WatchPartyState> {
    const opKey = `${hostId}:${input.idempotencyKey}`;
    const existingId = this.ops.get(opKey);
    if (existingId) return this.toState(existingId, true);

    let norm: { sourceUrl: string; videoId: string | null };
    try { norm = normalizeWatchSource(input.sourceType, input.sourceUrl); } catch { throw new InvalidWatchSourceError(); }

    const id = randomUUID();
    const now = new Date(this.nowMs());
    this.parties.set(id, {
      id,
      hostId,
      title: sanitizeWatchText(input.title, 140) || 'Watch Together',
      videoTitle: sanitizeWatchText(input.videoTitle ?? input.title, 160) || 'YouTube Video',
      sourceType: input.sourceType,
      sourceUrl: norm.sourceUrl,
      videoId: norm.videoId,
      isPrivate: true,
      roomState: 'ACTIVE',
      controlPolicy: input.controlPolicy,
      locked: false,
      theme: input.theme,
      livekitRoomName: `genx-watch-${id}`,
      queue: [],
      status: 'PAUSED',
      positionMs: 0,
      playbackRate: 1,
      serverTimestampMs: now.getTime(),
      version: 1,
      lastActivityAt: now,
      endedAt: null,
      createdAt: now,
    });
    const short = `user_${hostId.slice(0, 6)}`;
    this.members.set(id, [{
      userId: hostId,
      role: 'HOST',
      username: input.hostUsername || short,
      displayName: input.hostDisplayName || input.hostUsername || short,
      avatarUrl: input.hostAvatarUrl ?? null,
      micEnabled: false,
      camEnabled: false,
      active: true,
      joinedAt: now,
    }]);
    this.chats.set(id, []);
    this.bans.set(id, new Set());
    this.ops.set(opKey, id);
    return this.toState(id, true);
  }

  async listParties(viewerId: string, _cursor: string | undefined, limit: number): Promise<WatchPartyPage> {
    const now = this.nowMs();
    const items = [...this.parties.values()]
      .filter((p) => {
        if (p.roomState !== 'ACTIVE') return false;
        if (this.bans.get(p.id)?.has(viewerId)) return false;
        const isMember = (this.members.get(p.id) ?? []).some((m) => m.userId === viewerId && m.active);
        const hasInv = [...this.invites.values()].some((i) => i.partyId === p.id && i.inviteeId === viewerId && i.status === 'PENDING' && i.expiresAt.getTime() > now);
        return isMember || hasInv;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map((p) => {
        const myInv = [...this.invites.values()].find((i) => i.partyId === p.id && i.inviteeId === viewerId);
        return {
          ...p,
          effectivePositionMs: computeEffectivePositionMs(p, now),
          memberCount: (this.members.get(p.id) ?? []).filter((m) => m.active).length,
          myInviteId: myInv?.id ?? null,
          myInviteStatus: myInv?.status ?? null,
          limits: { maxParticipants: WATCH_MAX_PARTICIPANTS, maxActiveCameras: WATCH_MAX_ACTIVE_CAMERAS, maxActiveMics: WATCH_MAX_ACTIVE_MICS, maxQueueItems: WATCH_MAX_QUEUE_ITEMS },
        };
      });
    return { items };
  }

  async getParty(viewerId: string, partyId: string): Promise<WatchPartyState | null> {
    if (!this.parties.has(partyId)) return null;
    const { isHost } = this.ensureAccess(viewerId, partyId, true);
    return this.toState(partyId, isHost);
  }

  async createInvites(inviterId: string, partyId: string, recipientIds: string[]): Promise<{ party: WatchPartyState; invites: WatchPartyInviteRecord[] }> {
    const { isHost } = this.ensureAccess(inviterId, partyId, false);
    if (!isHost) throw new PartyHostOnlyError();
    const p = this.parties.get(partyId)!;
    if (p.roomState !== 'ACTIVE') throw new PartyEndedError();

    const now = new Date(this.nowMs());
    const expiresAt = new Date(this.nowMs() + WATCH_INVITE_TTL_MS);
    const out: WatchPartyInviteRecord[] = [];
    for (const inviteeId of [...new Set(recipientIds.filter((id) => id !== inviterId))]) {
      if (this.bans.get(partyId)?.has(inviteeId)) continue;
      const existing = [...this.invites.values()].find((i) => i.partyId === partyId && i.inviteeId === inviteeId);
      const rec: WatchPartyInviteRecord = existing
        ? { ...existing, inviterId, status: 'PENDING', expiresAt, respondedAt: null }
        : { id: randomUUID(), partyId, inviterId, inviteeId, status: 'PENDING', dmConversationId: null, dmMessageId: null, notificationId: null, expiresAt, respondedAt: null, createdAt: now };
      this.invites.set(rec.id, rec);
      out.push({ ...rec });
    }
    return { party: this.toState(partyId, true), invites: out };
  }

  async attachInviteDeliveryRefs(inviteId: string, refs: { dmConversationId?: string; dmMessageId?: string; notificationId?: string }): Promise<void> {
    const inv = this.invites.get(inviteId);
    if (!inv) return;
    if (refs.dmConversationId) inv.dmConversationId = refs.dmConversationId;
    if (refs.dmMessageId) inv.dmMessageId = refs.dmMessageId;
    if (refs.notificationId) inv.notificationId = refs.notificationId;
  }

  async getInvite(viewerId: string, inviteId: string): Promise<{ invite: WatchPartyInviteRecord; party: WatchPartyRecord } | null> {
    const inv = this.invites.get(inviteId);
    if (!inv || (inv.inviteeId !== viewerId && inv.inviterId !== viewerId)) return null;
    const p = this.parties.get(inv.partyId);
    return p ? { invite: { ...inv }, party: { ...p } } : null;
  }

  async respondInvite(userId: string, inviteId: string, input: WatchRespondInviteInput): Promise<WatchInviteRespondResult> {
    const inv = this.invites.get(inviteId);
    if (!inv || inv.inviteeId !== userId) throw new InviteNotFoundError();
    const p = this.parties.get(inv.partyId);
    if (!p || p.roomState !== 'ACTIVE') {
      inv.status = 'ROOM_ENDED';
      inv.respondedAt = new Date(this.nowMs());
      throw new InviteExpiredError('This watch room has ended');
    }
    if (inv.expiresAt.getTime() <= this.nowMs()) {
      inv.status = 'EXPIRED';
      inv.respondedAt = new Date(this.nowMs());
      throw new InviteExpiredError('This invite has expired');
    }
    if (input.action === 'IGNORE') {
      inv.status = 'IGNORED';
      inv.respondedAt = new Date(this.nowMs());
      return { invite: { ...inv }, party: null };
    }
    const party = await this.joinParty(userId, inv.partyId, {
      inviteId,
      ...(input.username ? { username: input.username } : {}),
      ...(input.displayName ? { displayName: input.displayName } : {}),
      ...(input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {}),
    });
    inv.status = 'ACCEPTED';
    inv.respondedAt = new Date(this.nowMs());
    return { invite: { ...inv }, party };
  }

  async joinParty(userId: string, partyId: string, input?: WatchJoinInput): Promise<WatchPartyState> {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    if (p.roomState !== 'ACTIVE') throw new PartyEndedError();
    if (this.bans.get(partyId)?.has(userId)) throw new PartyBannedError();

    const list = this.members.get(partyId) ?? [];
    const existing = list.find((m) => m.userId === userId);
    if (!existing?.active && p.hostId !== userId) {
      if (p.locked) throw new PartyLockedError();
      const inv = [...this.invites.values()].find((i) => i.partyId === partyId && i.inviteeId === userId);
      if (!inv || (input?.inviteId && inv.id !== input.inviteId)) throw new PartyInviteRequiredError();
      if (inv.status === 'IGNORED' || inv.status === 'EXPIRED' || inv.status === 'ROOM_ENDED' || inv.expiresAt.getTime() <= this.nowMs()) {
        throw new InviteExpiredError();
      }
      if (list.filter((m) => m.active).length >= WATCH_MAX_PARTICIPANTS) throw new PartyFullError();
      inv.status = 'ACCEPTED';
      inv.respondedAt = new Date(this.nowMs());
    }

    const short = `user_${userId.slice(0, 6)}`;
    if (existing) {
      existing.active = true;
      if (input?.username) existing.username = input.username;
      if (input?.displayName) existing.displayName = input.displayName;
      if (input?.avatarUrl !== undefined) existing.avatarUrl = input.avatarUrl;
    } else {
      list.push({
        userId,
        role: p.hostId === userId ? 'HOST' : 'GUEST',
        username: input?.username || short,
        displayName: input?.displayName || input?.username || short,
        avatarUrl: input?.avatarUrl ?? null,
        micEnabled: false,
        camEnabled: false,
        active: true,
        joinedAt: new Date(this.nowMs()),
      });
    }
    p.lastActivityAt = new Date(this.nowMs());
    return this.toState(partyId, p.hostId === userId);
  }

  async leaveParty(userId: string, partyId: string, endRoomForAll = false): Promise<WatchLeaveResult> {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    const list = this.members.get(partyId) ?? [];
    const target = list.find((m) => m.userId === userId);
    if (target) { target.active = false; target.micEnabled = false; target.camEnabled = false; }

    const remaining = list.filter((m) => m.active);
    const isHost = p.hostId === userId;
    const shouldEnd = (endRoomForAll && isHost) || remaining.length === 0;
    const now = new Date(this.nowMs());
    let newHostId: string | null = null;
    const expiredInvites: WatchPartyInviteRecord[] = [];

    if (shouldEnd) {
      for (const m of list) { m.active = false; m.micEnabled = false; m.camEnabled = false; }
      p.roomState = 'ENDED';
      p.status = 'PAUSED';
      p.endedAt = now;
      for (const inv of this.invites.values()) {
        if (inv.partyId === partyId && (inv.status === 'PENDING' || inv.status === 'ACCEPTED')) {
          inv.status = 'ROOM_ENDED';
          inv.respondedAt = now;
          expiredInvites.push({ ...inv });
        }
      }
    } else if (isHost && remaining[0]) {
      newHostId = remaining[0].userId;
      p.hostId = newHostId;
      remaining[0].role = 'HOST';
    }
    return { party: this.toState(partyId, false), roomEnded: shouldEnd, newHostId, expiredInvites };
  }

  async syncPlayback(actorId: string, partyId: string, input: WatchPartySyncInput): Promise<WatchPartyState> {
    const { isHost } = this.ensureAccess(actorId, partyId, false);
    return syncMemoryPlayback(this.stores(), actorId, isHost, partyId, input);
  }

  async updateSettings(hostId: string, partyId: string, input: WatchSettingsInput): Promise<WatchPartyState> {
    const { isHost } = this.ensureAccess(hostId, partyId, false);
    if (!isHost) throw new PartyHostOnlyError();
    return updateMemorySettings(this.stores(), partyId, input);
  }

  private stores() {
    return {
      parties: this.parties,
      members: this.members,
      invites: this.invites,
      bans: this.bans,
      chats: this.chats,
      ops: this.ops,
      chatOps: this.chatOps,
      nowMs: this.nowMs,
      toState: this.toState.bind(this),
    };
  }

  async mutateQueue(actorId: string, partyId: string, input: WatchQueueMutationInput): Promise<WatchPartyState> {
    const { isHost } = this.ensureAccess(actorId, partyId, false);
    return mutateMemoryQueue(this.stores(), actorId, isHost, partyId, input);
  }

  async moderateMember(hostId: string, partyId: string, input: WatchModerationInput): Promise<{ party: WatchPartyState; systemMessage: WatchPartyChatRecord | null }> {
    const { isHost } = this.ensureAccess(hostId, partyId, false);
    if (!isHost) throw new PartyHostOnlyError();
    return moderateMemoryMember(this.stores(), hostId, partyId, input);
  }

  async updateMediaState(userId: string, partyId: string, input: { micEnabled: boolean; camEnabled: boolean }): Promise<WatchPartyState> {
    const { isHost } = this.ensureAccess(userId, partyId, false);
    return updateMemoryMediaState(this.stores(), userId, isHost, partyId, input);
  }

  async postChat(senderId: string, partyId: string, input: WatchPostChatInput): Promise<WatchPartyChatRecord> {
    this.ensureAccess(senderId, partyId, false);
    return postMemoryChat(this.stores(), senderId, partyId, input);
  }

  async listChat(viewerId: string, partyId: string, _cursor: string | undefined, limit: number): Promise<WatchChatPage> {
    this.ensureAccess(viewerId, partyId, false);
    return { items: (this.chats.get(partyId) ?? []).slice(0, limit) };
  }

  async sweepInactiveRooms(): Promise<{ endedPartyIds: string[]; expiredInvites: WatchPartyInviteRecord[] }> {
    return sweepMemoryInactiveRooms(this.stores());
  }
}
