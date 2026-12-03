import {
  computeBondTier,
  computeVoiceLevel,
  computeVoiceLevelProgress,
  DEFAULT_VOICE_ECONOMY_CONFIG,
  findVoiceGift,
  VOICE_MISSIONS_CATALOG,
  type VoiceAvatarConfig,
  type VoiceEconomyConfig,
  type VoiceGender,
  type VoiceRoomBackgroundId,
  type VoiceRoomGameStateDto,
  type VoiceRoomPrivacy,
  type VoiceRoomType,
} from '@genx/shared-types';
import {
  VoiceError,
  type VoiceBondSummaryDto,
  type VoiceChatMessageDto,
  type VoicePublicProfileDto,
  type VoiceRoomDetailDto,
  type VoiceRoomSummaryDto,
  type VoiceSelfProfileDto,
} from './repository.js';
import { utcDayKey, utcWeekKey } from './sanitize.js';

export type StoredProfile = {
  id: string;
  userId: string;
  voiceHandle: string;
  displayName: string;
  avatarUrl: string | null;
  avatarConfig: VoiceAvatarConfig;
  bio: string;
  ageYears: number;
  gender: VoiceGender;
  coinBalance: number;
  popularity: number;
  level: number;
  dailyStreak: number;
  lastCheckinDate: string | null;
  lastHandleChangedAtMs: number | null;
  suspendedAtMs: number | null;
  suspendedReason: string | null;
  activeRoomId: string | null;
  lastActiveAtMs: number;
  createdAtMs: number;
};

export type StoredSeat = {
  seatIndex: number;
  genderRule: 'ANY' | 'MALE' | 'FEMALE';
  isHostSeat: boolean;
  isPartnerSeat: boolean;
  locked: boolean;
  mutedByHost: boolean;
  micOn: boolean;
  occupantProfileId: string | null;
  disconnectedAtMs: number | null;
};

export type StoredMember = {
  profileId: string;
  role: 'OWNER' | 'MODERATOR' | 'LISTENER';
  active: boolean;
  seatRequestedIdx: number | null;
  invitedSeatIdx: number | null;
  joinedAtMs: number;
  lastHeartbeatAtMs: number;
};

export type StoredRoom = {
  id: string;
  ownerProfileId: string;
  title: string;
  topic: string;
  roomType: VoiceRoomType;
  seatCount: number;
  partnerSeatEnabled: boolean;
  seatApprovalRequired: boolean;
  background: VoiceRoomBackgroundId;
  privacy: VoiceRoomPrivacy;
  passcodeHash: string | null;
  language: string;
  tags: string[];
  slowModeSec: number;
  status: 'ACTIVE' | 'ENDED';
  popularityScore: number;
  chatClearedAtMs: number | null;
  lastActivityAtMs: number;
  createdAtMs: number;
  seats: Map<number, StoredSeat>;
  members: Map<string, StoredMember>;
  bans: Set<string>;
  messages: VoiceChatMessageDto[];
  lastChatByProfile: Map<string, number>;
  hostDistinctListeners: Map<string, number>;
  gameState: VoiceRoomGameStateDto | null;
};

export type StoredLedger = {
  id: string;
  profileId: string;
  deltaCoins: number;
  balanceAfter: number;
  reason: string;
  refId: string | null;
  idempotencyKey: string;
  createdAtMs: number;
};

export type StoredGiftTx = {
  id: string;
  roomId: string;
  senderProfileId: string;
  recipientProfileId: string;
  giftId: string;
  quantity: number;
  totalCoins: number;
  popularityGained: number;
  comboCount: number;
  targetMode: 'SINGLE' | 'ALL_SEATED';
  idempotencyKey: string;
  createdAtMs: number;
};

export type StoredBond = {
  id: string;
  requesterId: string;
  recipientId: string;
  bondType: 'PARTNER' | 'BESTIE';
  status: 'PENDING' | 'ACTIVE' | 'DECLINED' | 'ENDED';
  affinityXp: number;
  roomId: string | null;
  createdAtMs: number;
  acceptedAtMs: number | null;
};

