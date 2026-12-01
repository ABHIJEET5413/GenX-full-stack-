import { afterEach, describe, expect, it, vi } from 'vitest';
import { ensurePlayBackendReady, playApi } from './play-api';

describe('Play Render cold-start wakeup & leaderboard resilience', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('automatically polls /v1/play/wakeup across HTML 502 and waking responses until ready', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('<html>502 Bad Gateway</html>', { status: 502 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ready: false, waking: true, elapsedMs: 6_000 }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ready: true, waking: false, elapsedMs: 12_000 }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        }),
      );

    const statuses: string[] = [];
    const ready = await ensurePlayBackendReady({
      onStatus: (st) => statuses.push(st),
      pollIntervalMs: 5,
      maxWaitMs: 5_000,
    });

    expect(ready).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(statuses).toEqual(['checking', 'waking', 'waking', 'ready']);
  });

  it('retries leaderboard cleanly on 503 GAME_SERVICE_UNAVAILABLE without JSON parse crash', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('<html>504 Gateway Timeout</html>', { status: 504 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            weekKey: '2026-W49',
            gameKey: 'OVERALL',
            nextResetAt: '2026-12-07T00:00:00.000Z',
            items: [
              {
                rank: 1,
                userId: 'u-1',
                username: 'devil2',
                displayName: 'Devil',
                avatarUrl: null,
                bestScore: 18909,
                totalScore: 18909,
                totalCoins: 298,
                runsCount: 1,
                tier: 'GOLD',
              },
            ],
            myStanding: null,
            lastWeekChampions: [],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      );

    const board = await playApi.leaderboard('OVERALL', undefined, 20, [5, 5]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(board.items).toHaveLength(1);
    expect(board.items[0]?.username).toBe('devil2');
  });
});
