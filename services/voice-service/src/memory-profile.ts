import { randomUUID } from 'node:crypto';
import {
  normalizeAvatarConfig,
  type VoiceAvatarConfig,
  type VoiceGender,
} from '@genx/shared-types';
import {
  VoiceError,
  type VoiceAccessGateResult,
  type VoicePublicProfileDto,
  type VoiceSelfProfileDto,
} from './repository.js';
import type { MemoryVoiceStore, StoredLedger, StoredProfile } from './memory-state.js';
import { stripHtml } from './sanitize.js';

export function appendLedger(
  store: MemoryVoiceStore,
  prof: StoredProfile,
  deltaCoins: number,
  reason: string,
  idempotencyKey: string,
  refId: string | null = null,
): { entry: StoredLedger; created: boolean } {
  const key = `${prof.id}:${idempotencyKey}`;
  const existing = store.ledgerByKey.get(key);
  if (existing) return { entry: existing, created: false };

  const nextBalance = prof.coinBalance + deltaCoins;
  if (nextBalance < 0) {
    throw new VoiceError(402, 'INSUFFICIENT_COINS', 'Not enough coins. Earn free coins via daily claims, rooms, or missions.');
  }
  prof.coinBalance = nextBalance;
  const entry: StoredLedger = {
    id: randomUUID(),
    profileId: prof.id,
    deltaCoins,
    balanceAfter: nextBalance,
    reason,
    refId,
    idempotencyKey,
    createdAtMs: store.now(),
  };
  store.ledger.push(entry);
  store.ledgerByKey.set(key, entry);
  return { entry, created: true };
}

export function checkVoiceAccess(
  store: MemoryVoiceStore,
  userId: string,
  accountAgeYears: number | null,
): VoiceAccessGateResult {
  if (accountAgeYears !== null && accountAgeYears < 18) {
    return {
      allowed: false,
      code: 'VOICE_ROOMS_UNDER_18',
      message: 'Voice Rooms is strictly 18+. Your account does not meet the age requirement.',
    };
  }
  if (store.ageDenials.has(userId)) {
    return {
      allowed: false,
      code: 'VOICE_ROOMS_UNDER_18_LOCKED',
      message: 'Voice Rooms is strictly 18+. Access is locked because an age under 18 was declared.',
    };
  }
  const existingId = store.profileIdByUserId.get(userId);
  const existing = existingId ? store.profilesById.get(existingId) ?? null : null;
  if (existing?.suspendedAtMs) {
    return {
      allowed: false,
      code: 'VOICE_PROFILE_SUSPENDED',
      message: existing.suspendedReason || 'Your Voice Rooms profile is suspended.',
    };
  }
  return {
    allowed: true,
    hasProfile: Boolean(existing),
    profile: existing ? store.toSelfProfile(existing) : null,
    lockedAccountAgeYears: accountAgeYears,
  };
}

