export type CommunityRole = 'OWNER' | 'ADMIN' | 'MODERATOR' | 'MEMBER';

const ROLE_RANK: Record<CommunityRole, number> = {
  OWNER: 4,
  ADMIN: 3,
  MODERATOR: 2,
  MEMBER: 1,
};

/** Strictly enforces role hierarchy: only OWNER/ADMIN can promote/demote lower ranks; never grant >= own rank unless OWNER. */
export const canAssignRole = (
  actorRole: CommunityRole,
  currentTargetRole: CommunityRole,
  nextRole: CommunityRole,
): boolean => {
  if (actorRole === 'OWNER') return nextRole !== 'OWNER';
  if (actorRole === 'ADMIN') {
    return (
      ROLE_RANK[currentTargetRole] < ROLE_RANK.ADMIN &&
      ROLE_RANK[nextRole] < ROLE_RANK.ADMIN
    );
  }
  return false;
};

export const canModerate = (role: CommunityRole): boolean =>
  role === 'OWNER' || role === 'ADMIN' || role === 'MODERATOR';

export const isValidIanaTimeZone = (timezone: string): boolean => {
  try {
    Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
};

export const formatEventReminder = (startsAtIso: string, timezone: string): {
  utcIso: string;
  localDisplay: string;
  reminderAtIso: string;
} => {
  const start = new Date(startsAtIso);
  if (Number.isNaN(start.valueOf())) throw new Error('Invalid event start timestamp');
  if (!isValidIanaTimeZone(timezone)) throw new Error('Invalid IANA timezone');
  const reminderAt = new Date(start.getTime() - 30 * 60 * 1000);
  const localDisplay = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(start);
  return {
    utcIso: start.toISOString(),
    localDisplay,
    reminderAtIso: reminderAt.toISOString(),
  };
};
