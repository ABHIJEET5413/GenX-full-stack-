import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, ImageOff, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import s from './media-viewer.module.css';

export interface MediaViewerItem {
  id: string;
  type: 'image' | 'video';
  src?: string;
  poster?: string;
  alt?: string;
  render?: () => ReactNode;
}

export interface MediaViewerProps {
  items: readonly MediaViewerItem[];
  aspectRatio?: string;
  initialIndex?: number;
  muted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  onDoubleTapLike?: () => void;
  onSlideChange?: (index: number) => void;
  className?: string;
}

export function MediaViewer({
  items,
  aspectRatio = '4 / 5',
  initialIndex = 0,
  muted: controlledMuted,
  onMutedChange,
  onDoubleTapLike,
  onSlideChange,
  className,
}: MediaViewerProps) {
  const [index, setIndex] = useState(initialIndex);
  const [internalMuted, setInternalMuted] = useState(true);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});
  const [retrySeed, setRetrySeed] = useState(0);
  const [heartKey, setHeartKey] = useState(0);
  const lastTapRef = useRef(0);

  const muted = controlledMuted ?? internalMuted;
  const clamped = Math.max(0, Math.min(index, Math.max(0, items.length - 1)));
  const current = items[clamped];

  useEffect(() => {
    setIndex(initialIndex);
  }, [initialIndex]);

  const go = (next: number) => {
    const target = Math.max(0, Math.min(next, items.length - 1));
    setIndex(target);
    onSlideChange?.(target);
  };

  const triggerLikeBurst = () => {
    if (!onDoubleTapLike) return;
    setHeartKey((k) => k + 1);
    onDoubleTapLike();
  };

  const handleStageTap = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      triggerLikeBurst();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft' && clamped > 0) {
      event.preventDefault();
      go(clamped - 1);
    } else if (event.key === 'ArrowRight' && clamped < items.length - 1) {
      event.preventDefault();
      go(clamped + 1);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    if (onMutedChange) onMutedChange(next);
    else setInternalMuted(next);
  };

  if (!current) return null;

  const itemKey = `${current.id}:${retrySeed}`;
  const isCustom = typeof current.render === 'function';
  const isLoaded = isCustom || Boolean(loadedMap[itemKey]);
  const isFailed = !isCustom && Boolean(failedMap[itemKey]);

  return (
    <div
      className={`${s['stage']} ${className ?? ''}`}
      style={{ aspectRatio }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`Media ${clamped + 1} of ${items.length}`}
      onKeyDown={handleKeyDown}
      onDoubleClick={triggerLikeBurst}
      onTouchEnd={handleStageTap}
    >
      {!isLoaded && !isFailed && <div className={s['shimmer']} aria-hidden="true" />}

      {isFailed ? (
        <div className={s['fallback']}>
          <ImageOff size={28} strokeWidth={1.6} aria-hidden="true" />
          <span>Media unavailable</span>
          <button
            type="button"
            className={s['retryBtn']}
            onClick={() => {
              setFailedMap((prev) => ({ ...prev, [itemKey]: false }));
              setRetrySeed((n) => n + 1);
            }}
          >
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : isCustom ? (
        <div className={s['media']}>{current.render!()}</div>
      ) : current.type === 'video' ? (
        <video
          key={itemKey}
          className={s['media']}
          src={current.src}
          poster={current.poster}
          muted={muted}
          playsInline
          loop
          autoPlay
          onLoadedData={() => setLoadedMap((prev) => ({ ...prev, [itemKey]: true }))}
          onError={() => setFailedMap((prev) => ({ ...prev, [itemKey]: true }))}
        />
      ) : (
        <img
          key={itemKey}
          className={s['media']}
          src={current.src}
          alt={current.alt ?? 'Media'}
          loading="lazy"
          onLoad={() => setLoadedMap((prev) => ({ ...prev, [itemKey]: true }))}
          onError={() => setFailedMap((prev) => ({ ...prev, [itemKey]: true }))}
        />
      )}

      {heartKey > 0 && (
        <div key={heartKey} className={s['heartBurst']} aria-hidden="true">
          <Heart size={76} fill="currentColor" strokeWidth={0} />
        </div>
      )}

      {items.length > 1 && (
        <>
          <span className={s['counter']} aria-hidden="true">
            {clamped + 1}/{items.length}
          </span>
          {clamped > 0 && (
            <button
              type="button"
              className={`${s['navBtn']} ${s['navPrev']}`}
              aria-label="Previous slide"
              onClick={(e) => {
                e.stopPropagation();
                go(clamped - 1);
              }}
            >
              <ChevronLeft size={18} strokeWidth={2.2} />
            </button>
          )}
          {clamped < items.length - 1 && (
            <button
              type="button"
              className={`${s['navBtn']} ${s['navNext']}`}
              aria-label="Next slide"
              onClick={(e) => {
                e.stopPropagation();
                go(clamped + 1);
              }}
            >
              <ChevronRight size={18} strokeWidth={2.2} />
            </button>
          )}
          <div className={s['dots']} aria-hidden="true">
            {items.map((item, idx) => (
              <span key={item.id} className={`${s['dot']} ${idx === clamped ? s['dotActive'] : ''}`} />
            ))}
          </div>
        </>
      )}

      {current.type === 'video' && (
        <button
          type="button"
          className={s['muteBtn']}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          onClick={(e) => {
            e.stopPropagation();
            toggleMute();
          }}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      )}
    </div>
  );
}
