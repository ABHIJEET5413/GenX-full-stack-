import type { AuthRepository } from './repository.js';

export const ANONYMOUS_CLEANUP_INTERVAL_MS = 10 * 60 * 1_000;

export type CleanupSchedulerOptions = {
  repository: AuthRepository;
  intervalMs?: number;
  onResult?: (deletedCount: number, deletedSessionsCount?: number) => void;
  onError?: (error: unknown) => void;
};

export const runAnonymousCleanupOnce = async (
  repository: AuthRepository,
  now = new Date(),
): Promise<number> => {
  const anonDeleted = repository.deleteExpiredAnonymousUsers
    ? (await repository.deleteExpiredAnonymousUsers(now)).deletedCount
    : 0;
  if (repository.deleteExpiredOrRevokedSessions) {
    await repository.deleteExpiredOrRevokedSessions(now);
  }
  return anonDeleted;
};

export const runSessionCleanupOnce = async (
  repository: AuthRepository,
  now = new Date(),
): Promise<{ deletedUsers: number; deletedSessions: number }> => {
  const deletedUsers = repository.deleteExpiredAnonymousUsers
    ? (await repository.deleteExpiredAnonymousUsers(now)).deletedCount
    : 0;
  const deletedSessions = repository.deleteExpiredOrRevokedSessions
    ? await repository.deleteExpiredOrRevokedSessions(now)
    : 0;
  return { deletedUsers, deletedSessions };
};

/**
 * Schedules recurring cleanup every 10 minutes to delete expired ANONYMOUS
 * accounts and sessions expired or revoked for more than 7 days.
 */
export const startAnonymousCleanupScheduler = ({
  repository,
  intervalMs = ANONYMOUS_CLEANUP_INTERVAL_MS,
  onResult,
  onError,
}: CleanupSchedulerOptions): { stop: () => void } => {
  let running = false;

  const tick = async () => {
    if (running) return;
    running = true;
    try {
      const res = await runSessionCleanupOnce(repository, new Date());
      if (res.deletedUsers > 0 || res.deletedSessions > 0) {
        onResult?.(res.deletedUsers, res.deletedSessions);
      }
    } catch (error: unknown) {
      onError?.(error);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(() => {
    void tick();
  }, intervalMs);
  timer.unref();

  return {
    stop: () => clearInterval(timer),
  };
};
