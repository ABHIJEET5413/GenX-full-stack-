export type SecondaryWakeStatus = {
  ready: boolean;
  waking: boolean;
  elapsedMs: number;
};

export interface SecondaryWakeController {
  checkAndWake(quickWaitMs?: number): Promise<SecondaryWakeStatus>;
}

const READY_CACHE_MS = 10_000;
const DEFAULT_WAKE_TIMEOUT_MS = 75_000;
const DEFAULT_QUICK_WAIT_MS = 2_500;

/**
 * Coordinates non-blocking Render Free Tier wakeups for the secondary backend
 * (`genx-services-extra.onrender.com`). Holds at most one long-running upstream
 * `/health/live` probe in flight so Render completes its 30–60s cold boot even
 * when edge proxies (e.g. Vercel rewrites) enforce shorter HTTP timeouts.
 */
export const createSecondaryWakeController = (
  targetBaseUrl: string | undefined,
  options?: {
    fetchImpl?: typeof fetch;
    wakeTimeoutMs?: number;
    readyCacheMs?: number;
    onReady?: () => void;
  },
): SecondaryWakeController => {
  const base = targetBaseUrl?.trim().replace(/\/+$/, '');
  const fetchFn = options?.fetchImpl ?? fetch;
  const wakeTimeoutMs = options?.wakeTimeoutMs ?? DEFAULT_WAKE_TIMEOUT_MS;
  const readyCacheMs = options?.readyCacheMs ?? READY_CACHE_MS;

  let lastReadyAtMs = 0;
  let wakeStartedAtMs = 0;
  let inFlightWake: Promise<boolean> | null = null;

  const startOrJoinWake = (): Promise<boolean> => {
    if (!base) return Promise.resolve(true);
    if (inFlightWake) return inFlightWake;
    wakeStartedAtMs = Date.now();
    inFlightWake = (async () => {
      try {
        const res = await fetchFn(`${base}/health/live`, {
          method: 'GET',
          signal: AbortSignal.timeout(wakeTimeoutMs),
        });
        if (res.ok) {
          lastReadyAtMs = Date.now();
          options?.onReady?.();
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        inFlightWake = null;
      }
    })();
    return inFlightWake;
  };

  return {
    async checkAndWake(quickWaitMs = DEFAULT_QUICK_WAIT_MS): Promise<SecondaryWakeStatus> {
      if (!base) return { ready: true, waking: false, elapsedMs: 0 };
      const now = Date.now();
      if (lastReadyAtMs > 0 && now - lastReadyAtMs < readyCacheMs) {
        return { ready: true, waking: false, elapsedMs: 0 };
      }

      const wakePromise = startOrJoinWake();
      const settled = await Promise.race([
        wakePromise.then((ok) => ({ done: true as const, ok })),
        new Promise<{ done: false }>((resolve) => setTimeout(() => resolve({ done: false }), quickWaitMs)),
      ]);

      const elapsedMs = Math.max(0, Date.now() - wakeStartedAtMs);
      if (settled.done && settled.ok) {
        return { ready: true, waking: false, elapsedMs };
      }
      return { ready: false, waking: true, elapsedMs };
    },
  };
};
