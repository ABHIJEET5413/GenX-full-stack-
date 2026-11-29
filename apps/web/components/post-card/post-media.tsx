'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronLeft, ChevronRight, Heart, ImageOff, RefreshCw, User, Volume2, VolumeX } from 'lucide-react';
import type { MediaAttachment } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import styles from './post-card.module.css';

const MUTE_STORAGE_KEY = 'genx:media-muted';
const MUTE_SYNC_EVENT = 'genx:media-mute-sync';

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
  const { tr } = useLocale();
  const [index, setIndex] = useState(0);
  const [showAlt, setShowAlt] = useState(false);
  const [loadedByIdx, setLoadedByIdx] = useState<Record<number, boolean>>({});
  const [failedByIdx, setFailedByIdx] = useState<Record<number, boolean>>({});
  const [retryByIdx, setRetryByIdx] = useState<Record<number, number>>({});
  const [ratioByIdx, setRatioByIdx] = useState<Record<number, string>>({});
  const [muted, setMuted] = useState(true);
  const [showTags, setShowTags] = useState(false);
  const [popId, setPopId] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapMsRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try { if (window.sessionStorage.getItem(MUTE_STORAGE_KEY) === 'false') setMuted(false); } catch { /* ignore */ }
    const onMuteSync = (event: Event) => {
      const detail = (event as CustomEvent<{ muted: boolean }>).detail;
      if (typeof detail?.muted === 'boolean') setMuted(detail.muted);
    };
    window.addEventListener(MUTE_SYNC_EVENT, onMuteSync);
    return () => window.removeEventListener(MUTE_SYNC_EVENT, onMuteSync);
  }, []);

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (typeof window === 'undefined') return;
    try { window.sessionStorage.setItem(MUTE_STORAGE_KEY, String(nextMuted)); } catch { /* ignore */ }
    window.dispatchEvent(new CustomEvent(MUTE_SYNC_EVENT, { detail: { muted: nextMuted } }));
  };

  const count = media.length;
  const safeIndex = count > 0 ? Math.min(index, count - 1) : 0;
  const current = media[safeIndex];
  const isVideo = Boolean((current?.contentType ?? '').startsWith('video/'));
  const retryCount = retryByIdx[safeIndex] ?? 0;

  const prev = () => setIndex((i) => (i <= 0 ? count - 1 : i - 1));
  const next = () => setIndex((i) => (i >= count - 1 ? 0 : i + 1));

  const retryMedia = () => {
    setFailedByIdx((p) => ({ ...p, [safeIndex]: false }));
    setLoadedByIdx((p) => ({ ...p, [safeIndex]: false }));
    setRetryByIdx((p) => ({ ...p, [safeIndex]: (p[safeIndex] ?? 0) + 1 }));
  };

  useEffect(() => {
    if (!current?.url) return;
    if (!isVideo && imgRef.current?.complete) {
      if (imgRef.current.naturalWidth > 0) {
        setLoadedByIdx((prevMap) => (prevMap[safeIndex] ? prevMap : { ...prevMap, [safeIndex]: true }));
        setRatioByIdx((prevMap) =>
          prevMap[safeIndex]
            ? prevMap
            : { ...prevMap, [safeIndex]: clampFeedAspectRatio(imgRef.current!.naturalWidth, imgRef.current!.naturalHeight) },
        );
      } else {
        setLoadedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
        setFailedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
      }
    } else if (isVideo && videoRef.current && videoRef.current.readyState >= 1) {
      setLoadedByIdx((prevMap) => (prevMap[safeIndex] ? prevMap : { ...prevMap, [safeIndex]: true }));
    }
  }, [safeIndex, current?.url, isVideo, retryCount]);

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

  const frameClass = clampAspect ? styles.mediaFrame : `${styles.mediaFrame} ${styles.mediaFrameFill}`;
  const fullStageClass = stageClassName ? `${styles.mediaStage} ${stageClassName}` : styles.mediaStage;

  if (!current) {
    return (
      <div className={frameClass}>
        <div className={fullStageClass} style={clampAspect ? { aspectRatio: '4 / 5' } : undefined}>
          <div className={styles.mediaFallback} role="status" aria-label={tr('feed.imageUnavailable')}>
            <ImageOff size={28} strokeWidth={1.6} aria-hidden="true" />
            <span>{tr('feed.imageUnavailable')}</span>
          </div>
        </div>
      </div>
    );
  }

  const aspectRatio = ratioByIdx[safeIndex] ?? '4 / 5';
  const hasFailed = Boolean(failedByIdx[safeIndex]);
  const isLoaded = Boolean(loadedByIdx[safeIndex]) || !current.url || hasFailed;

  return (
    <div
      className={frameClass}
      role="region"
      aria-roledescription={count > 1 ? 'carousel' : undefined}
      aria-label="Post media"
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={handleStageKeyDown}
    >
      <div
        ref={stageRef}
        className={fullStageClass}
        style={clampAspect ? { aspectRatio } : undefined}
        onDoubleClick={(e) => {
          if (isInteractiveTarget(e.target)) return;
          triggerHeartPop();
        }}
        onTouchStart={(e) => {
          const touch = e.changedTouches[0];
          if (!touch) return;
          touchStartXRef.current = touch.clientX;
          touchStartYRef.current = touch.clientY;
        }}
        onTouchEnd={(e) => {
          if (isInteractiveTarget(e.target)) return;
          const touch = e.changedTouches[0];
          if (touch && touchStartXRef.current !== null && touchStartYRef.current !== null && count > 1) {
            const dx = touch.clientX - touchStartXRef.current;
            const dy = touch.clientY - touchStartYRef.current;
            touchStartXRef.current = null;
            touchStartYRef.current = null;
            if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) next();
              else prev();
              return;
            }
          }
          const now = Date.now();
          if (now - lastTapMsRef.current > 0 && now - lastTapMsRef.current < 300) {
            triggerHeartPop();
            lastTapMsRef.current = 0;
          } else {
            lastTapMsRef.current = now;
          }
        }}
      >
        {!isLoaded && !hasFailed && <div className={styles.mediaShimmer} aria-label="Loading media" />}

        {current.url && !hasFailed ? (
          isVideo ? (
            <video
              key={`${safeIndex}-${retryCount}`}
              ref={videoRef}
              className={styles.mediaAsset}
              src={current.url}
              muted={muted}
              controls={!clampAspect}
              playsInline
              loop
              preload="metadata"
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                setLoadedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
                if (v.videoWidth > 0 && v.videoHeight > 0) {
                  setRatioByIdx((prevMap) => ({
                    ...prevMap,
                    [safeIndex]: clampFeedAspectRatio(v.videoWidth, v.videoHeight),
                  }));
                }
              }}
              onError={() => {
                setLoadedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
                setFailedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
              }}
            >
              Your browser cannot play this video.
            </video>
          ) : (
            <>
              {clampAspect && (
                <img
                  key={`bg-${safeIndex}-${retryCount}`}
                  src={current.url}
                  alt=""
                  aria-hidden="true"
                  className={styles.mediaBackdrop}
                  decoding="async"
                />
              )}
              <img
                key={`fg-${safeIndex}-${retryCount}`}
                ref={imgRef}
                src={current.url}
                alt={current.altText || `Post media slide ${safeIndex + 1}`}
                className={styles.mediaAsset}
                loading={clampAspect ? 'lazy' : 'eager'}
                decoding="async"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  setFailedByIdx((prevMap) => (prevMap[safeIndex] ? { ...prevMap, [safeIndex]: false } : prevMap));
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
                  setFailedByIdx((prevMap) => ({ ...prevMap, [safeIndex]: true }));
                }}
              />
            </>
          )
        ) : (
          <div className={styles.mediaFallback} role="status" aria-label={isVideo ? tr('feed.videoUnavailable') : tr('feed.imageUnavailable')}>
            <ImageOff size={28} strokeWidth={1.6} aria-hidden="true" />
            <span>{isVideo ? tr('feed.videoUnavailable') : tr('feed.imageUnavailable')}</span>
            {current.url && (
              <button type="button" className={styles.mediaRetryBtn} onClick={retryMedia}>
                <RefreshCw size={13} strokeWidth={2} style={{ marginRight: 6, verticalAlign: '-2px' }} aria-hidden="true" />
                {tr('feed.retry')}
              </button>
            )}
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
          <button type="button" className={styles.muteBtn} aria-label={muted ? 'Unmute video' : 'Mute video'} onClick={toggleMute}>
            {muted ? <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" /> : <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />}
          </button>
        )}

        {showTags && current.taggedUsers && current.taggedUsers.length > 0 && (
          <div className={styles.tagPinsOverlay}>
            {current.taggedUsers.map((tag) => (
              <Link key={tag.username} href={`/u/${encodeURIComponent(tag.username)}`} className={styles.tagPinPill} style={{ left: `${tag.x * 100}%`, top: `${tag.y * 100}%` }}>
                @{tag.username}
              </Link>
            ))}
          </div>
        )}

        {current.taggedUsers && current.taggedUsers.length > 0 && (
          <button type="button" className={styles.tagBadgeBtn} aria-label={tr('home.taggedPeople')} aria-pressed={showTags} onClick={() => setShowTags((v) => !v)}>
            <User size={14} strokeWidth={2} aria-hidden="true" />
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
