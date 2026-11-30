import type { WatchPlaybackStatus } from './watch-api';

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** Extracts a valid 11-char YouTube video ID from any official YouTube URL format or raw ID. */
export function parseYouTubeVideoId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_RE.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_RE.test(seg) ? seg : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com' || host === 'youtube-nocookie.com') {
      const v = parsed.searchParams.get('v');
      if (v && YOUTUBE_ID_RE.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live')) {
        return YOUTUBE_ID_RE.test(parts[1] ?? '') ? (parts[1] ?? null) : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function youtubeThumbUrl(videoId: string | null | undefined): string | null {
  return videoId && YOUTUBE_ID_RE.test(videoId) ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : null;
}

export type ClockPingSample = {
  t0Ms: number;
  serverNowMs: number;
  t1Ms: number;
};

/**
 * Estimates (serverNow - clientNow) in milliseconds using NTP midpoint math
 * and rejects high-RTT outliers by picking the lowest-RTT median sample.
 */
export function computeClockDeltaMs(samples: readonly ClockPingSample[]): { clockDeltaMs: number; bestRttMs: number } {
  if (samples.length === 0) return { clockDeltaMs: 0, bestRttMs: 0 };
  const evaluated = samples
    .map((s) => {
      const rttMs = Math.max(0, s.t1Ms - s.t0Ms);
      const midpoint = s.t0Ms + rttMs / 2;
      return { rttMs, deltaMs: s.serverNowMs - midpoint };
    })
    .sort((a, b) => a.rttMs - b.rttMs);
  const keepCount = Math.max(1, Math.ceil(evaluated.length / 2));
  const bestSlice = evaluated.slice(0, keepCount);
  const deltas = bestSlice.map((e) => e.deltaMs).sort((a, b) => a - b);
  const mid = Math.floor(deltas.length / 2);
  const clockDeltaMs = Math.round(
    deltas.length % 2 === 1 ? deltas[mid]! : (deltas[mid - 1]! + deltas[mid]!) / 2,
  );
  return { clockDeltaMs, bestRttMs: Math.round(evaluated[0]!.rttMs) };
}

export type PlaybackAuthority = {
  status: WatchPlaybackStatus;
  positionMs: number;
  playbackRate: number;
  serverTimestampMs: number;
};

/** Computes the exact expected video playback timestamp in seconds at `serverNowMs`. */
export function computeExpectedPositionSec(authority: PlaybackAuthority, serverNowMs: number): number {
  const baseMs = Math.max(0, authority.positionMs);
  if (authority.status !== 'PLAYING') return baseMs / 1000;
  const elapsedMs = Math.max(0, serverNowMs - authority.serverTimestampMs);
  return (baseMs + elapsedMs * authority.playbackRate) / 1000;
}

export type DriftCorrectionPlan = {
  action: 'NONE' | 'NUDGE_RATE' | 'HARD_SEEK';
  expectedSec: number;
  driftMs: number;
  targetRate: number;
  seekToSec?: number;
};

const STEADY_BAND_MS = 350;
const SOFT_BAND_MS = 1_800;
const PAUSED_SEEK_MS = 600;

/**
 * Decides how to silently correct playback drift without annoying visible jumps:
 * - |drift| <= 350ms: steady state (no adjustment)
 * - 350ms < |drift| < 1800ms (playing): gentle +/- 0.08x playbackRate catch-up
 * - |drift| >= 1800ms (or paused drift >= 600ms): immediate hard seek
 */
export function planDriftCorrection(
  authority: PlaybackAuthority,
  localTimeSec: number,
  serverNowMs: number,
): DriftCorrectionPlan {
  const expectedSec = computeExpectedPositionSec(authority, serverNowMs);
  const driftMs = Math.round((localTimeSec - expectedSec) * 1000);
  const absDrift = Math.abs(driftMs);
  const baseRate = authority.playbackRate || 1;

  if (authority.status !== 'PLAYING') {
    if (absDrift >= PAUSED_SEEK_MS) {
      return { action: 'HARD_SEEK', expectedSec, driftMs, targetRate: baseRate, seekToSec: expectedSec };
    }
    return { action: 'NONE', expectedSec, driftMs, targetRate: baseRate };
  }

  if (absDrift <= STEADY_BAND_MS) {
    return { action: 'NONE', expectedSec, driftMs, targetRate: baseRate };
  }
  if (absDrift < SOFT_BAND_MS) {
    const nudge = driftMs > 0 ? -0.08 : 0.08;
    const targetRate = Math.min(2, Math.max(0.5, Number((baseRate + nudge).toFixed(2))));
    return { action: 'NUDGE_RATE', expectedSec, driftMs, targetRate };
  }
  return { action: 'HARD_SEEK', expectedSec, driftMs, targetRate: baseRate, seekToSec: expectedSec };
}

export function formatWatchClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
