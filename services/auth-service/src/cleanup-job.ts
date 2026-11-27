import type { AuthRepository } from './repository.js';

export const ANONYMOUS_CLEANUP_INTERVAL_MS = 10 * 60 * 1_000;

export type CleanupSchedulerOptions = {
  repository: AuthRepository;
  intervalMs?: number;
  onResult?: (deletedCount: number) => void;
  onError?: (error: unknown) => void;
};

export const runAnonymousCleanupOnce = async (
  repository: AuthRepository,
  now = new Date()
): Promise<number> => {
  if (!repository.deleteExpiredAnonymousUsers) return 0;
  const result = await repository.deleteExpiredAnonymousUsers(now);
  return result.deletedCount;
};

/**
 * Schedules a recurring job every 10 minutes to delete expired ANONYMOUS users
 * and any orphaned records left before expiry.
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
      const deletedCount = await runAnonymousCleanupOnce(repository, new Date());
      if (deletedCount > 0) onResult?.(deletedCount);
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
