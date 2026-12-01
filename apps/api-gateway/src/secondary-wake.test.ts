import { describe, expect, it, vi } from 'vitest';
import { createSecondaryWakeController } from './secondary-wake.js';

describe('SecondaryWakeController (Render cold-start wakeup)', () => {
  it('deduplicates concurrent wake probes and returns ready once upstream boots', async () => {
    let resolveHealth!: (res: Response) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          resolveHealth = resolve;
        }),
    ) as unknown as typeof fetch;
    const onReady = vi.fn();

    const ctrl = createSecondaryWakeController('https://genx-services-extra.onrender.com', {
      fetchImpl: fetchMock,
      wakeTimeoutMs: 5_000,
      readyCacheMs: 10_000,
      onReady,
    });

    // First poll returns immediately while upstream is still cold-starting
    const first = await ctrl.checkAndWake(30);
    expect(first.ready).toBe(false);
    expect(first.waking).toBe(true);

    // Second poll joins the same in-flight wake probe (no duplicate Render request)
    const second = await ctrl.checkAndWake(30);
    expect(second.ready).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Upstream finishes booting -> next poll resolves ready immediately and calls onReady
    resolveHealth(new Response(JSON.stringify({ status: 'ok' }), { status: 200 }));
    await new Promise((r) => setTimeout(r, 15));

    const third = await ctrl.checkAndWake(30);
    expect(third.ready).toBe(true);
    expect(third.waking).toBe(false);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns ready immediately when no secondary URL is configured', async () => {
    const ctrl = createSecondaryWakeController(undefined);
    const res = await ctrl.checkAndWake(20);
    expect(res).toEqual({ ready: true, waking: false, elapsedMs: 0 });
  });
});
