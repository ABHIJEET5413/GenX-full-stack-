const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export const normalizeUsername = (value: string): string => value.trim().toLowerCase();

export const validateUsername = (value: string): string | null => {
  const normalized = normalizeUsername(value);
  if (!USERNAME_REGEX.test(normalized)) {
    return 'Username must be 3-20 characters using letters, numbers, or underscores.';
  }
  return null;
};

export const validateDobAtLeast13 = (dobValue: string): string | null => {
  if (!dobValue) return 'Date of birth is required.';
  const dob = new Date(`${dobValue}T00:00:00.000Z`);
  const now = new Date();
  if (Number.isNaN(dob.valueOf()) || dob > now) {
    return 'Date of birth cannot be in the future.';
  }
  let years = now.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = now.getUTCMonth() - dob.getUTCMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getUTCDate() < dob.getUTCDate())) {
    years -= 1;
  }
  if (years < 13) {
    return 'You must be at least 13 years old.';
  }
  return null;
};

export const maxDob13String = (): string => {
  const now = new Date();
  now.setUTCFullYear(now.getUTCFullYear() - 13);
  return now.toISOString().slice(0, 10);
};
