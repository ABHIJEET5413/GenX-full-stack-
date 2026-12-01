import { randomUUID } from 'node:crypto';
import {
  WATCH_MAX_ACTIVE_CAMERAS,
  WATCH_MAX_ACTIVE_MICS,
  WATCH_MAX_PARTICIPANTS,
  WATCH_MAX_QUEUE_ITEMS,
  type WatchEffectKind,
} from '@genx/shared-types';
import {
  computeEffectivePositionMs,
  InvalidWatchSourceError,
  InviteExpiredError,
  PartyAccountTooNewError,
  PartyBannedError,
  PartyEndedError,
  PartyFriendsOnlyError,
  PartyFullError,
  PartyInviteRequiredError,
  PartyLockedError,
  PartyNotFoundError,
  PartyPublicLimitError,
  PartyViewOnlyError,
  type CreateWatchPartyInput,
  type WatchChatPage,
  type WatchEffectBroadcast,
  type WatchInviteRespondResult,
  type WatchJoinInput,
  type WatchLeaveResult,
  type WatchLobbyResponse,
  type WatchModerationInput,
  type WatchModerationResult,
  type WatchPartyChatRecord,
  type WatchPartyInviteRecord,
  type WatchPartyMemberRecord,
  type WatchPartyPage,
  type WatchPartyRecord,
  type WatchPartyState,
  type WatchPartySyncInput,
  type WatchPostChatInput,
  type WatchPublicQuery,
  type WatchQueueMutationInput,
  type WatchRepository,
  type WatchRespondInviteInput,
  type WatchSettingsInput,
  type WatchSettingsResult,
  type WatchViewerContext,
} from './repository.js';
import { postMemoryChat, sweepMemoryInactiveRooms, syncMemoryPlayback, triggerMemoryEffect, updateMemoryMediaState } from './memory-chat-media.js';
import { getMemoryLobby, listMemoryPublicParties, toMemorySummary } from './memory-discovery.js';
import { createMemoryInvites, getMemoryInvite, respondMemoryInvite } from './memory-invites.js';
import { moderateMemoryMember, mutateMemoryQueue, updateMemorySettings } from './memory-mutations.js';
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
  private readonly lastChatAt = new Map<string, number>();
  private readonly skipVotes = new Map<string, Set<string>>();

  constructor(
    private readonly nowMs: () => number = () => Date.now(),
    private readonly publicMinAccountAgeMs: number = Number(process.env.WATCH_PUBLIC_MIN_ACCOUNT_AGE_MS ?? '0') || 0,
  ) {}

  async isReady(): Promise<boolean> { return true; }

  private toState(partyId: string, includeHostMeta = false): WatchPartyState {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    const activeMembers = (this.members.get(partyId) ?? []).filter((m) => m.active);
    const pendingInvites = includeHostMeta
      ? [...this.invites.values()].filter((i) => i.partyId === partyId && i.status === 'PENDING')
      : undefined;
    return {
      ...p,
      shareCode: includeHostMeta ? p.shareCode : null,
      effectivePositionMs: computeEffectivePositionMs(p, this.nowMs()),
      serverNowMs: this.nowMs(),
      memberCount: activeMembers.length,
      activeCameraCount: activeMembers.filter((m) => m.camEnabled).length,
      activeMicCount: activeMembers.filter((m) => m.micEnabled).length,
      skipVoteCount: this.skipVotes.get(partyId)?.size ?? 0,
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

  private ensureAccess(
    viewerId: string,
    partyId: string,
    allowJoinCheck: boolean,
    ctx?: WatchViewerContext,
    shareCode?: string,
  ): { isHost: boolean; role: 'HOST' | 'MODERATOR' | 'GUEST'; isViewOnly: boolean } {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    if (this.bans.get(partyId)?.has(viewerId)) throw new PartyBannedError();
    if (ctx?.blockedUserIds?.includes(p.hostId)) throw new PartyBannedError();

    const member = (this.members.get(partyId) ?? []).find((m) => m.userId === viewerId && m.active);
    if (p.hostId === viewerId) return { isHost: true, role: 'HOST', isViewOnly: false };
    if (member) return { isHost: false, role: member.role, isViewOnly: member.isViewOnly };

    if (!allowJoinCheck) throw new PartyInviteRequiredError();
    if (ctx?.isAnonymous) {
      if (p.privacy === 'PUBLIC' && !p.locked) return { isHost: false, role: 'GUEST', isViewOnly: true };
      throw new PartyViewOnlyError();
    }
    if (p.privacy === 'PUBLIC') return { isHost: false, role: 'GUEST', isViewOnly: false };
    if (shareCode && p.shareCode && shareCode === p.shareCode && p.privacy === 'PRIVATE') {
      return { isHost: false, role: 'GUEST', isViewOnly: false };
    }
    const inv = [...this.invites.values()].find(
      (i) => i.partyId === partyId && i.inviteeId === viewerId && (i.status === 'PENDING' || i.status === 'ACCEPTED') && i.expiresAt.getTime() > this.nowMs(),
    );
    if (inv) return { isHost: false, role: 'GUEST', isViewOnly: false };
    if (p.privacy === 'FRIENDS') {
      if (ctx?.friendHostIds?.includes(p.hostId)) return { isHost: false, role: 'GUEST', isViewOnly: false };
      throw new PartyFriendsOnlyError();
    }
    throw new PartyInviteRequiredError();
  }

  async createParty(hostId: string, input: CreateWatchPartyInput, ctx?: WatchViewerContext): Promise<WatchPartyState> {
    if (ctx?.isAnonymous) throw new PartyViewOnlyError();
    const opKey = `${hostId}:${input.idempotencyKey}`;
    const existingId = this.ops.get(opKey);
    if (existingId) return this.toState(existingId, true);

    if (input.privacy === 'PUBLIC') {
      if (this.publicMinAccountAgeMs > 0 && ctx?.accountCreatedAtMs && this.nowMs() - ctx.accountCreatedAtMs < this.publicMinAccountAgeMs) {
        throw new PartyAccountTooNewError();
      }
      const alreadyPublic = [...this.parties.values()].some(
        (p) => p.hostId === hostId && p.roomState === 'ACTIVE' && p.privacy === 'PUBLIC',
      );
      if (alreadyPublic) throw new PartyPublicLimitError();
    }

    let norm: { sourceUrl: string; videoId: string | null };
    try { norm = normalizeWatchSource(input.sourceType, input.sourceUrl); } catch { throw new InvalidWatchSourceError(); }

    const id = randomUUID();
    const now = new Date(this.nowMs());
    const privacy = input.privacy ?? 'PRIVATE';
    const voicePolicy = input.voicePolicy ?? (privacy === 'PUBLIC' ? 'STAGE_APPROVAL' : 'OPEN');
    this.parties.set(id, {
      id,
      hostId,
      title: sanitizeWatchText(input.title, 140) || 'Watch Together',
      videoTitle: sanitizeWatchText(input.videoTitle ?? input.title, 160) || 'YouTube Video',
      sourceType: input.sourceType,
      sourceUrl: norm.sourceUrl,
      videoId: norm.videoId,
      isPrivate: privacy === 'PRIVATE',
      privacy,
      roomState: 'ACTIVE',
      controlPolicy: input.controlPolicy,
      voicePolicy,
      locked: false,
      slowModeSec: input.slowModeSec ?? 0,
      chatFilterEnabled: input.chatFilterEnabled ?? true,
      theme: input.theme,
      tags: (input.tags ?? []).map((t) => sanitizeWatchText(t, 24)).filter(Boolean).slice(0, 4),
      language: sanitizeWatchText(input.language ?? 'en', 16) || 'en',
      shareCode: null,
      activeMemberCount: 1,
      chatClearedAt: null,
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
      canSpeak: true,
      handRaised: false,
      isViewOnly: false,
      chatMutedUntil: null,
      active: true,
      joinedAt: now,
    }]);
    this.chats.set(id, []);
    this.bans.set(id, new Set());
    this.ops.set(opKey, id);
    return this.toState(id, true);
  }

  async listParties(viewerId: string, _cursor: string | undefined, limit: number, ctx?: WatchViewerContext): Promise<WatchPartyPage> {
    const now = this.nowMs();
    const blocked = new Set(ctx?.blockedUserIds ?? []);
    const items = [...this.parties.values()]
      .filter((p) => {
        if (p.roomState !== 'ACTIVE') return false;
        if (this.bans.get(p.id)?.has(viewerId) || blocked.has(p.hostId)) return false;
        const isMember = (this.members.get(p.id) ?? []).some((m) => m.userId === viewerId && m.active);
        const hasInv = [...this.invites.values()].some((i) => i.partyId === p.id && i.inviteeId === viewerId && i.status === 'PENDING' && i.expiresAt.getTime() > now);
        return isMember || hasInv;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit)
      .map((p) => toMemorySummary(this.discoveryStores(), p, viewerId, [...this.invites.values()].find((i) => i.partyId === p.id && i.inviteeId === viewerId)));
    return { items };
  }

  async getLobby(viewerId: string, ctx?: WatchViewerContext): Promise<WatchLobbyResponse> {
    return getMemoryLobby(this.discoveryStores(), viewerId, ctx);
  }

  async listPublicParties(viewerId: string, query: WatchPublicQuery, ctx?: WatchViewerContext): Promise<WatchPartyPage> {
    return listMemoryPublicParties(this.discoveryStores(), viewerId, query, ctx);
  }

  async getParty(viewerId: string, partyId: string, ctx?: WatchViewerContext, shareCode?: string): Promise<WatchPartyState | null> {
    if (!this.parties.has(partyId)) return null;
    const { isHost, role } = this.ensureAccess(viewerId, partyId, true, ctx, shareCode);
    return this.toState(partyId, isHost || role === 'MODERATOR');
  }

  async createInvites(inviterId: string, partyId: string, recipientIds: string[]) {
    const { role } = this.ensureAccess(inviterId, partyId, false);
    return createMemoryInvites(this.stores(), inviterId, role, partyId, recipientIds);
  }

  async attachInviteDeliveryRefs(inviteId: string, refs: { dmConversationId?: string; dmMessageId?: string; notificationId?: string }): Promise<void> {
    const inv = this.invites.get(inviteId);
    if (!inv) return;
    if (refs.dmConversationId) inv.dmConversationId = refs.dmConversationId;
    if (refs.dmMessageId) inv.dmMessageId = refs.dmMessageId;
    if (refs.notificationId) inv.notificationId = refs.notificationId;
  }

  async getInvite(viewerId: string, inviteId: string) {
    return getMemoryInvite(this.stores(), viewerId, inviteId);
  }

  async respondInvite(userId: string, inviteId: string, input: WatchRespondInviteInput): Promise<WatchInviteRespondResult> {
    return respondMemoryInvite(this.stores(), this.joinParty.bind(this), userId, inviteId, input);
  }

  async joinParty(userId: string, partyId: string, input?: WatchJoinInput, ctx?: WatchViewerContext): Promise<WatchPartyState> {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    if (p.roomState !== 'ACTIVE') throw new PartyEndedError();
    if (this.bans.get(partyId)?.has(userId) || ctx?.blockedUserIds?.includes(p.hostId)) throw new PartyBannedError();

    const list = this.members.get(partyId) ?? [];
    const existing = list.find((m) => m.userId === userId);
    const isAnon = Boolean(ctx?.isAnonymous);
    if (isAnon && p.privacy !== 'PUBLIC') throw new PartyViewOnlyError();

    if (!existing?.active && p.hostId !== userId) {
      if (p.locked) throw new PartyLockedError();
      const inv = [...this.invites.values()].find((i) => i.partyId === partyId && i.inviteeId === userId);
      const validInv = inv && (!input?.inviteId || inv.id === input.inviteId) && inv.status !== 'IGNORED' && inv.status !== 'EXPIRED' && inv.status !== 'ROOM_ENDED' && inv.expiresAt.getTime() > this.nowMs();
      const validShare = Boolean(input?.shareCode && p.shareCode && input.shareCode === p.shareCode);
      if (p.privacy === 'PRIVATE' && !validInv && !validShare) {
        if (inv && (inv.status === 'IGNORED' || inv.status === 'EXPIRED' || inv.status === 'ROOM_ENDED' || inv.expiresAt.getTime() <= this.nowMs())) throw new InviteExpiredError();
        throw new PartyInviteRequiredError();
      }
      if (p.privacy === 'FRIENDS' && !ctx?.friendHostIds?.includes(p.hostId) && !validInv) throw new PartyFriendsOnlyError();
      if (list.filter((m) => m.active).length >= WATCH_MAX_PARTICIPANTS) throw new PartyFullError();
      if (validInv && inv) { inv.status = 'ACCEPTED'; inv.respondedAt = new Date(this.nowMs()); }
    }

    const short = `user_${userId.slice(0, 6)}`;
    if (existing) {
      existing.active = true;
      existing.isViewOnly = isAnon;
      if (input?.username) existing.username = input.username;
      if (input?.displayName) existing.displayName = input.displayName;
      if (input?.avatarUrl !== undefined) existing.avatarUrl = input.avatarUrl;
    } else {
      list.push({
        userId, role: p.hostId === userId ? 'HOST' : 'GUEST',
        username: input?.username || short, displayName: input?.displayName || input?.username || short,
        avatarUrl: input?.avatarUrl ?? null, micEnabled: false, camEnabled: false,
        canSpeak: p.hostId === userId || p.voicePolicy === 'OPEN', handRaised: false,
        isViewOnly: isAnon, chatMutedUntil: null, active: true, joinedAt: new Date(this.nowMs()),
      });
    }
    p.activeMemberCount = list.filter((m) => m.active).length;
    p.lastActivityAt = new Date(this.nowMs());
    return this.toState(partyId, p.hostId === userId || existing?.role === 'MODERATOR');
  }

  async leaveParty(userId: string, partyId: string, endRoomForAll = false): Promise<WatchLeaveResult> {
    const p = this.parties.get(partyId);
    if (!p) throw new PartyNotFoundError();
    const list = this.members.get(partyId) ?? [];
    const target = list.find((m) => m.userId === userId);
    if (target) { target.active = false; target.micEnabled = false; target.camEnabled = false; target.handRaised = false; }

    const remaining = list.filter((m) => m.active);
    const eligibleHosts = remaining.filter((m) => !m.isViewOnly);
    const isHost = p.hostId === userId;
    const shouldEnd = (endRoomForAll && isHost) || remaining.length === 0 || (isHost && eligibleHosts.length === 0);
    const now = new Date(this.nowMs());
    let newHostId: string | null = null;
    const expiredInvites: WatchPartyInviteRecord[] = [];

    if (shouldEnd) {
      for (const m of list) { m.active = false; m.micEnabled = false; m.camEnabled = false; }
      p.roomState = 'ENDED'; p.status = 'PAUSED'; p.endedAt = now; p.activeMemberCount = 0;
      for (const inv of this.invites.values()) {
        if (inv.partyId === partyId && (inv.status === 'PENDING' || inv.status === 'ACCEPTED')) {
          inv.status = 'ROOM_ENDED'; inv.respondedAt = now; expiredInvites.push({ ...inv });
        }
      }
    } else if (isHost) {
      const nextHost = eligibleHosts.find((m) => m.role === 'MODERATOR') ?? eligibleHosts[0]!;
      newHostId = nextHost.userId; p.hostId = newHostId; nextHost.role = 'HOST'; nextHost.canSpeak = true;
      p.activeMemberCount = remaining.length;
    } else {
      p.activeMemberCount = remaining.length;
    }
    return { party: this.toState(partyId, false), roomEnded: shouldEnd, newHostId, expiredInvites };
  }

  private discoveryStores() {
    return { parties: this.parties, members: this.members, invites: this.invites, bans: this.bans, nowMs: this.nowMs };
  }

  private stores() {
    return {
      parties: this.parties, members: this.members, invites: this.invites, bans: this.bans,
      chats: this.chats, ops: this.ops, chatOps: this.chatOps, lastChatAt: this.lastChatAt,
      skipVotes: this.skipVotes, nowMs: this.nowMs, toState: this.toState.bind(this),
    };
  }

  async syncPlayback(actorId: string, partyId: string, input: WatchPartySyncInput) {
    const { role, isViewOnly } = this.ensureAccess(actorId, partyId, false);
    return syncMemoryPlayback(this.stores(), actorId, role, isViewOnly, partyId, input);
  }
  async updateSettings(actorId: string, partyId: string, input: WatchSettingsInput, ctx?: WatchViewerContext): Promise<WatchSettingsResult> {
    const { role } = this.ensureAccess(actorId, partyId, false);
    return updateMemorySettings(this.stores(), actorId, role, partyId, input, ctx);
  }
  async mutateQueue(actorId: string, partyId: string, input: WatchQueueMutationInput) {
    const { role, isViewOnly } = this.ensureAccess(actorId, partyId, false);
    return mutateMemoryQueue(this.stores(), actorId, role, isViewOnly, partyId, input);
  }
  async moderateMember(actorId: string, partyId: string, input: WatchModerationInput): Promise<WatchModerationResult> {
    const { role } = this.ensureAccess(actorId, partyId, false);
    return moderateMemoryMember(this.stores(), actorId, role, partyId, input);
  }
  async updateMediaState(userId: string, partyId: string, input: { micEnabled: boolean; camEnabled: boolean }) {
    const { role } = this.ensureAccess(userId, partyId, false);
    return updateMemoryMediaState(this.stores(), userId, role, partyId, input);
  }
  async setHandRaised(userId: string, partyId: string, raised: boolean): Promise<WatchPartyState> {
    const { role, isViewOnly } = this.ensureAccess(userId, partyId, false);
    if (isViewOnly) throw new PartyViewOnlyError();
    const me = (this.members.get(partyId) ?? []).find((m) => m.userId === userId && m.active);
    if (me) me.handRaised = raised;
    return this.toState(partyId, role !== 'GUEST');
  }
  async triggerEffect(senderId: string, partyId: string, input: { command: WatchEffectKind; arg?: string | undefined; idempotencyKey: string; senderDisplayName?: string | undefined; senderUsername?: string | undefined }): Promise<WatchEffectBroadcast> {
    this.ensureAccess(senderId, partyId, false);
    return triggerMemoryEffect(this.stores(), senderId, partyId, input);
  }
  async postChat(senderId: string, partyId: string, input: WatchPostChatInput): Promise<WatchPartyChatRecord> {
    const { role } = this.ensureAccess(senderId, partyId, false);
    return postMemoryChat(this.stores(), senderId, role, partyId, input);
  }
  async listChat(viewerId: string, partyId: string, _cursor: string | undefined, limit: number, ctx?: WatchViewerContext): Promise<WatchChatPage> {
    this.ensureAccess(viewerId, partyId, true, ctx);
    const clearedAt = this.parties.get(partyId)?.chatClearedAt?.getTime() ?? 0;
    return { items: (this.chats.get(partyId) ?? []).filter((c) => c.createdAt.getTime() >= clearedAt).slice(0, limit) };
  }
  async sweepInactiveRooms() { return sweepMemoryInactiveRooms(this.stores()); }
}