export class MemoryVoiceStore {
  readonly profilesById = new Map<string, StoredProfile>();
  readonly profileIdByUserId = new Map<string, string>();
  readonly profileIdByHandle = new Map<string, string>();
  readonly ageDenials = new Map<string, { declaredAge: number; deniedAtMs: number }>();
  readonly corrections = new Map<string, { id: string; status: string }>();
  readonly rooms = new Map<string, StoredRoom>();
  readonly roomIdByCreateIdem = new Map<string, string>();
  readonly ledger: StoredLedger[] = [];
  readonly ledgerByKey = new Map<string, StoredLedger>();
  readonly giftTxs: StoredGiftTx[] = [];
  readonly giftReceiptByKey = new Map<string, unknown>();
  readonly giftCombos = new Map<string, { count: number; lastAtMs: number }>();
  readonly rewardClaims = new Map<string, { coins: number; claimedAtMs: number }>();
  readonly missionProgress = new Map<string, number>();
  readonly activeSecondsByDay = new Map<string, number>();
  readonly distinctRoomsByWeek = new Map<string, Set<string>>();
  readonly recentRoomsByProfile = new Map<string, string[]>();
  readonly bonds = new Map<string, StoredBond>();
  readonly blocks = new Map<string, Set<string>>();
  readonly follows = new Map<string, Set<string>>();
  readonly reports = new Map<string, { id: string; status: string }>();

  constructor(
    public readonly economyConfig: VoiceEconomyConfig = DEFAULT_VOICE_ECONOMY_CONFIG,
    public readonly now: () => number = () => Date.now(),
  ) {}

  requireProfile(userId: string): StoredProfile {
    const pid = this.profileIdByUserId.get(userId);
    const prof = pid ? this.profilesById.get(pid) : undefined;
    if (!prof) throw new VoiceError(403, 'VOICE_PROFILE_REQUIRED', 'Create your Voice Profile first.');
    if (prof.suspendedAtMs !== null) {
      throw new VoiceError(403, 'VOICE_PROFILE_SUSPENDED', prof.suspendedReason || 'Your Voice Rooms profile has been suspended.');
    }
    return prof;
  }

  getActivePartnerBond(profileId: string): StoredBond | null {
    for (const b of this.bonds.values()) {
      if (b.status === 'ACTIVE' && b.bondType === 'PARTNER' && (b.requesterId === profileId || b.recipientId === profileId)) {
        return b;
      }
    }
    return null;
  }

  getActiveBondBetween(a: string, b: string): StoredBond | null {
    for (const bond of this.bonds.values()) {
      if (
        bond.status === 'ACTIVE' &&
        ((bond.requesterId === a && bond.recipientId === b) || (bond.requesterId === b && bond.recipientId === a))
      ) {
        return bond;
      }
    }
    return null;
  }

