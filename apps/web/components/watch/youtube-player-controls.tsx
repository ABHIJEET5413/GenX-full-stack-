'use client';

import { Maximize2, Minimize2, Pause, Play, RefreshCw, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { formatWatchClock } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import s from './youtube-sync-player.module.css';

export function YouTubePlayerControls({
  controlsVisible,
  canControl,
  status,
  hasQueue,
  displaySec,
  durationSec,
  muted,
  effectiveVol,
  isFullscreen,
  onSeek,
  onTogglePlay,
  onPlayNextQueue,
  onToggleMute,
  onVolumeChange,
  onResync,
  onToggleFullscreen,
}: {
  controlsVisible: boolean;
  canControl: boolean;
  status: string;
  hasQueue: boolean;
  displaySec: number;
  durationSec: number;
  muted: boolean;
  effectiveVol: number;
  isFullscreen: boolean;
  onSeek: (nextSec: number) => void;
  onTogglePlay: () => void;
  onPlayNextQueue: () => void;
  onToggleMute: () => void;
  onVolumeChange: (pct: number) => void;
  onResync: () => void;
  onToggleFullscreen: () => void;
}) {
  const { tr } = useLocale();
  const maxDur = Math.max(10, Math.floor(durationSec));

  return (
    <div className={`${s.controlsBar} ${!controlsVisible ? s.controlsHidden : ''}`} onClick={(e) => e.stopPropagation()}>
      <div className={s.scrubberRow}>
        <input
          type="range"
          min={0}
          max={maxDur}
          value={Math.min(Math.floor(displaySec), maxDur)}
          disabled={!canControl}
          onChange={(e) => onSeek(Number(e.target.value))}
          className={s.scrubber}
          aria-label="Seek video"
          data-testid="watch-seek-slider"
        />
        <span className={s.clock}>
          {formatWatchClock(displaySec)} / {formatWatchClock(durationSec)}
        </span>
      </div>

      <div className={s.btnRow}>
        <div className={s.btnGroup}>
          <button
            type="button"
            className={s.ctrlBtn}
            disabled={!canControl}
            onClick={onTogglePlay}
            aria-label={status === 'PLAYING' ? 'Pause' : 'Play'}
            data-testid="watch-play-pause-btn"
          >
            {status === 'PLAYING' ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
            <span className={s.ctrlLabel}>{status === 'PLAYING' ? 'Pause' : 'Play'}</span>
          </button>

          {canControl && hasQueue && (
            <button type="button" className={s.ctrlBtn} onClick={onPlayNextQueue} aria-label="Next video" data-testid="watch-next-queue-btn">
              <SkipForward size={14} />
            </button>
          )}

          <button type="button" className={s.ctrlBtn} onClick={onToggleMute} aria-label="Toggle video audio">
            {muted || effectiveVol === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(effectiveVol * 100)}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className={s.volSlider}
            aria-label={tr('watch.videoVolume')}
          />
        </div>

        <div className={s.btnGroup}>
          <button type="button" className={s.ctrlBtn} onClick={onResync} data-testid="watch-resync-btn">
            <RefreshCw size={13} aria-hidden="true" />
            <span className={s.ctrlLabel}>{tr('watch.syncResync')}</span>
          </button>
          <button
            type="button"
            className={s.ctrlBtn}
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? tr('watch.exitFullscreen') : tr('watch.enterFullscreen')}
            data-testid="watch-fullscreen-btn"
          >
            {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            <span className={s.ctrlLabel}>{isFullscreen ? tr('watch.exitFullscreen') : tr('watch.enterFullscreen')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
