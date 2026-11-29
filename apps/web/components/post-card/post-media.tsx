'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Heart, Volume2, VolumeX } from 'lucide-react';
import type { MediaAttachment } from '../../lib/social-types';
import styles from './post-card.module.css';

interface PostMediaProps {
  media: MediaAttachment[];
  onDoubleTapLike?: (() => void) | undefined;
  clampAspect?: boolean | undefined;
  stageClassName?: string | undefined;
}

export const clampFeedAspectRatio = (width: number, height: number): string => {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return '4 / 5';
  }
  const raw = width / height;
  const clamped = Math.min(1.91, Math.max(0.8, raw));
  return String(Number(clamped.toFixed(4)));
};

export function PostMedia({
  media,
  onDoubleTapLike,
  clampAspect = true,
  stageClassName,
}: PostMediaProps) {
  const [index, setIndex] = useState(0);
  const [showAlt, setShowAlt] = useState(false);
  const [loadedByIdx, setLoadedByIdx] = useState<Record<number, boolean>>({});
  const [ratioByIdx, setRatioByIdx] = useState<Record<number, string>>({});
  const [muted, setMuted] = useState(true);
  const [popId, setPopId] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapMsRef = useRef(0);

  const count = media.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;
  const current = media[safeIndex];
  const isVideo = Boolean(current?.contentType.startsWith('video/'));

  const prev = () => setIndex((i) => (i <= 0 ? count - 1 : i - 1));
  const next = () => setIndex((i) => (i >= count - 1 ? 0 : i + 1));

  useEffect(() => {
    const vid = videoRef.current;
    const container = stageRef.current;
    if (!vid || !container || !isVideo) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
          void vid.play().catch(() => undefined);
        } else {
          vid.pause();
        }
      },
      { threshold: [0, 0.6, 0.9] },
    );
    observer.observe(container);
    return () => {
      observer.disconnect();
      vid.pause();
    };
  }, [isVideo, safeIndex, current?.url]);

  const triggerHeartPop = () => {
    setPopId((n) => n + 1);
    onDoubleTapLike?.();
  };

  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      next();
    }
  };

  const isInteractiveTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && Boolean(target.closest('button, a'));

  if (!current) {
    return (
      <div className={styles.mediaFrame}>
        <div className={styles.mediaStage} style={{ aspectRatio: '4 / 5' }}>
          <div className={styles.mediaFallback} aria-label="Post media is unavailable">
            <span>No media preview available</span>
          </div>
        </div>
      </div>
    );
  }

  const aspectRatio = ratioByIdx[safeIndex] ?? '4 / 5';
  const isLoaded = Boolean(loadedByIdx[safeIndex]) || !current.url || isVideo;

  return (
    <div
      className={styles.mediaFrame}
      role="region"
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      aria-label="Post media"
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={handleStageKeyDown}
    >
      <div
        ref={stageRef}
        className={stageClassName ? `${styles.mediaStage} ${stageClassName}` : styles.mediaStage}
        style={clampAspect ? { aspectRatio } : undefined}
        onDoubleClick={(e) => {
          if (isInteractiveTarget(e.target)) return;
          triggerHeartPop();
        }}
        onTouchEnd={(e) => {
          if (isInteractiveTarget(e.target)) return;
          const now = Date.now();
          if (now - lastTapMsRef.current > 0 && now - lastTapMsRef.current < 300) {
            triggerHeartPop();
            lastTapMsRef.current = 0;
          } else {
            lastTapMsRef.current = now;
          }
        }}
      >
        {!isLoaded && <div className={styles.mediaShimmer} aria-hidden="true" />}

        {current.url ? (
          isVideo ? (
            <video
              ref={videoRef}
              className={styles.mediaAsset}
              src={current.url}
              muted={muted}
              playsInline
              loop
              preload="metadata"
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                if (v.videoWidth > 0 && v.videoHeight > 0) {
                  setRatioByIdx((prevMap) => ({
                    ...prevMap,
                    [safeIndex]: clampFeedAspectRatio(v.videoWidth, v.videoHeight),
                  }));
                }
              }}
            >
              Your browser cannot play this video.
            </video>
          ) : (
            <>
              <img
                src={current.url}
                alt=""
                aria-hidden="true"
                className={styles.mediaBackdrop}
                decoding="async"
              />
              <img
                src={current.url}
                alt={current.altText || `Post media slide ${safeIndex + 1}`}
                className={styles.mediaAsset}
                loading="lazy"
                decoding="async"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  setLoadedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    setRatioByIdx((prevMap) => ({
                      ...prevMap,
                      [safeIndex]: clampFeedAspectRatio(img.naturalWidth, img.naturalHeight),
                    }));
                  }
                }}
                onError={() => {
                  setLoadedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
                }}
              />
            </>
          )
        ) : (
          <div className={styles.mediaFallback} aria-label="Post media unavailable">
            <span>{current.altText || current.contentType}</span>
          </div>
        )}

        {popId > 0 && (
          <div key={popId} className={styles.heartPopOverlay} aria-hidden="true">
            <Heart
              size={84}
              fill="#ffffff"
              stroke="#ffffff"
              strokeWidth={1.5}
              className={styles.heartPopIcon}
            />
          </div>
        )}

        {isVideo && current.url && (
          <button
            type="button"
            className={styles.muteBtn}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            onClick={() => setMuted((m) => !m)}
          >
            {muted ? (
              <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        )}

        {count > 1 && (
          <>
            <span className={styles.slideCounter} aria-live="polite">
              {safeIndex + 1} / {count}
            </span>
            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowPrev}`}
              onClick={prev}
              aria-label="Previous slide"
            >
              <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowNext}`}
              onClick={next}
              aria-label="Next slide"
            >
              <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
            <div className={styles.dotsRow} role="tablist" aria-label="Media slides">
              {media.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === safeIndex}
                  aria-label={`Slide ${i + 1} of ${count}`}
                  className={`${styles.dotBtn} ${i === safeIndex ? styles.dotBtnActive : ''}`}
                  onClick={() => setIndex(i)}
                />
              ))}
            </div>
          </>
        )}

        {current.altText && (
          <button
            type="button"
            className={styles.altToggle}
            onClick={() => setShowAlt((v) => !v)}
            aria-expanded={showAlt}
          >
            ALT
          </button>
        )}
      </div>

      {showAlt && current.altText && <p className={styles.altCaption}>{current.altText}</p>}
    </div>
  );
}
