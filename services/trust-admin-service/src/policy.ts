export type AdminRole = 'USER' | 'TRUST_REVIEWER' | 'ADMIN';

export type WatchInvitePolicyValue = 'EVERYONE' | 'FOLLOWING' | 'NOBODY';

export type TeenSafetyDefaults = {
  isTeen: boolean;
  privateAccount: boolean;
  allowStrangerDms: boolean;
  watchInvitePolicy: WatchInvitePolicyValue;
  personalizedAds: boolean;
  sensitiveContentFilter: 'STANDARD' | 'STRICT';
};

export class AgeGateError extends Error {
  constructor() { super('Minimum age requirement (13+) not met'); this.name = 'AgeGateError'; }
}

/** Applies age-gate check and strict teen-protection defaults for 13..17 accounts. */
export const computePrivacyDefaults = (
  ageYears: number,
  overrides?: {
    privateAccount?: boolean | undefined;
    allowStrangerDms?: boolean | undefined;
    watchInvitePolicy?: WatchInvitePolicyValue | undefined;
    personalizedAds?: boolean | undefined;
    sensitiveContentFilter?: 'STANDARD' | 'STRICT' | undefined;
  },
): TeenSafetyDefaults => {
  if (ageYears < 13) throw new AgeGateError();
  const isTeen = ageYears < 18;
  if (isTeen) {
    return {
      isTeen: true,
      privateAccount: true,
      allowStrangerDms: false,
      watchInvitePolicy: overrides?.watchInvitePolicy === 'NOBODY' ? 'NOBODY' : 'FOLLOWING',
      personalizedAds: false,
      sensitiveContentFilter: 'STRICT',
    };
  }
  return {
    isTeen: false,
    privateAccount: overrides?.privateAccount ?? false,
    allowStrangerDms: overrides?.allowStrangerDms ?? true,
    watchInvitePolicy: overrides?.watchInvitePolicy ?? 'EVERYONE',
    personalizedAds: overrides?.personalizedAds ?? false,
    sensitiveContentFilter: overrides?.sensitiveContentFilter ?? 'STANDARD',
  };
};

/** RBAC + ABAC guard: only TRUST_REVIEWER or ADMIN (not reviewing self) can adjudicate safety reports. */
export const canAdjudicateReport = (
  actorRole: AdminRole,
  actorId: string,
  targetOwnerId?: string,
): boolean => {
  if (actorRole !== 'TRUST_REVIEWER' && actorRole !== 'ADMIN') return false;
  if (targetOwnerId && actorId === targetOwnerId) return false;
  return true;
};
