import { randomInt } from 'node:crypto';
import argon2 from 'argon2';

export const OTP_TTL_MS = 10 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_MS = 60_000;

export const generateOtpCode = (): string => String(randomInt(100_000, 1_000_000));

/** Binds an optional target email to the hashed 6-digit OTP when upgrading an anonymous account. */
export const formatOtpSecret = (code: string, boundEmail?: string): string =>
  boundEmail ? `${boundEmail.trim().toLowerCase()}:${code}` : code;

export const hashOtpCode = async (code: string, boundEmail?: string): Promise<string> =>
  argon2.hash(formatOtpSecret(code, boundEmail), {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

export const verifyOtpCodeHash = async (codeHash: string, code: string, boundEmail?: string): Promise<boolean> => {
  try {
    return await argon2.verify(codeHash, formatOtpSecret(code, boundEmail));
  } catch {
    return false;
  }
};
