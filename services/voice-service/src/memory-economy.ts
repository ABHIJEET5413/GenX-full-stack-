import { randomUUID } from 'node:crypto';
import {
  computeVoiceLevel,
  findVoiceGift,
  VOICE_MISSIONS_CATALOG,
} from '@genx/shared-types';
import {
  VoiceError,
  type VoiceBondSummaryDto,
  type VoiceChatMessageDto,
  type VoiceGiftHistoryItemDto,
  type VoiceGiftReceiptDto,
  type VoiceLedgerEntryDto,
  type VoiceMissionStatusDto,
  type VoiceRoomDetailDto,
} from './repository.js';
import type { MemoryVoiceStore, StoredBond, StoredGiftTx, StoredProfile } from './memory-state.js';
import { appendLedger } from './memory-profile.js';
import { pushSystemMsg } from './memory-rooms.js';
import { sanitizeVoiceChatMessage, utcDayKey } from './sanitize.js';

export function sendVoiceGift(
  store: MemoryVoiceStore,
  userId: string,
  roomId: string,
  input: {
    giftId: string;
    quantity: number;
    targetMode: 'SINGLE' | 'ALL_SEATED';
    recipientProfileId?: string;
    idempotencyKey: string;
  },
): { receipt: VoiceGiftReceiptDto; room: VoiceRoomDetailDto } {
  const sender = store.requireProfile(userId);
  const room = store.rooms.get(roomId);
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
  if (!room.members.get(sender.id)?.active) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room before sending gifts.');

  const idemReceiptKey = `${sender.id}:${input.idempotencyKey}`;
  const prior = store.giftReceiptByKey.get(idemReceiptKey) as VoiceGiftReceiptDto | undefined;
  if (prior) return { receipt: prior, room: store.toRoomDetail(room, sender.id) };

  const spec = findVoiceGift(input.giftId);
  if (!spec) throw new VoiceError(400, 'INVALID_GIFT', 'Gift not found in catalog.');
  if (!Number.isInteger(input.quantity) || input.quantity < 1 || input.quantity > 99) {
    throw new VoiceError(400, 'INVALID_QUANTITY', 'Gift quantity must be between 1 and 99.');
  }

  let recipientProfiles: StoredProfile[] = [];
  if (input.targetMode === 'ALL_SEATED') {
    const seatedIds = new Set<string>();
    for (const s of room.seats.values()) {
      if (s.occupantProfileId && s.occupantProfileId !== sender.id) seatedIds.add(s.occupantProfileId);
    }
    recipientProfiles = [...seatedIds]
      .map((id) => store.profilesById.get(id))
      .filter((p): p is StoredProfile => Boolean(p && p.suspendedAtMs === null));
    if (recipientProfiles.length === 0) {
      throw new VoiceError(400, 'NO_SEATED_RECIPIENTS', 'Nobody else is sitting on a seat right now.');
    }
  } else {
    if (!input.recipientProfileId) throw new VoiceError(400, 'RECIPIENT_REQUIRED', 'Choose someone to gift.');
    if (input.recipientProfileId === sender.id) {
      throw new VoiceError(400, 'CANNOT_SELF_GIFT', 'You cannot gift yourself.');
    }
    const target = store.profilesById.get(input.recipientProfileId);
    if (!target || target.suspendedAtMs !== null || !room.members.get(target.id)?.active) {
      throw new VoiceError(404, 'RECIPIENT_NOT_IN_ROOM', 'Recipient is not in this room.');
    }
    recipientProfiles = [target];
  }

  const perRecipientCost = spec.cost * input.quantity;
  const totalCoins = perRecipientCost * recipientProfiles.length;
  if (totalCoins <= 0 || !Number.isSafeInteger(totalCoins)) {
    throw new VoiceError(400, 'INVALID_GIFT_AMOUNT', 'Invalid gift amount.');
  }

  // Atomic balance debit via append-only ledger (throws 402 INSUFFICIENT_COINS if short!)
  appendLedger(store, sender, -totalCoins, 'GIFT_SENT', `gift:${input.idempotencyKey}`, room.id);

  const nowMs = store.now();
  const comboKey = `${room.id}:${sender.id}:${spec.id}:${input.targetMode === 'ALL_SEATED' ? 'ALL' : recipientProfiles[0]!.id}`;
  const prevCombo = store.giftCombos.get(comboKey);
  const comboCount = prevCombo && nowMs - prevCombo.lastAtMs <= 10_000 ? prevCombo.count + input.quantity : input.quantity;
  store.giftCombos.set(comboKey, { count: comboCount, lastAtMs: nowMs });

  const perRecipientPop = spec.popularity * input.quantity;
  const receiptRecipients: VoiceGiftReceiptDto['recipients'] = [];
  for (const rec of recipientProfiles) {
    const prevLvl = computeVoiceLevel(rec.popularity);
    rec.popularity += perRecipientPop;
    const nextLvl = computeVoiceLevel(rec.popularity);
    rec.level = nextLvl.level;
    room.popularityScore += perRecipientPop;
    store.bumpMissionProgress(rec.id, 'POPULARITY_EARNED', perRecipientPop);

    const bond = store.getActiveBondBetween(sender.id, rec.id);
    if (bond) {
      bond.affinityXp += (10 + (spec.bondXpBonus ?? 0)) * input.quantity;
    }

    const tx: StoredGiftTx = {
      id: randomUUID(),
      roomId: room.id,
      senderProfileId: sender.id,
      recipientProfileId: rec.id,
      giftId: spec.id,
      quantity: input.quantity,
      totalCoins: perRecipientCost,
      popularityGained: perRecipientPop,
      comboCount,
      targetMode: input.targetMode,
      idempotencyKey: input.idempotencyKey,
      createdAtMs: nowMs,
    };
    store.giftTxs.push(tx);

    receiptRecipients.push({
      profileId: rec.id,
      displayName: rec.displayName,
      popularityGained: perRecipientPop,
      newPopularity: rec.popularity,
      previousLevel: prevLvl.level,
      newLevel: nextLvl.level,
      leveledUp: nextLvl.level > prevLvl.level,
      levelName: nextLvl.name,
      levelEmoji: nextLvl.emoji,
    });
  }

  store.bumpMissionProgress(sender.id, 'GIFTS_SENT', input.quantity);
  room.lastActivityAtMs = nowMs;

  const targetText =
    input.targetMode === 'ALL_SEATED'
      ? `everyone on seats (${recipientProfiles.length})`
      : recipientProfiles[0]!.displayName;
  const comboTag = comboCount > 1 ? ` (Combo ×${comboCount}!)` : '';
  const chatMessage = pushSystemMsg(
    room,
    `${spec.emoji} ${sender.displayName} sent ${input.quantity}× ${spec.name} to ${targetText}${comboTag}`,
    'GIFT',
    { giftId: spec.id, comboCount, totalCoins },
    nowMs,
  );
  for (const r of receiptRecipients) {
    if (r.leveledUp) {
      pushSystemMsg(room, `🎉 ${r.displayName} ascended to Level ${r.newLevel} ${r.levelEmoji} ${r.levelName}!`, 'LEVEL_UP', { profileId: r.profileId, newLevel: r.newLevel }, nowMs);
    }
  }

  const receipt: VoiceGiftReceiptDto = {
    id: randomUUID(),
    roomId: room.id,
    giftId: spec.id,
    giftName: spec.name,
    giftEmoji: spec.emoji,
    animKind: spec.animKind,
    accent: spec.accent,
    quantity: input.quantity,
    comboCount,
    targetMode: input.targetMode,
    totalCoinsCharged: totalCoins,
    senderBalanceAfter: sender.coinBalance,
    sender: store.toPublicProfile(sender, sender.id),
    recipients: receiptRecipients,
    chatMessage,
    createdAt: new Date(nowMs).toISOString(),
  };
  store.giftReceiptByKey.set(idemReceiptKey, receipt);
  return { receipt, room: store.toRoomDetail(room, sender.id) };
}