  toBondDto(bond: StoredBond, viewerProfileId: string): VoiceBondSummaryDto {
    const partnerId = bond.requesterId === viewerProfileId ? bond.recipientId : bond.requesterId;
    const p = this.profilesById.get(partnerId)!;
    const lvl = computeVoiceLevel(p.popularity);
    const bt = computeBondTier(bond.affinityXp);
    return {
      bondId: bond.id,
      bondType: bond.bondType,
      status: bond.status === 'ACTIVE' ? 'ACTIVE' : 'PENDING',
      direction: bond.status === 'ACTIVE' ? 'MUTUAL' : bond.requesterId === viewerProfileId ? 'OUTGOING' : 'INCOMING',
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
        gender: p.gender,
      },
      createdAt: new Date(bond.createdAtMs).toISOString(),
      acceptedAt: bond.acceptedAtMs ? new Date(bond.acceptedAtMs).toISOString() : null,
    };
  }

  toPublicProfile(prof: StoredProfile, viewerProfileId?: string, includeGifts = false): VoicePublicProfileDto {
    const prog = computeVoiceLevelProgress(prof.popularity);
    const partnerBond = this.getActivePartnerBond(prof.id);
    const blocked = viewerProfileId ? (this.blocks.get(viewerProfileId)?.has(prof.id) ?? false) : false;
    const followed = viewerProfileId ? (this.follows.get(viewerProfileId)?.has(prof.id) ?? false) : false;
    let recentGiftsReceived: VoicePublicProfileDto['recentGiftsReceived'];
    if (includeGifts) {
      const tally = new Map<string, number>();
      for (const tx of this.giftTxs) {
        if (tx.recipientProfileId === prof.id) tally.set(tx.giftId, (tally.get(tx.giftId) ?? 0) + tx.quantity);
      }
      recentGiftsReceived = [...tally.entries()]
        .map(([gid, count]) => {
          const spec = findVoiceGift(gid);
          return { giftId: gid, giftName: spec?.name ?? gid, emoji: spec?.emoji ?? '🎁', count };
        })
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);
    }
    return {
      profileId: prof.id,
      voiceHandle: prof.voiceHandle,
      displayName: prof.displayName,
      avatarUrl: prof.avatarUrl,
      avatarConfig: prof.avatarConfig,
      bio: prof.bio,
      gender: prof.gender,
      level: prog.current.level,
      levelName: prog.current.name,
      levelEmoji: prog.current.emoji,
      levelAccent: prog.current.accent,
      popularity: prof.popularity,
      nextLevelPopularity: prog.next?.minPopularity ?? null,
      progressPct: prog.progressPct,
      partner: partnerBond ? this.toBondDto(partnerBond, prof.id) : null,
      ...(viewerProfileId ? { isFollowedByMe: followed, isBlockedByMe: blocked } : {}),
      ...(recentGiftsReceived ? { recentGiftsReceived } : {}),
      createdAt: new Date(prof.createdAtMs).toISOString(),
    };
  }

  getPeriodKey(period: 'DAILY' | 'WEEKLY' | 'ONE_TIME'): string {
    if (period === 'DAILY') return utcDayKey(this.now());
    if (period === 'WEEKLY') return utcWeekKey(this.now());
    return 'ONCE';
  }

  getMissionProgressValue(profileId: string, metric: string, period: 'DAILY' | 'WEEKLY' | 'ONE_TIME'): number {
    if (metric === 'LEVEL_REACHED') return this.profilesById.get(profileId)?.level ?? 1;
    const pk = this.getPeriodKey(period);
    return this.missionProgress.get(`${profileId}:${metric}:${pk}`) ?? 0;
  }

  bumpMissionProgress(profileId: string, metric: string, delta: number): void {
    const nowMs = this.now();
    for (const pk of [utcDayKey(nowMs), utcWeekKey(nowMs), 'ONCE']) {
      const k = `${profileId}:${metric}:${pk}`;
      this.missionProgress.set(k, (this.missionProgress.get(k) ?? 0) + delta);
    }
  }

  toSelfProfile(prof: StoredProfile): VoiceSelfProfileDto {
    const today = utcDayKey(this.now());
    const canClaimDaily = prof.lastCheckinDate !== today;
    const nextIdx = Math.min(6, canClaimDaily ? prof.dailyStreak % 7 : prof.dailyStreak % 7);
    const nextDailyRewardCoins = this.economyConfig.dailyStreakCoins[nextIdx] ?? 20;
    const cooldownMs = this.economyConfig.handleEditCooldownDays * 86_400_000;
    const handleEditCooldownUntil =
      prof.lastHandleChangedAtMs && this.now() - prof.lastHandleChangedAtMs < cooldownMs
        ? new Date(prof.lastHandleChangedAtMs + cooldownMs).toISOString()
        : null;

    let claimableMissionsCount = canClaimDaily ? 1 : 0;
    for (const m of VOICE_MISSIONS_CATALOG) {
      const pk = this.getPeriodKey(m.period);
      const claimed = this.rewardClaims.has(`${prof.id}:mission:${m.id}:${pk}`);
      const val = this.getMissionProgressValue(prof.id, m.metric, m.period);
      if (!claimed && val >= m.target) claimableMissionsCount += 1;
    }

    const activeBonds: VoiceBondSummaryDto[] = [];
    const pendingBonds: VoiceBondSummaryDto[] = [];
    for (const b of this.bonds.values()) {
      if (b.requesterId !== prof.id && b.recipientId !== prof.id) continue;
      if (b.status === 'ACTIVE') activeBonds.push(this.toBondDto(b, prof.id));
      else if (b.status === 'PENDING') pendingBonds.push(this.toBondDto(b, prof.id));
    }

    return {
      ...this.toPublicProfile(prof, prof.id, true),
      ageYears: prof.ageYears,
      coinBalance: prof.coinBalance,
      dailyStreak: prof.dailyStreak,
      canClaimDaily,
      nextDailyRewardCoins,
      claimableMissionsCount,
      handleEditCooldownUntil,
      blockedProfileIds: [...(this.blocks.get(prof.id) ?? [])],
      followingProfileIds: [...(this.follows.get(prof.id) ?? [])],
      bonds: activeBonds,
      pendingBonds,
    };
  }

  toRoomSummary(room: StoredRoom, viewerProfileId?: string): VoiceRoomSummaryDto {
    const owner = this.profilesById.get(room.ownerProfileId)!;
    const seatedBadges: VoiceRoomSummaryDto['seatedBadges'] = [];
    let seatedCount = 0;
    let totalSeats = 0;
    for (const seat of room.seats.values()) {
      totalSeats += 1;
      if (seat.occupantProfileId) {
        seatedCount += 1;
        const p = this.profilesById.get(seat.occupantProfileId);
        if (p) {
          const lvl = computeVoiceLevel(p.popularity);
          seatedBadges.push({ profileId: p.id, displayName: p.displayName, avatarUrl: p.avatarUrl, level: lvl.level, levelEmoji: lvl.emoji });
        }
      }
    }
    const listenerCount = [...room.members.values()].filter((m) => m.active).length;
    return {
      id: room.id,
      title: room.title,
      topic: room.topic,
      roomType: room.roomType,
      seatCount: room.seatCount,
      partnerSeatEnabled: room.partnerSeatEnabled,
      background: room.background,
      privacy: room.privacy,
      requiresPasscode: room.privacy === 'PASSCODE',
      language: room.language,
      tags: room.tags,
      popularityScore: room.popularityScore,
      seatedCount,
      totalSeats,
      listenerCount,
      owner: this.toPublicProfile(owner, viewerProfileId),
      seatedBadges: seatedBadges.slice(0, 6),
      createdAt: new Date(room.createdAtMs).toISOString(),
    };
  }

  toRoomDetail(room: StoredRoom, viewerProfileId: string): VoiceRoomDetailDto {
    const summary = this.toRoomSummary(room, viewerProfileId);
    const seats = [...room.seats.values()]
      .sort((a, b) => a.seatIndex - b.seatIndex)
      .map((st) => {
        const occ = st.occupantProfileId ? this.profilesById.get(st.occupantProfileId) ?? null : null;
        return {
          seatIndex: st.seatIndex,
          genderRule: st.genderRule,
          isHostSeat: st.isHostSeat,
          isPartnerSeat: st.isPartnerSeat,
          locked: st.locked,
          mutedByHost: st.mutedByHost,
          micOn: st.micOn,
          disconnectedGrace: st.disconnectedAtMs !== null,
          occupant: occ ? this.toPublicProfile(occ, viewerProfileId) : null,
        };
      });

    const seatByProfile = new Map<string, number>();
    for (const st of room.seats.values()) {
      if (st.occupantProfileId) seatByProfile.set(st.occupantProfileId, st.seatIndex);
    }

    const members = [...room.members.values()]
      .filter((m) => m.active)
      .map((m) => {
        const p = this.profilesById.get(m.profileId)!;
        return {
          profile: this.toPublicProfile(p, viewerProfileId),
          role: m.role,
          seatIndex: seatByProfile.get(m.profileId) ?? null,
          seatRequestedIdx: m.seatRequestedIdx,
          invitedSeatIdx: m.invitedSeatIdx,
          joinedAt: new Date(m.joinedAtMs).toISOString(),
        };
      });

    const seatRequests = members
      .filter((m) => m.seatRequestedIdx !== null && m.seatIndex === null)
      .map((m) => ({ profile: m.profile, seatIndex: m.seatRequestedIdx! }));

    const memberIds = members.map((m) => m.profile.profileId);
    const activeBondPairs: VoiceRoomDetailDto['activeBondPairs'] = [];
    for (let i = 0; i < memberIds.length; i += 1) {
      for (let j = i + 1; j < memberIds.length; j += 1) {
        const bond = this.getActiveBondBetween(memberIds[i]!, memberIds[j]!);
        if (bond) {
          const bt = computeBondTier(bond.affinityXp);
          activeBondPairs.push({
            profileAId: memberIds[i]!,
            profileBId: memberIds[j]!,
            bondType: bond.bondType,
            bondTier: bt.tier,
            bondTierEmoji: bt.emoji,
          });
        }
      }
    }

    const me = room.members.get(viewerProfileId);
    return {
      ...summary,
      seatApprovalRequired: room.seatApprovalRequired,
      slowModeSec: room.slowModeSec,
      status: room.status,
      seats,
      members,
      seatRequests,
      myRole: me?.role ?? 'LISTENER',
      mySeatIndex: seatByProfile.get(viewerProfileId) ?? null,
      myInvitedSeatIdx: me?.invitedSeatIdx ?? null,
      activeBondPairs,
      gameState: room.gameState,
    };
  }
}