export function createVoiceProfile(
  store: MemoryVoiceStore,
  userId: string,
  accountAgeYears: number | null,
  input: {
    voiceHandle: string;
    displayName: string;
    ageYears: number;
    gender: VoiceGender;
    avatarUrl?: string;
    avatarConfig?: VoiceAvatarConfig;
    bio?: string;
    idempotencyKey: string;
  },
): { profile: VoiceSelfProfileDto; welcomeCoinsGranted: number } {
  const gate = checkVoiceAccess(store, userId, accountAgeYears);
  if (!gate.allowed) throw new VoiceError(403, gate.code, gate.message);

  // If the user already has a profile, return idempotently with 0 additional grant!
  const existingId = store.profileIdByUserId.get(userId);
  if (existingId) {
    const existing = store.profilesById.get(existingId)!;
    return { profile: store.toSelfProfile(existing), welcomeCoinsGranted: 0 };
  }

  if (input.ageYears < 18) {
    store.ageDenials.set(userId, { declaredAge: input.ageYears, deniedAtMs: store.now() });
    throw new VoiceError(403, 'VOICE_ROOMS_UNDER_18', 'Voice Rooms is strictly 18+. You cannot create a Voice Profile right now.');
  }
  if (accountAgeYears !== null && input.ageYears !== accountAgeYears) {
    throw new VoiceError(403, 'AGE_MISMATCH_WITH_ACCOUNT', `Your age must match your verified GenX account age (${accountAgeYears}).`);
  }

  const cleanHandle = input.voiceHandle.trim().toLowerCase();
  if (store.profileIdByHandle.has(cleanHandle)) {
    throw new VoiceError(409, 'VOICE_HANDLE_TAKEN', 'That Voice username is already taken. Try another one.');
  }

  const nowMs = store.now();
  const prof: StoredProfile = {
    id: randomUUID(),
    userId,
    voiceHandle: cleanHandle,
    displayName: stripHtml(input.displayName, 30) || cleanHandle,
    avatarUrl: input.avatarUrl ?? null,
    avatarConfig: normalizeAvatarConfig(input.avatarConfig, input.gender),
    bio: stripHtml(input.bio ?? '', 120),
    ageYears: accountAgeYears ?? input.ageYears,
    gender: input.gender,
    coinBalance: 0,
    popularity: 0,
    level: 1,
    dailyStreak: 0,
    lastCheckinDate: null,
    lastHandleChangedAtMs: null,
    suspendedAtMs: null,
    suspendedReason: null,
    activeRoomId: null,
    lastActiveAtMs: nowMs,
    createdAtMs: nowMs,
  };
  store.profilesById.set(prof.id, prof);
  store.profileIdByUserId.set(userId, prof.id);
  store.profileIdByHandle.set(cleanHandle, prof.id);

  // One-time welcome coin grant per GenX account!
  const welcomeCoins = store.economyConfig.welcomeGrantCoins;
  const grant = appendLedger(store, prof, welcomeCoins, 'WELCOME_BONUS', `welcome:${userId}`, userId);

  return {
    profile: store.toSelfProfile(prof),
    welcomeCoinsGranted: grant.created ? welcomeCoins : 0,
  };
}

export function updateVoiceProfile(
  store: MemoryVoiceStore,
  userId: string,
  input: { voiceHandle?: string; displayName?: string; avatarUrl?: string | null; avatarConfig?: VoiceAvatarConfig; bio?: string },
): VoiceSelfProfileDto {
  const prof = store.requireProfile(userId);
  const nowMs = store.now();
  if (input.voiceHandle !== undefined) {
    const nextHandle = input.voiceHandle.trim().toLowerCase();
    if (nextHandle !== prof.voiceHandle) {
      const cooldownMs = store.economyConfig.handleEditCooldownDays * 86_400_000;
      if (prof.lastHandleChangedAtMs && nowMs - prof.lastHandleChangedAtMs < cooldownMs) {
        const retrySec = Math.ceil((prof.lastHandleChangedAtMs + cooldownMs - nowMs) / 1000);
        throw new VoiceError(
          429,
          'VOICE_HANDLE_COOLDOWN',
          `You can change your Voice username once every ${store.economyConfig.handleEditCooldownDays} days.`,
          retrySec,
        );
      }
      if (store.profileIdByHandle.has(nextHandle)) {
        throw new VoiceError(409, 'VOICE_HANDLE_TAKEN', 'That Voice username is already taken.');
      }
      store.profileIdByHandle.delete(prof.voiceHandle);
      prof.voiceHandle = nextHandle;
      store.profileIdByHandle.set(nextHandle, prof.id);
      prof.lastHandleChangedAtMs = nowMs;
    }
  }
  if (input.displayName !== undefined) {
    const clean = stripHtml(input.displayName, 30);
    if (clean.length >= 2) prof.displayName = clean;
  }
  if (input.avatarUrl !== undefined) prof.avatarUrl = input.avatarUrl;
  if (input.avatarConfig !== undefined) prof.avatarConfig = normalizeAvatarConfig(input.avatarConfig, prof.gender);
  if (input.bio !== undefined) prof.bio = stripHtml(input.bio, 120);
  prof.lastActiveAtMs = nowMs;
  return store.toSelfProfile(prof);
}

export function getPublicVoiceProfile(
  store: MemoryVoiceStore,
  viewerUserId: string,
  targetProfileId: string,
): VoicePublicProfileDto {
  const viewer = store.requireProfile(viewerUserId);
  const target = store.profilesById.get(targetProfileId);
  if (!target || target.suspendedAtMs !== null) {
    throw new VoiceError(404, 'VOICE_PROFILE_NOT_FOUND', 'Voice profile not found.');
  }
  return store.toPublicProfile(target, viewer.id, true);
}