export function getVoiceMissions(store: MemoryVoiceStore, userId: string) {
  const prof = store.requireProfile(userId);
  const day = utcDayKey(store.now());
  const canClaimDaily = prof.lastCheckinDate !== day;
  const nextIdx = Math.min(6, prof.dailyStreak % 7);
  const nextDailyRewardCoins = store.economyConfig.dailyStreakCoins[nextIdx] ?? 20;
  let roomTimeCoinsToday = 0;
  for (const [k, v] of store.rewardClaims.entries()) {
    if (k.startsWith(`${prof.id}:room_time:${day}:`)) roomTimeCoinsToday += v.coins;
  }

  const missions: VoiceMissionStatusDto[] = VOICE_MISSIONS_CATALOG.map((m) => {
    const pk = store.getPeriodKey(m.period);
    const claimed = store.rewardClaims.has(`${prof.id}:mission:${m.id}:${pk}`);
    const progress = Math.min(m.target, store.getMissionProgressValue(prof.id, m.metric, m.period));
    return {
      id: m.id,
      period: m.period,
      title: m.title,
      description: m.description,
      icon: m.icon,
      target: m.target,
      progress,
      rewardCoins: m.rewardCoins,
      claimed,
      claimable: !claimed && progress >= m.target,
    };
  });

  return {
    coinBalance: prof.coinBalance,
    dailyStreak: prof.dailyStreak,
    canClaimDaily,
    nextDailyRewardCoins,
    roomTimeCoinsToday,
    roomTimeDailyCap: store.economyConfig.roomTimeDailyCapCoins,
    missions,
  };
}

