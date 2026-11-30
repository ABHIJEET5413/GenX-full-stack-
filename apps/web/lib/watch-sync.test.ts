import { describe, expect, it } from 'vitest';
import {
  computeClockDeltaMs,
  computeExpectedPositionSec,
  formatWatchClock,
  parseYouTubeVideoId,
  planDriftCorrection,
} from './watch-sync';

describe('watch-sync NTP clock, drift correction & YouTube URL parser', () => {
  it('parses official YouTube URL formats and rejects non-YouTube domains', () => {
    expect(parseYouTubeVideoId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(parseYouTubeVideoId('https://youtu.be/M7lc1UVf-VE?t=42')).toBe('M7lc1UVf-VE');
    expect(parseYouTubeVideoId('https://m.youtube.com/shorts/aqz-KE-bpKQ')).toBe('aqz-KE-bpKQ');
    expect(parseYouTubeVideoId('https://www.youtube.com/live/jfKfPfyJRdk')).toBe('jfKfPfyJRdk');
    expect(parseYouTubeVideoId('dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(parseYouTubeVideoId('https://evil.example/watch?v=dQw4w9WgXcQ')).toBeNull();
    expect(parseYouTubeVideoId('not-a-valid-video')).toBeNull();
    expect(parseYouTubeVideoId('short')).toBeNull();
  });

  it('estimates server clock delta while rejecting high-RTT outliers', () => {
    const res = computeClockDeltaMs([
      { t0Ms: 1_000, serverNowMs: 1_520, t1Ms: 1_040 }, // RTT 40ms, delta +500ms
      { t0Ms: 2_000, serverNowMs: 2_515, t1Ms: 2_030 }, // RTT 30ms, delta +500ms
      { t0Ms: 3_000, serverNowMs: 3_950, t1Ms: 3_800 }, // RTT 800ms outlier
    ]);
    expect(res.clockDeltaMs).toBe(500);
    expect(res.bestRttMs).toBe(30);
  });

  it('computes expected position and selects steady, soft rate-nudge, or hard-seek bands', () => {
    const authority = {
      status: 'PLAYING' as const,
      positionMs: 10_000,
      playbackRate: 1,
      serverTimestampMs: 100_000,
    };
    expect(computeExpectedPositionSec(authority, 105_000)).toBeCloseTo(15, 2);

    // Within 350ms -> steady
    const steady = planDriftCorrection(authority, 15.2, 105_000);
    expect(steady.action).toBe('NONE');
    expect(steady.targetRate).toBe(1);

    // Behind by 900ms -> speed up gently to 1.08x
    const behind = planDriftCorrection(authority, 14.1, 105_000);
    expect(behind.action).toBe('NUDGE_RATE');
    expect(behind.targetRate).toBe(1.08);

    // Ahead by 1100ms -> slow down gently to 0.92x
    const ahead = planDriftCorrection(authority, 16.1, 105_000);
    expect(ahead.action).toBe('NUDGE_RATE');
    expect(ahead.targetRate).toBe(0.92);

    // Off by 4.5s -> hard seek
    const hard = planDriftCorrection(authority, 10.5, 105_000);
    expect(hard.action).toBe('HARD_SEEK');
    expect(hard.seekToSec).toBeCloseTo(15, 2);

    expect(formatWatchClock(3665)).toBe('1:01:05');
    expect(formatWatchClock(125)).toBe('2:05');
  });
});
