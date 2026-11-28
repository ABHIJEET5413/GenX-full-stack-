import { randomUUID } from 'node:crypto';
import { PROFILE_USERNAME_REGEX } from '@genx/shared-types';
import { Prisma, type PrismaClient } from './generated/prisma/index.js';
import { toAuthUserDto } from './prisma-auth-v2.js';
import {
  UsernameChangeLimitError,
  UsernameTakenError,
  type AuthUserDto,
  type UsernameAvailabilityResult,
  type UsernameChangeQuota,
} from './repository.js';

const WINDOW_DAYS = 14;
const MAX_CHANGES_PER_WINDOW = 2;
const WINDOW_MS = WINDOW_DAYS * 24 * 60 * 60 * 1_000;

const isUniqueError = (error: unknown): boolean =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

export async function checkUsernameAvailableTx(
  prisma: PrismaClient,
  rawUsername: string,
  viewerUserId?: string,
): Promise<UsernameAvailabilityResult> {
  const normalized = rawUsername.trim().toLowerCase();
  if (!PROFILE_USERNAME_REGEX.test(normalized)) {
    return { valid: false, available: false, reason: 'INVALID' };
  }
  const existing = await prisma.user.findFirst({
    where: { username: { equals: normalized, mode: 'insensitive' } },
    select: { id: true },
  });
  if (!existing || (viewerUserId && existing.id === viewerUserId)) {
    return { valid: true, available: true };
  }
  return { valid: true, available: false, reason: 'TAKEN' };
}

export async function getUsernameChangeQuotaTx(
  prisma: PrismaClient,
  userId: string,
  now = new Date(),
): Promise<UsernameChangeQuota> {
  const cutoff = new Date(now.getTime() - WINDOW_MS);
  const recent = await prisma.usernameChange.findMany({
    where: { userId, changedAt: { gt: cutoff } },
    orderBy: { changedAt: 'asc' },
    select: { changedAt: true },
  });
  const remaining = Math.max(0, MAX_CHANGES_PER_WINDOW - recent.length);
  const oldest = recent[0];
  const nextAllowedAt = remaining === 0 && oldest ? new Date(oldest.changedAt.getTime() + WINDOW_MS) : null;
  return { remaining, nextAllowedAt };
}

export async function updateUsernameAndNameTx(
  prisma: PrismaClient,
  userId: string,
  rawName: string,
  rawUsername: string,
  now = new Date(),
): Promise<{ user: AuthUserDto; usernameChanged: boolean; remainingChanges: number; nextAllowedAt: Date | null }> {
  const normalizedUsername = rawUsername.trim().toLowerCase();
  const trimmedName = rawName.trim();
  const cutoff = new Date(now.getTime() - WINDOW_MS);

  try {
    return await prisma.$transaction(async (tx) => {
      const current = await tx.user.findUnique({ where: { id: userId } });
      if (!current) throw new Error('USER_NOT_FOUND');

      const usernameChanged = normalizedUsername !== current.username.toLowerCase();
      const recent = await tx.usernameChange.findMany({
        where: { userId, changedAt: { gt: cutoff } },
        orderBy: { changedAt: 'asc' },
        select: { changedAt: true },
      });

      if (usernameChanged) {
        if (recent.length >= MAX_CHANGES_PER_WINDOW && recent[0]) {
          throw new UsernameChangeLimitError(new Date(recent[0].changedAt.getTime() + WINDOW_MS));
        }
        const collision = await tx.user.findFirst({
          where: { username: { equals: normalizedUsername, mode: 'insensitive' }, id: { not: userId } },
          select: { id: true },
        });
        if (collision) throw new UsernameTakenError();

        await tx.usernameChange.create({
          data: {
            id: randomUUID(),
            userId,
            previousUsername: current.username,
            newUsername: normalizedUsername,
            changedAt: now,
          },
        });
      }

      const updated = await tx.user.update({
        where: { id: userId },
        data: { name: trimmedName, username: normalizedUsername },
      });

      const effectiveRecent = usernameChanged ? [...recent, { changedAt: now }] : recent;
      const remainingChanges = Math.max(0, MAX_CHANGES_PER_WINDOW - effectiveRecent.length);
      const nextAllowedAt =
        remainingChanges === 0 && effectiveRecent[0]
          ? new Date(effectiveRecent[0].changedAt.getTime() + WINDOW_MS)
          : null;

      return {
        user: toAuthUserDto(updated),
        usernameChanged,
        remainingChanges,
        nextAllowedAt,
      };
    });
  } catch (error) {
    if (error instanceof UsernameChangeLimitError || error instanceof UsernameTakenError) throw error;
    if (isUniqueError(error)) throw new UsernameTakenError();
    throw error;
  }
}