export function claimVoiceReward(
  store: MemoryVoiceStore,
  userId: string,
  input: { kind: 'DAILY_CHECKIN' | 'MISSION' | 'PARTICIPATION'; missionId?: string; idempotencyKey: string },
) {
  const prof = store.requireProfile(userId);
  const nowMs = store.now();
  const today = utcDayKey(nowMs);

  if (input.kind === 'DAILY_CHECKIN') {
    const claimKey = `${prof.id}:daily_checkin:${today}`;
    if (store.rewardClaims.has(claimKey) || prof.lastCheckinDate === today) {
      return { coinsAwarded: 0, coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, label: 'Daily check-in already claimed today', alreadyClaimed: true };
    }
    const yesterday = utcDayKey(nowMs - 86_400_000);
    const twoDaysAgo = utcDayKey(nowMs - 2 * 86_400_000);
    // Gentle streak step-back if 1 day missed; resets to 1 if 2+ days missed
    if (prof.lastCheckinDate === yesterday) prof.dailyStreak += 1;
    else if (prof.lastCheckinDate === twoDaysAgo) prof.dailyStreak = Math.max(1, prof.dailyStreak - 1);
    else prof.dailyStreak = 1;

    const coins = store.economyConfig.dailyStreakCoins[(prof.dailyStreak - 1) % 7] ?? 20;
    appendLedger(store, prof, coins, 'DAILY_CHECKIN', `daily_checkin:${today}`, null);
    prof.lastCheckinDate = today;
    store.rewardClaims.set(claimKey, { coins, claimedAtMs: nowMs });
    return { coinsAwarded: coins, coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, label: `Day ${prof.dailyStreak} check-in bonus`, alreadyClaimed: false };
  }

  if (input.kind === 'MISSION') {
    const spec = VOICE_MISSIONS_CATALOG.find((m) => m.id === input.missionId);
    if (!spec) throw new VoiceError(404, 'MISSION_NOT_FOUND', 'Mission not found.');
    const pk = store.getPeriodKey(spec.period);
    const claimKey = `${prof.id}:mission:${spec.id}:${pk}`;
    if (store.rewardClaims.has(claimKey)) {
      return { coinsAwarded: 0, coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, label: `${spec.title} already claimed`, alreadyClaimed: true };
    }
    const progress = store.getMissionProgressValue(prof.id, spec.metric, spec.period);
    if (progress < spec.target) {
      throw new VoiceError(400, 'MISSION_INCOMPLETE', `Progress ${progress}/${spec.target} — keep going to claim ${spec.title}.`);
    }
    appendLedger(store, prof, spec.rewardCoins, `MISSION_${spec.period}`, `mission:${spec.id}:${pk}`, spec.id);
    store.rewardClaims.set(claimKey, { coins: spec.rewardCoins, claimedAtMs: nowMs });
    return { coinsAwarded: spec.rewardCoins, coinBalance: prof.coinBalance, dailyStreak: prof.dailyStreak, label: spec.title, alreadyClaimed: false };
  }

  throw new VoiceError(400, 'INVALID_REWARD_KIND', 'Unsupported reward kind.');
}

