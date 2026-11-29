'use client';

import Link from 'next/link';
import { useRef, type PointerEvent, type TouchEvent } from 'react';
import { MoreHorizontal, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { Badge } from '@genx/ui-kit';
import type { StoryDetail } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import styles from '../../app/stories/[id]/story-viewer.module.css';

interface StoryViewerStageProps {
  story: StoryDetail;
  authorLabel: string;
  slideIndex: number;
  progressPct: number;
  paused: boolean;
  muted: boolean;
  onTogglePause: () => void;
  onHoldPause: (held: boolean) => void;
  onToggleMute: () => void;
  onPrev: () => void;
  onNext: () => void;
  onVideoEnded: () => void;
  onVideoProgress: (pct: number) => void;
  onOpenMenu: () => void;
}

export function StoryViewerStage({
  story,
  authorLabel,
  slideIndex,
  progressPct,
  paused,
  muted,
  onTogglePause,
  onHoldPause,
  onToggleMute,
  onPrev,
  onNext,
  onVideoEnded,
  onVideoProgress,
  onOpenMenu,
}: StoryViewerStageProps) {
  const { tr } = useLocale();
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const heldRef = useRef(false);
  const activeMedia = story.media[slideIndex];
  const isVideo = Boolean(activeMedia?.contentType.startsWith('video/'));

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button, a')) return;
    heldRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      heldRef.current = true;
      onHoldPause(true);
    }, 180);
  };

  const releaseHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (heldRef.current) {
      heldRef.current = false;
      onHoldPause(false);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.changedTouches[0];
    if (t) swipeStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    releaseHold();
    const start = swipeStartRef.current;
    const t = e.changedTouches[0];
    swipeStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <div
      className={styles.stageCard}
      onPointerDown={handlePointerDown}
      onPointerUp={releaseHold}
      onPointerCancel={releaseHold}
      onPointerLeave={releaseHold}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      data-testid="story-stage"
    >
      <div className={styles.stageOverlayTop}>
        <div className={styles.progressRow} aria-label="Story slides">
          {story.media.map((m, idx) => {
            const widthPct = idx < slideIndex ? 100 : idx === slideIndex ? progressPct : 0;
            return (
              <div key={m.mediaId} className={styles.progressTrack}>
                <div className={styles.progressFill} style={{ width: `${widthPct}%` }} />
              </div>
            );
          })}
        </div>

        <div className={styles.stageControlsRow}>
          <div className={styles.stageAuthorMeta}>
            <span>{authorLabel}</span>
            {story.audience === 'CLOSE_FRIENDS' && <Badge variant="success">{tr('home.closeFriendsRing')}</Badge>}
          </div>
          <div className={styles.stageBtnGroup}>
            <button
              type="button"
              className={styles.stageIconBtn}
              aria-label={paused ? tr('home.resumeStory') : tr('home.pauseStory')}
              aria-pressed={paused}
              onClick={onTogglePause}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            {isVideo && (
              <button
                type="button"
                className={styles.stageIconBtn}
                aria-label={muted ? 'Unmute' : 'Mute'}
                onClick={onToggleMute}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            )}
            <button
              type="button"
              className={styles.stageIconBtn}
              aria-label={tr('feed.moreOptions')}
              onClick={onOpenMenu}
            >
              <MoreHorizontal size={16} />
            </button>
            <Link href="/" className={styles.stageIconBtn} aria-label="Close story viewer">
              <X size={16} />
            </Link>
          </div>
        </div>
      </div>

      {activeMedia?.url ? (
        isVideo ? (
          <video
            key={activeMedia.mediaId}
            className={styles.media}
            src={activeMedia.url}
            autoPlay
            muted={muted}
            playsInline
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration > 0) onVideoProgress(Math.min(100, (v.currentTime / v.duration) * 100));
            }}
            onEnded={onVideoEnded}
          />
        ) : (
          <img className={styles.media} src={activeMedia.url} alt={`Story slide ${slideIndex + 1}`} />
        )
      ) : (
        <p style={{ color: '#cbd5e1', padding: 24, textAlign: 'center' }}>
          Media preview unavailable without object storage signer
        </p>
      )}

      <button
        type="button"
        className={styles.tapZonePrev}
        aria-label="Previous slide"
        onClick={() => {
          if (!heldRef.current) onPrev();
        }}
      />
      <button
        type="button"
        className={styles.tapZoneNext}
        aria-label="Next slide"
        onClick={() => {
          if (!heldRef.current) onNext();
        }}
      />
    </div>
  );
}
