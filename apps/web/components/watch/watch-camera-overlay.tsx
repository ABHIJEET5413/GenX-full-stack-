'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, GripHorizontal, Mic, MicOff, Video } from 'lucide-react';
import type { Track } from 'livekit-client';
import { useLocale } from '../app-providers';
import type { WatchCameraTile } from './watch-media-engine';
import s from './watch-camera-overlay.module.css';

type DockSize = 'compact' | 'medium' | 'large';

const SIZE_WIDTH: Record<DockSize, number> = {
  compact: 188,
  medium: 272,
  large: 370,
};

function CameraVideoNode({
  track,
  isLocal,
  displayName,
}: {
  track: Track | MediaStreamTrack | null | undefined;
  isLocal: boolean;
  displayName: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !track) return;
    if ('attach' in track && typeof track.attach === 'function') {
      track.attach(el);
      return () => { track.detach(el); };
    }
    if (track instanceof MediaStreamTrack) {
      el.srcObject = new MediaStream([track]);
      return () => { el.srcObject = null; };
    }
    return undefined;
  }, [track]);

  if (!track) {
    return <span className={s.avatarFallback}>{displayName.slice(0, 1).toUpperCase()}</span>;
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={`${s.videoEl} ${isLocal ? s.videoLocal : ''}`}
    />
  );
}

export function WatchCameraOverlay({
  tiles,
  boundsRef,
}: {
  tiles: WatchCameraTile[];
  boundsRef: React.RefObject<HTMLDivElement | null>;
}) {
  const { tr } = useLocale();
  const [hidden, setHidden] = useState(false);
  const [size, setSize] = useState<DockSize>('medium');
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 16, y: 68 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  if (tiles.length === 0) return null;

  if (hidden) {
    return (
      <button
        type="button"
        className={s.collapsedPill}
        onClick={() => setHidden(false)}
        data-testid="watch-show-cameras-btn"
      >
        <Eye size={14} aria-hidden="true" />
        {tr('watch.showCameras')} ({tiles.length})
      </button>
    );
  }

  const width = SIZE_WIDTH[size];
  const cols = tiles.length === 1 ? 1 : size === 'compact' ? 1 : 2;

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const rect = boundsRef.current?.getBoundingClientRect();
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxX = rect ? Math.max(12, rect.width - width - 12) : 800;
    const maxY = rect ? Math.max(56, rect.height - 140) : 500;
    // Dock uses right-aligned x offset for natural top-right default placement.
    const nextX = Math.max(12, Math.min(maxX, dragRef.current.origX - dx));
    const nextY = Math.max(56, Math.min(maxY, dragRef.current.origY + dy));
    setPos({ x: nextX, y: nextY });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      className={s.dock}
      style={{ right: pos.x, top: pos.y, width }}
      onClick={(e) => e.stopPropagation()}
      data-testid="watch-camera-overlay"
      data-camera-size={size}
    >
      <div
        className={s.header}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        data-testid="watch-camera-drag-handle"
      >
        <span className={s.headerLeft}>
          <GripHorizontal size={13} aria-hidden="true" />
          <Video size={12} aria-hidden="true" />
          {tr('watch.camerasTitle')} ({tiles.length})
        </span>
        <span className={s.headerBtns}>
          {(['compact', 'medium', 'large'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              className={`${s.miniBtn} ${size === sz ? s.miniBtnActive : ''}`}
              onClick={() => setSize(sz)}
              data-testid={`watch-camera-size-${sz}`}
            >
              {sz === 'compact' ? 'S' : sz === 'medium' ? 'M' : 'L'}
            </button>
          ))}
          <button
            type="button"
            className={s.miniBtn}
            onClick={() => setHidden(true)}
            aria-label={tr('watch.hideCameras')}
            data-testid="watch-hide-cameras-btn"
          >
            <EyeOff size={12} aria-hidden="true" />
          </button>
        </span>
      </div>

      <div className={s.grid} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {tiles.map((tile) => (
          <div
            key={tile.userId}
            className={`${s.tile} ${tile.speaking ? s.tileSpeaking : ''}`}
            data-testid={`watch-camera-tile-${tile.userId}`}
          >
            <CameraVideoNode track={tile.videoTrack} isLocal={tile.isLocal} displayName={tile.displayName} />
            <div className={s.nameBar}>
              <span className={s.nameText}>{tile.isLocal ? `${tile.displayName} (You)` : tile.displayName}</span>
              {tile.micEnabled ? <Mic size={11} color="#34d399" /> : <MicOff size={11} color="#f87171" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