export function recordVoicePresenceHeartbeat(
  store: MemoryVoiceStore,
  userId: string,
  input: { roomId?: string; tabVisible: boolean; activeInteraction: boolean },
) {
  const prof = store.requireProfile(userId);
  const nowMs = store.now();
  const rewardsAwarded: Array<{ coins: number; label: string }> = [];
  const day = utcDayKey(nowMs);
  const secKey = `${prof.id}:${day}`;
  const prevSec = store.activeSecondsByDay.get(secKey) ?? 0;

  // Anti-farm: hidden/idle tabs accumulate ZERO time and ZERO participation rewards!
  if (!input.tabVisible || !input.activeInteraction || !input.roomId) {
    return { rewardsAwarded, coinBalance: prof.coinBalance, activeSecondsToday: prevSec };
  }

  const room = store.rooms.get(input.roomId);
  const mem = room?.status === 'ACTIVE' ? room.members.get(prof.id) : undefined;
  if (!room || !mem || !mem.active) {
    return { rewardsAwarded, coinBalance: prof.coinBalance, activeSecondsToday: prevSec };
  }

  const deltaSec = Math.min(45, Math.max(0, Math.round((nowMs - mem.lastHeartbeatAtMs) / 1000)));
  mem.lastHeartbeatAtMs = nowMs;
  prof.lastActiveAtMs = nowMs;
  room.lastActivityAtMs = nowMs;

  const nextSec = prevSec + (deltaSec > 0 ? deltaSec : 15);
  store.activeSecondsByDay.set(secKey, nextSec);
  const prevMins = Math.floor(prevSec / 60);
  const nextMins = Math.floor(nextSec / 60);
  if (nextMins > prevMins) store.bumpMissionProgress(prof.id, 'ACTIVE_MINUTES', nextMins - prevMins);

  // 1. Daily join-room reward (requires >= joinRoomMinSeconds in the room — prevents join/leave loops!)
  const staySec = (nowMs - mem.joinedAtMs) / 1000;
  const joinClaimKey = `${prof.id}:daily_join:${day}`;
  if (staySec >= store.economyConfig.joinRoomMinSeconds && !store.rewardClaims.has(joinClaimKey)) {
    const c = store.economyConfig.joinRoomDailyCoins;
    appendLedger(store, prof, c, 'DAILY_ROOM_JOIN', `daily_join:${day}`, room.id);
    store.rewardClaims.set(joinClaimKey, { coins: c, claimedAtMs: nowMs });
    rewardsAwarded.push({ coins: c, label: 'Daily room hangout' });
  }

  // 2. Step-based time-in-room reward (capped per UTC day!)
  const stepSec = store.economyConfig.roomTimeStepSeconds;
  const stepCoins = store.economyConfig.roomTimeStepCoins;
  const maxSteps = Math.floor(store.economyConfig.roomTimeDailyCapCoins / Math.max(1, stepCoins));
  const earnedSteps = Math.min(maxSteps, Math.floor(nextSec / stepSec));
  for (let s = 1; s <= earnedSteps; s += 1) {
    const k = `${prof.id}:room_time:${day}:${s}`;
    if (!store.rewardClaims.has(k)) {
      appendLedger(store, prof, stepCoins, 'ROOM_TIME_REWARD', `room_time:${day}:${s}`, room.id);
      store.rewardClaims.set(k, { coins: stepCoins, claimedAtMs: nowMs });
      rewardsAwarded.push({ coins: stepCoins, label: `${Math.round((s * stepSec) / 60)}m active in rooms` });
    }
  }

  // 3. Host active-room reward (requires >= 2 distinct real listeners active >= 60s!)
  if (room.ownerProfileId === prof.id) {
    const hostClaimKey = `${prof.id}:daily_host:${day}`;
    if (!store.rewardClaims.has(hostClaimKey)) {
      let qualifiedListeners = 0;
      for (const [lid, joinedMs] of room.hostDistinctListeners.entries()) {
        if (lid !== prof.id && room.members.get(lid)?.active && (nowMs - joinedMs) / 1000 >= store.economyConfig.hostActiveRoomMinSeconds) {
          qualifiedListeners += 1;
        }
      }
      if (qualifiedListeners >= store.economyConfig.hostActiveRoomMinListeners) {
        const c = store.economyConfig.hostActiveRoomDailyCoins;
        appendLedger(store, prof, c, 'DAILY_HOST_ACTIVE', `daily_host:${day}`, room.id);
        store.rewardClaims.set(hostClaimKey, { coins: c, claimedAtMs: nowMs });
        store.bumpMissionProgress(prof.id, 'HOSTED_ACTIVE_ROOMS', 1);
        rewardsAwarded.push({ coins: c, label: 'Hosting a live room' });
      }
    }
  }

  return { rewardsAwarded, coinBalance: prof.coinBalance, activeSecondsToday: nextSec };
}

