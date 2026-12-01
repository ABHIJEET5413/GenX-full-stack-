'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Pause, Volume2 } from 'lucide-react';
import type { WatchPartyStateDto, WatchPlaybackStatus } from '../../lib/watch-api';
import {
  computeExpectedPositionSec,
  formatWatchClock,
  planDriftCorrection,
  youtubeThumbUrl,
} from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import { YouTubeErrorOverlay } from './youtube-error-overlay';
import { loadYouTubeIframeApi, type YTPlayerInstance } from './youtube-iframe-loader';
import { YouTubePlayerControls } from './youtube-player-controls';
import s from './youtube-sync-player.module.css';

export function YouTubeSyncPlayer({
  party,
  clockDeltaMs,
  canControl,
  videoVolume,
  autoDuck,
  anyoneSpeaking,
  controlsVisible,
  isFullscreen,
  onToggleFullscreen,
  onSyncCommand,
  onPlayNextQueue,
  onMetricsUpdate,
}: {
  party: WatchPartyStateDto;
  clockDeltaMs: number;
  canControl: boolean;
  videoVolume: number;
  autoDuck: boolean;
  anyoneSpeaking: boolean;
  controlsVisible: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onSyncCommand: (cmd: { status: WatchPlaybackStatus; positionMs: number; sourceUrl?: string; videoTitle?: string }) => void;
  onPlayNextQueue: () => void;
  onMetricsUpdate: (metrics: { driftMs: number; syncState: 'SYNCED' | 'ADJUSTING' | 'BUFFERING'; positionMs: number }) => void;
}) {
  const { tr } = useLocale();
  const hostElRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const loadedVideoRef = useRef<string | null>(null);
  const lastVersionRef = useRef<number>(0);
  const lastSeekAtRef = useRef<number>(0);
  const partyRef = useRef(party);
  partyRef.current = party;
  const clockDeltaRef = useRef(clockDeltaMs);
  clockDeltaRef.current = clockDeltaMs;
  const onMetricsRef = useRef(onMetricsUpdate);
  onMetricsRef.current = onMetricsUpdate;

  const [ytStateCode, setYtStateCode] = useState(-1);
  const [ytReady, setYtReady] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [autoplayMuted, setAutoplayMuted] = useState(false);
  const [ytErrorCode, setYtErrorCode] = useState<number | null>(null);
  const [displaySec, setDisplaySec] = useState(0);
  const [durationSec, setDurationSec] = useState(600);
  const [driftMs, setDriftMs] = useState(0);
  const [muted, setMuted] = useState(false);
  const [upNextCountdown, setUpNextCountdown] = useState<number | null>(null);

  const fallbackPosRef = useRef<number>(party.effectivePositionMs / 1000);
  const effectiveVol = Math.max(0, Math.min(1, muted ? 0 : videoVolume * (autoDuck && anyoneSpeaking ? 0.55 : 1)));

  useEffect(() => {
    window.__genxWatchTriggerYtError = (code: number) => setYtErrorCode(code);
    return () => { delete window.__genxWatchTriggerYtError; };
  }, []);

  useEffect(() => {
    const p = playerRef.current;
    if (!p || !ytReady) return;
    try {
      p.setVolume(Math.round(effectiveVol * 100));
      if (effectiveVol === 0) p.mute();
      else if (!autoplayMuted) p.unMute();
    } catch { /* player transitioning */ }
  }, [effectiveVol, ytReady, autoplayMuted]);

  // Smooth "Up Next" countdown when video finishes and queue has items.
  useEffect(() => {
    if (upNextCountdown === null) return;
    if (upNextCountdown <= 0) {
      setUpNextCountdown(null);
      if (canControl && partyRef.current.queue.length > 0) onPlayNextQueue();
      return;
    }
    const id = window.setTimeout(() => setUpNextCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => window.clearTimeout(id);
  }, [upNextCountdown, canControl, onPlayNextQueue]);

  const applyAuthority = useCallback((forceSnap: boolean) => {
    const cur = partyRef.current;
    const serverNow = Date.now() + clockDeltaRef.current;
    const expectedSec = computeExpectedPositionSec(cur, serverNow);
    const p = playerRef.current;

    if (fallbackMode || !p || !ytReady) {
      if (forceSnap || Math.abs(fallbackPosRef.current - expectedSec) >= 1.8) {
        fallbackPosRef.current = expectedSec;
      }
      const dMs = Math.round((fallbackPosRef.current - expectedSec) * 1000);
      setDriftMs(dMs);
      setDisplaySec(fallbackPosRef.current);
      onMetricsRef.current({ driftMs: dMs, syncState: Math.abs(dMs) <= 350 ? 'SYNCED' : 'ADJUSTING', positionMs: Math.round(fallbackPosRef.current * 1000) });
      return;
    }

    try {
      if (cur.videoId && loadedVideoRef.current !== cur.videoId) {
        loadedVideoRef.current = cur.videoId;
        setYtErrorCode(null);
        setUpNextCountdown(null);
        if (cur.status === 'PLAYING') p.loadVideoById({ videoId: cur.videoId, startSeconds: expectedSec });
        else p.cueVideoById({ videoId: cur.videoId, startSeconds: expectedSec });
      }
      const localSec = p.getCurrentTime() || 0;
      const dur = p.getDuration() || 0;
      if (dur > 0) setDurationSec(dur);
      setDisplaySec(localSec);

      const plan = planDriftCorrection(cur, localSec, serverNow);
      setDriftMs(plan.driftMs);
      const ytState = p.getPlayerState();
      setYtStateCode(ytState);
      const syncState = ytState === 3 ? 'BUFFERING' : plan.action === 'NONE' ? 'SYNCED' : 'ADJUSTING';
      onMetricsRef.current({ driftMs: plan.driftMs, syncState, positionMs: Math.round(localSec * 1000) });

      const nowMs = Date.now();
      const canSeekNow = forceSnap || (nowMs - lastSeekAtRef.current >= 2_400 && ytState !== 3);
      const baseRate = cur.playbackRate || 1;
      if (cur.status === 'PLAYING') {
        if ((forceSnap && Math.abs(plan.driftMs) >= 450) || (plan.action === 'HARD_SEEK' && canSeekNow)) {
          p.seekTo(expectedSec, true);
          p.setPlaybackRate(baseRate);
          lastSeekAtRef.current = nowMs;
          setDisplaySec(expectedSec);
        } else if (plan.action === 'NUDGE_RATE') {
          const rates = p.getAvailablePlaybackRates?.() ?? [baseRate];
          const nudgeRate = plan.targetRate > baseRate
            ? (rates.find((r) => r > baseRate) ?? baseRate)
            : ([...rates].reverse().find((r) => r < baseRate) ?? baseRate);
          p.setPlaybackRate(nudgeRate);
        } else {
          p.setPlaybackRate(baseRate);
        }
        if (ytState !== 1 && ytState !== 3) {
          p.playVideo();
          window.setTimeout(() => {
            try {
              if (playerRef.current && partyRef.current.status === 'PLAYING' && playerRef.current.getPlayerState() !== 1 && playerRef.current.getPlayerState() !== 3) {
                playerRef.current.mute();
                playerRef.current.playVideo();
                setAutoplayMuted(true);
              }
            } catch { /* ignore */ }
          }, 900);
        }
      } else {
        if (ytState === 1) p.pauseVideo();
        if ((forceSnap && Math.abs(plan.driftMs) >= 350) || (plan.action === 'HARD_SEEK' && canSeekNow)) {
          p.seekTo(expectedSec, true);
          lastSeekAtRef.current = nowMs;
          setDisplaySec(expectedSec);
        }
        p.setPlaybackRate(baseRate);
      }
    } catch { /* transient YouTube iframe error */ }
  }, [fallbackMode, ytReady]);

  useEffect(() => {
    let disposed = false;
    const videoId = party.videoId ?? 'aqz-KE-bpKQ';
    loadYouTubeIframeApi()
      .then((YT) => {
        if (disposed || !hostElRef.current) return;
        loadedVideoRef.current = videoId;
        const startSec = Math.max(0, Math.floor(computeExpectedPositionSec(partyRef.current, Date.now() + clockDeltaRef.current)));
        const player = new YT.Player(hostElRef.current, {
          videoId,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            start: startSec,
            origin: window.location.origin,
          },
          events: {
            onReady: (e) => {
              if (disposed) return;
              playerRef.current = e.target;
              setYtReady(true);
              setFallbackMode(false);
            },
            onStateChange: (e) => {
              setYtStateCode(e.data);
              if (e.data === 0 && partyRef.current.queue.length > 0) {
                setUpNextCountdown(4);
              }
            },
            onError: (e) => { setYtErrorCode(e.data); },
          },
        });
        playerRef.current = player;
      })
      .catch(() => { if (!disposed) setFallbackMode(true); });

    return () => {
      disposed = true;
      try { playerRef.current?.destroy(); } catch { /* ignore */ }
      playerRef.current = null;
      setYtReady(false);
    };
  }, [party.id]);

  useEffect(() => {
    const versionChanged = party.version !== lastVersionRef.current;
    lastVersionRef.current = party.version;
    if (versionChanged) {
      setYtErrorCode(null);
      setUpNextCountdown(null);
      fallbackPosRef.current = computeExpectedPositionSec(party, Date.now() + clockDeltaRef.current);
    }
    applyAuthority(versionChanged);
  }, [party, applyAuthority]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (fallbackMode && partyRef.current.status === 'PLAYING') {
        fallbackPosRef.current += 0.5 * (partyRef.current.playbackRate || 1);
      }
      applyAuthority(false);
    }, 500);
    return () => window.clearInterval(id);
  }, [applyAuthority, fallbackMode]);

  const currentPosMs = () => {
    try {
      if (playerRef.current && ytReady && !fallbackMode) return Math.round((playerRef.current.getCurrentTime() || 0) * 1000);
    } catch { /* ignore */ }
    return Math.round(fallbackPosRef.current * 1000);
  };

  const handleTogglePlay = () => {
    if (!canControl) return;
    onSyncCommand({ status: party.status === 'PLAYING' ? 'PAUSED' : 'PLAYING', positionMs: currentPosMs() });
  };

  const handleSeek = (nextSec: number) => {
    if (!canControl) return;
    fallbackPosRef.current = nextSec;
    setDisplaySec(nextSec);
    onSyncCommand({ status: party.status, positionMs: Math.round(nextSec * 1000) });
  };

  const handleSwapVideo = (url: string, vid: string) => {
    if (!canControl) return;
    setYtErrorCode(null);
    onSyncCommand({ status: 'PLAYING', positionMs: 0, sourceUrl: url, videoTitle: `YouTube · ${vid}` });
  };

  const thumb = youtubeThumbUrl(party.videoId);
  const nextQueued = party.queue[0] ?? null;

  return (
    <div
      className={s.playerStage}
      data-testid="watch-player-stage"
      data-playback-status={party.status}
      data-party-version={party.version}
      data-authority-pos-ms={party.positionMs}
      data-yt-state={ytStateCode}
      data-sync-position-ms={Math.round(displaySec * 1000)}
      data-sync-drift-ms={driftMs}
      data-video-id={party.videoId ?? ''}
    >
      <div ref={hostElRef} className={s.iframeHost} />

      {fallbackMode && (
        <div className={s.fallbackCanvas} data-testid="watch-player-fallback">
          {thumb && <img src={thumb} alt={party.videoTitle} className={s.fallbackPoster} />}
          <div className={s.fallbackCenter}>
            <strong>{party.videoTitle}</strong>
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
              YouTube · {party.videoId} · {party.status} · {formatWatchClock(displaySec)}
            </span>
          </div>
        </div>
      )}

      <div className={s.clickShield} onDoubleClick={onToggleFullscreen} onClick={handleTogglePlay} />

      {!ytErrorCode && (party.status === 'PAUSED' || ytStateCode === 3) && controlsVisible && (
        <div className={s.statusWhisper} data-testid="watch-status-whisper">
          {ytStateCode === 3 ? (
            <><Loader2 size={13} className="spin" /> Buffering synced stream…</>
          ) : canControl ? (
            <><Pause size={12} /> Paused · Space to play</>
          ) : (
            <><Pause size={12} /> {tr('watch.waitingForHost')}</>
          )}
        </div>
      )}

      {upNextCountdown !== null && nextQueued && (
        <div className={s.upNextCard} onClick={(e) => e.stopPropagation()} data-testid="watch-up-next-card">
          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#f9a8d4' }}>
            UP NEXT IN {upNextCountdown}s
          </span>
          <strong style={{ fontSize: '0.86rem' }}>{nextQueued.title}</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            {canControl && (
              <button type="button" className={s.swapBtn} style={{ height: 32, flex: 1 }} onClick={() => { setUpNextCountdown(null); onPlayNextQueue(); }}>
                Play now
              </button>
            )}
            <button type="button" className={s.skipBtn} style={{ height: 32 }} onClick={() => setUpNextCountdown(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {autoplayMuted && (
        <button
          type="button"
          className={s.unmutePill}
          onClick={() => {
            try { playerRef.current?.unMute(); playerRef.current?.setVolume(Math.round(videoVolume * 100)); } catch { /* ignore */ }
            setAutoplayMuted(false);
            setMuted(false);
          }}
          data-testid="watch-tap-unmute"
        >
          <Volume2 size={15} aria-hidden="true" />
          {tr('watch.tapToUnmute')}
        </button>
      )}

      {ytErrorCode !== null && (
        <YouTubeErrorOverlay
          errorCode={ytErrorCode}
          canControl={canControl}
          hasQueue={party.queue.length > 0}
          onSwapVideo={handleSwapVideo}
          onPlayNextQueue={onPlayNextQueue}
        />
      )}

      <YouTubePlayerControls
        controlsVisible={controlsVisible}
        canControl={canControl}
        status={party.status}
        hasQueue={party.queue.length > 0}
        displaySec={displaySec}
        durationSec={durationSec}
        muted={muted}
        effectiveVol={effectiveVol}
        isFullscreen={isFullscreen}
        onSeek={handleSeek}
        onTogglePlay={handleTogglePlay}
        onPlayNextQueue={onPlayNextQueue}
        onToggleMute={() => setMuted((m) => !m)}
        onVolumeChange={(pct) => {
          setMuted(pct === 0);
          setAutoplayMuted(false);
          try { playerRef.current?.unMute(); playerRef.current?.setVolume(pct); } catch { /* ignore */ }
        }}
        onResync={() => applyAuthority(true)}
        onToggleFullscreen={onToggleFullscreen}
      />
    </div>
  );
}