export function sendVoiceRoomChat(
  store: MemoryVoiceStore,
  userId: string,
  roomId: string,
  body: string,
): { message: VoiceChatMessageDto; piiWarned: boolean; rewardAwarded?: { coins: number; label: string } } {
  const prof = store.requireProfile(userId);
  const room = store.rooms.get(roomId);
  if (!room || room.status !== 'ACTIVE') throw new VoiceError(404, 'VOICE_ROOM_NOT_FOUND', 'Room not found.');
  const mem = room.members.get(prof.id);
  if (!mem || !mem.active) throw new VoiceError(403, 'NOT_IN_ROOM', 'Join the room to chat.');

  const nowMs = store.now();
  const isStaff = room.ownerProfileId === prof.id || mem.role === 'MODERATOR';
  if (!isStaff && room.slowModeSec > 0) {
    const last = room.lastChatByProfile.get(prof.id) ?? 0;
    const waitMs = room.slowModeSec * 1000 - (nowMs - last);
    if (waitMs > 0) {
      throw new VoiceError(429, 'SLOW_MODE_ACTIVE', `Slow mode is on — wait ${Math.ceil(waitMs / 1000)}s.`, Math.ceil(waitMs / 1000));
    }
  }

  const sanitized = sanitizeVoiceChatMessage(body);
  if (!sanitized.body) throw new VoiceError(400, 'EMPTY_MESSAGE', 'Enter a message.');
  room.lastChatByProfile.set(prof.id, nowMs);
  room.lastActivityAtMs = nowMs;

  const lvl = computeVoiceLevel(prof.popularity);
  const msg: VoiceChatMessageDto = {
    id: randomUUID(),
    roomId: room.id,
    senderProfileId: prof.id,
    senderHandle: prof.voiceHandle,
    senderName: prof.displayName,
    senderLevel: lvl.level,
    senderLevelEmoji: lvl.emoji,
    kind: 'TEXT',
    body: sanitized.body,
    meta: sanitized.piiBlocked ? { piiFiltered: true } : null,
    createdAt: new Date(nowMs).toISOString(),
  };
  room.messages.push(msg);
  if (room.messages.length > 200) room.messages.splice(0, room.messages.length - 200);
  store.bumpMissionProgress(prof.id, 'CHAT_MESSAGES', 1);

  let rewardAwarded: { coins: number; label: string } | undefined;
  const day = utcDayKey(nowMs);
  const chatKey = `${prof.id}:daily_chat:${day}`;
  if (!sanitized.piiBlocked && !store.rewardClaims.has(chatKey)) {
    const c = store.economyConfig.chatDailyCoins;
    appendLedger(store, prof, c, 'DAILY_CHAT', `daily_chat:${day}`, room.id);
    store.rewardClaims.set(chatKey, { coins: c, claimedAtMs: nowMs });
    rewardAwarded = { coins: c, label: 'First chat of the day' };
  }

  return { message: msg, piiWarned: sanitized.piiBlocked, ...(rewardAwarded ? { rewardAwarded } : {}) };
}

export function proposeVoiceBond(
  store: MemoryVoiceStore,
  userId: string,
  input: { targetProfileId: string; bondType: 'PARTNER' | 'BESTIE'; roomId?: string },
): VoiceBondSummaryDto {
  const actor = store.requireProfile(userId);
  if (actor.id === input.targetProfileId) throw new VoiceError(400, 'CANNOT_BOND_SELF', 'Choose another Voice Profile.');
  const target = store.profilesById.get(input.targetProfileId);
  if (!target || target.suspendedAtMs !== null) throw new VoiceError(404, 'VOICE_PROFILE_NOT_FOUND', 'Voice profile not found.');

  if (input.bondType === 'PARTNER') {
    if (store.getActivePartnerBond(actor.id)) throw new VoiceError(409, 'ALREADY_HAS_PARTNER', 'You already have an active Partner bond.');
    if (store.getActivePartnerBond(target.id)) throw new VoiceError(409, 'TARGET_HAS_PARTNER', `${target.displayName} already has a Partner.`);
  }
  const existingBetween = store.getActiveBondBetween(actor.id, target.id);
  if (existingBetween) return store.toBondDto(existingBetween, actor.id);

  for (const b of store.bonds.values()) {
    if (b.status === 'PENDING' && ((b.requesterId === actor.id && b.recipientId === target.id) || (b.requesterId === target.id && b.recipientId === actor.id))) {
      return store.toBondDto(b, actor.id);
    }
  }

  const bond: StoredBond = {
    id: randomUUID(),
    requesterId: actor.id,
    recipientId: target.id,
    bondType: input.bondType,
    status: 'PENDING',
    affinityXp: 0,
    roomId: input.roomId ?? null,
    createdAtMs: store.now(),
    acceptedAtMs: null,
  };
  store.bonds.set(bond.id, bond);
  return store.toBondDto(bond, actor.id);
}

export function respondVoiceBond(
  store: MemoryVoiceStore,
  userId: string,
  bondId: string,
  action: 'ACCEPT' | 'DECLINE' | 'UNBIND',
): { bond: VoiceBondSummaryDto; roomSystemMsg?: { roomId: string; message: VoiceChatMessageDto } } {
  const actor = store.requireProfile(userId);
  const bond = store.bonds.get(bondId);
  if (!bond || (bond.requesterId !== actor.id && bond.recipientId !== actor.id)) {
    throw new VoiceError(404, 'BOND_NOT_FOUND', 'Bond request not found.');
  }
  const nowMs = store.now();
  if (action === 'ACCEPT') {
    if (bond.recipientId !== actor.id || bond.status !== 'PENDING') {
      throw new VoiceError(403, 'CANNOT_ACCEPT_BOND', 'Only the invited person can accept a pending bond.');
    }
    if (bond.bondType === 'PARTNER' && (store.getActivePartnerBond(bond.requesterId) || store.getActivePartnerBond(bond.recipientId))) {
      throw new VoiceError(409, 'ALREADY_HAS_PARTNER', 'One of you already has an active Partner bond.');
    }
    bond.status = 'ACTIVE';
    bond.acceptedAtMs = nowMs;
    store.bumpMissionProgress(bond.requesterId, 'PARTNER_BONDS', 1);
    store.bumpMissionProgress(bond.recipientId, 'PARTNER_BONDS', 1);
    const reqProf = store.profilesById.get(bond.requesterId)!;
    let roomSystemMsg: { roomId: string; message: VoiceChatMessageDto } | undefined;
    const activeRoomId = bond.roomId ?? actor.activeRoomId;
    const room = activeRoomId ? store.rooms.get(activeRoomId) : undefined;
    if (room && room.status === 'ACTIVE') {
      const msg = pushSystemMsg(
        room,
        `💞 ${reqProf.displayName} & ${actor.displayName} formed a ${bond.bondType === 'PARTNER' ? 'Partner' : 'Bestie'} Bond!`,
        'BOND',
        { bondId: bond.id },
        nowMs,
      );
      roomSystemMsg = { roomId: room.id, message: msg };
    }
    return { bond: store.toBondDto(bond, actor.id), ...(roomSystemMsg ? { roomSystemMsg } : {}) };
  }

  bond.status = action === 'DECLINE' ? 'DECLINED' : 'ENDED';
  return { bond: store.toBondDto(bond, actor.id) };
}

export function listVoiceLedger(
  store: MemoryVoiceStore,
  userId: string,
  cursor?: string,
  limit = 25,
): { items: VoiceLedgerEntryDto[]; nextCursor?: string } {
  const prof = store.requireProfile(userId);
  const mine = store.ledger.filter((e) => e.profileId === prof.id).sort((a, b) => b.createdAtMs - a.createdAtMs);
  let start = 0;
  if (cursor) {
    const idx = mine.findIndex((e) => e.id === cursor);
    if (idx >= 0) start = idx + 1;
  }
  const page = mine.slice(start, start + limit + 1);
  const hasMore = page.length > limit;
  const sliced = hasMore ? page.slice(0, limit) : page;
  return {
    items: sliced.map((e) => ({
      id: e.id, deltaCoins: e.deltaCoins, balanceAfter: e.balanceAfter,
      reason: e.reason, refId: e.refId, createdAt: new Date(e.createdAtMs).toISOString(),
    })),
    ...(hasMore && sliced.length > 0 ? { nextCursor: sliced[sliced.length - 1]!.id } : {}),
  };
}

export function listVoiceGiftHistory(
  store: MemoryVoiceStore,
  userId: string,
  direction: 'ALL' | 'SENT' | 'RECEIVED',
  cursor?: string,
  limit = 25,
): { items: VoiceGiftHistoryItemDto[]; nextCursor?: string } {
  const prof = store.requireProfile(userId);
  const mine = store.giftTxs
    .filter((t) =>
      direction === 'SENT' ? t.senderProfileId === prof.id
        : direction === 'RECEIVED' ? t.recipientProfileId === prof.id
          : t.senderProfileId === prof.id || t.recipientProfileId === prof.id,
    )
    .sort((a, b) => b.createdAtMs - a.createdAtMs);
  let start = 0;
  if (cursor) {
    const idx = mine.findIndex((e) => e.id === cursor);
    if (idx >= 0) start = idx + 1;
  }
  const page = mine.slice(start, start + limit + 1);
  const hasMore = page.length > limit;
  const sliced = hasMore ? page.slice(0, limit) : page;

  return {
    items: sliced.map((tx) => {
      const dir: 'SENT' | 'RECEIVED' = tx.senderProfileId === prof.id ? 'SENT' : 'RECEIVED';
      const other = store.profilesById.get(dir === 'SENT' ? tx.recipientProfileId : tx.senderProfileId)!;
      const lvl = computeVoiceLevel(other.popularity);
      const spec = findVoiceGift(tx.giftId);
      const room = store.rooms.get(tx.roomId);
      return {
        id: tx.id,
        roomId: tx.roomId,
        roomTitle: room?.title ?? 'Voice Room',
        giftId: tx.giftId,
        giftName: spec?.name ?? tx.giftId,
        giftEmoji: spec?.emoji ?? '🎁',
        quantity: tx.quantity,
        totalCoins: tx.totalCoins,
        popularityGained: tx.popularityGained,
        comboCount: tx.comboCount,
        direction: dir,
        counterparty: {
          profileId: other.id,
          voiceHandle: other.voiceHandle,
          displayName: other.displayName,
          avatarUrl: other.avatarUrl,
          level: lvl.level,
          levelEmoji: lvl.emoji,
        },
        createdAt: new Date(tx.createdAtMs).toISOString(),
      };
    }),
    ...(hasMore && sliced.length > 0 ? { nextCursor: sliced[sliced.length - 1]!.id } : {}),
  };
}
