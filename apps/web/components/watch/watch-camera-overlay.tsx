'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Maximize2, Mic, MicOff, Minimize2, Pin, Users } from 'lucide-react';
import type { Track } from 'livekit-client';
import type { WatchCameraTile } from './watch-media-engine';
import s from './watch-camera-overlay.module.css';

type Corner = 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';

function cornerCoords(
  corner: Corner,
  bounds: { width: number; height: number },
  boxW: number,
  boxH: number,
): { x: number; y: number } {
  const compact = bounds.width < 600;
  const padX = compact ? 10 : 14;
  const topSafe = compact ? 52 : 64;
  const bottomSafe = compact ? 92 : 112;
  const maxX = Math.max(padX, bounds.width - boxW - padX);
  const maxY = Math.max(topSafe, bounds.height - boxH - bottomSafe);
  if (corner === 'top-left') return { x: padX, y: topSafe };
  if (corner === 'top-right') return { x: maxX, y: topSafe };
  if (corner === 'bottom-left') return { x: padX, y: maxY };
  return { x: maxX, y: maxY };
}

function nearestCorner(x: number, y: number, bounds: { width: number; height: number }, boxW: number, boxH: number): Corner {
  const cx = x + boxW / 2;
  const cy = y + boxH / 2;
  const isRight = cx >= bounds.width / 2;
  const isBottom = cy >= bounds.height / 2;
  if (isBottom && isRight) return 'bottom-right';
  if (isBottom && !isRight) return 'bottom-left';
  if (!isBottom && !isRight) return 'top-left';
  return 'top-right';
}

function TileVisual({ tile }: { tile: WatchCameraTile }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    const track = tile.videoTrack;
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
  }, [tile.videoTrack]);

  if (!tile.camEnabled || !tile.videoTrack) {
    return (
      <div className={s.avatarStage}>
        {tile.avatarUrl ? (
          <img
            src={tile.avatarUrl}
            alt={tile.displayName}
            className={`${s.avatarCircle} ${tile.speaking ? s.avatarSpeakingRing : ''}`}
          />
        ) : (
          <span className={`${s.avatarCircle} ${tile.speaking ? s.avatarSpeakingRing : ''}`}>
            {tile.displayName.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className={`${s.videoEl} ${tile.isLocal ? s.videoLocal : ''}`}
    />
  );
}

export function WatchCameraOverlay({
  tiles,
  boundsRef,
  controlsVisible,
}: {
  tiles: WatchCameraTile[];
  boundsRef: React.RefObject<HTMLDivElement | null>;
  controlsVisible: boolean;
}) {
  const [selfHidden, setSelfHidden] = useState(false);
  const [selfCorner, setSelfCorner] = useState<Corner>('bottom-right');
  const [selfPos, setSelfPos] = useState<{ x: number; y: number } | null>(null);
  const [selfDragging, setSelfDragging] = useState(false);

  const [remotesCollapsed, setRemotesCollapsed] = useState(false);
  const [remoteCorner, setRemoteCorner] = useState<Corner>('top-right');
  const [remotePos, setRemotePos] = useState<{ x: number; y: number } | null>(null);
  const [remoteDragging, setRemoteDragging] = useState(false);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const dragSelfRef = useRef<{ sx: number; sy: number; ox: number; oy: number; pointerId: number; moved: boolean } | null>(null);
  const dragRemoteRef = useRef<{ sx: number; sy: number; ox: number; oy: number; pointerId: number; moved: boolean } | null>(null);

  const selfTile = tiles.find((t) => t.isLocal) ?? null;
  const remoteTiles = tiles
    .filter((t) => !t.isLocal)
    .sort((a, b) => (a.userId === pinnedId ? -1 : b.userId === pinnedId ? 1 : 0));

  const getBounds = () => {
    const r = boundsRef.current?.getBoundingClientRect();
    return { width: r?.width || 960, height: r?.height || 540 };
  };

  useEffect(() => {
    const snapAll = () => {
      const b = getBounds();
      const compact = b.width < 600;
      const selfW = compact ? 104 : 152;
      const selfH = compact ? 66 : 96;
      const remW = compact ? (expandedId ? 164 : 104) : (expandedId ? 248 : 148);
      const remH = compact ? 92 : 130;
      setSelfPos(cornerCoords(selfCorner, b, selfW, selfH));
      setRemotePos(cornerCoords(remoteCorner, b, remW, remH));
    };
    snapAll();
    const el = boundsRef.current;
    const ro = typeof ResizeObserver !== 'undefined' && el ? new ResizeObserver(snapAll) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', snapAll);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', snapAll);
    };
  }, [boundsRef, selfCorner, remoteCorner, expandedId]);

  if (tiles.length === 0) return null;

  const initBounds = getBounds();
  const compactNow = initBounds.width < 600;
  const selfStylePos = selfPos ?? cornerCoords(selfCorner, initBounds, compactNow ? 104 : 152, compactNow ? 66 : 96);
  const remoteStylePos = remotePos ?? cornerCoords(remoteCorner, initBounds, compactNow ? 104 : 148, compactNow ? 92 : 120);

  return (
    <div data-testid="watch-camera-overlay">
      {/* Floating Remote Participant Tiles (FaceTime / WhatsApp style) */}
      {remoteTiles.length > 0 &&
        (remotesCollapsed ? (
          <button
            type="button"
            className={s.collapsedAvatarPill}
            style={{ right: 14, top: 64 }}
            onClick={(e) => { e.stopPropagation(); setRemotesCollapsed(false); }}
            data-testid="watch-expand-remote-tiles"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center' }}>
              {remoteTiles.slice(0, 4).map((t) => (
                <span key={t.userId} className={`${s.miniAvatar} ${t.speaking ? s.avatarSpeakingRing : ''}`}>
                  {t.displayName.slice(0, 1).toUpperCase()}
                </span>
              ))}
            </span>
            <Users size={13} aria-hidden="true" />
            <span>{remoteTiles.length}</span>
          </button>
        ) : (
          <div
            className={`${s.floatingCluster} ${remoteDragging ? s.dragging : ''} ${!controlsVisible ? s.idleSoft : ''}`}
            style={{ left: remoteStylePos.x, top: remoteStylePos.y }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              dragRemoteRef.current = { sx: e.clientX, sy: e.clientY, ox: remoteStylePos.x, oy: remoteStylePos.y, pointerId: e.pointerId, moved: false };
            }}
            onPointerMove={(e) => {
              const d = dragRemoteRef.current;
              if (!d) return;
              const dx = e.clientX - d.sx;
              const dy = e.clientY - d.sy;
              if (!d.moved) {
                if (Math.hypot(dx, dy) < 6) return;
                d.moved = true;
                setRemoteDragging(true);
                try { e.currentTarget.setPointerCapture(d.pointerId); } catch { /* ignore */ }
              }
              const b = getBounds();
              const w = b.width < 600 ? (expandedId ? 164 : 104) : (expandedId ? 248 : 148);
              const nx = Math.max(10, Math.min(b.width - w - 10, d.ox + dx));
              const ny = Math.max(52, Math.min(b.height - 110, d.oy + dy));
              setRemotePos({ x: nx, y: ny });
            }}
            onPointerUp={() => {
              const d = dragRemoteRef.current;
              dragRemoteRef.current = null;
              if (!d || !d.moved) return;
              setRemoteDragging(false);
              const b = getBounds();
              const compact = b.width < 600;
              const w = compact ? (expandedId ? 164 : 104) : (expandedId ? 248 : 148);
              const h = compact ? 92 : 120;
              const cur = remotePos ?? remoteStylePos;
              const nextC = nearestCorner(cur.x, cur.y, b, w, h);
              setRemoteCorner(nextC);
              setRemotePos(cornerCoords(nextC, b, w, h));
            }}
            data-testid="watch-remote-tiles"
            data-snap-corner={remoteCorner}
          >
            <div className={s.clusterControls}>
              <button
                type="button"
                className={s.iconChip}
                onClick={() => setRemotesCollapsed(true)}
                aria-label="Collapse participant tiles to avatars"
                data-testid="watch-collapse-remote-tiles"
              >
                <Minimize2 size={11} />
              </button>
            </div>
            {remoteTiles.slice(0, 5).map((tile) => {
              const isExpanded = expandedId === tile.userId;
              const isPinned = pinnedId === tile.userId;
              return (
                <div
                  key={tile.userId}
                  className={`${s.remoteTile} ${isExpanded ? s.remoteExpanded : ''} ${tile.speaking ? s.tileSpeaking : ''}`}
                  onClick={() => setExpandedId((cur) => (cur === tile.userId ? null : tile.userId))}
                  data-testid={`watch-camera-tile-${tile.userId}`}
                  data-expanded={isExpanded ? 'true' : 'false'}
                >
                  <TileVisual tile={tile} />
                  <div className={s.hoverTools}>
                    <button
                      type="button"
                      className={`${s.iconChip} ${isPinned ? s.iconChipActive : ''}`}
                      onClick={(e) => { e.stopPropagation(); setPinnedId((cur) => (cur === tile.userId ? null : tile.userId)); }}
                      aria-label={isPinned ? 'Unpin participant' : 'Pin participant'}
                      data-testid={`watch-pin-tile-${tile.userId}`}
                    >
                      <Pin size={11} />
                    </button>
                    <button
                      type="button"
                      className={s.iconChip}
                      onClick={(e) => { e.stopPropagation(); setExpandedId((cur) => (cur === tile.userId ? null : tile.userId)); }}
                      aria-label={isExpanded ? 'Shrink tile' : 'Enlarge tile'}
                    >
                      {isExpanded ? <Minimize2 size={11} /> : <Maximize2 size={11} />}
                    </button>
                  </div>
                  <div className={s.tileFooter}>
                    <span className={s.tileName}>{tile.displayName}</span>
                    {tile.micEnabled ? <Mic size={11} color="#34d399" /> : <MicOff size={11} color="#f87171" />}
                  </div>
                </div>
              );
            })}
          </div>
        ))}

      {/* Mirrored Corner-Snapping Self-View Tile */}
      {selfTile &&
        (selfHidden ? (
          <button
            type="button"
            className={s.selfPeekPill}
            onClick={(e) => { e.stopPropagation(); setSelfHidden(false); }}
            data-testid="watch-show-self-tile"
          >
            <Eye size={13} /> Self view
          </button>
        ) : (
          <div
            className={`${s.selfTile} ${selfDragging ? s.dragging : ''} ${selfTile.speaking ? s.tileSpeaking : ''} ${!controlsVisible ? s.idleSoft : ''}`}
            style={{ left: selfStylePos.x, top: selfStylePos.y }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              dragSelfRef.current = { sx: e.clientX, sy: e.clientY, ox: selfStylePos.x, oy: selfStylePos.y, pointerId: e.pointerId, moved: false };
            }}
            onPointerMove={(e) => {
              const d = dragSelfRef.current;
              if (!d) return;
              const dx = e.clientX - d.sx;
              const dy = e.clientY - d.sy;
              if (!d.moved) {
                if (Math.hypot(dx, dy) < 6) return;
                d.moved = true;
                setSelfDragging(true);
                try { e.currentTarget.setPointerCapture(d.pointerId); } catch { /* ignore */ }
              }
              const b = getBounds();
              const w = b.width < 600 ? 104 : 152;
              const nx = Math.max(10, Math.min(b.width - w - 10, d.ox + dx));
              const ny = Math.max(52, Math.min(b.height - 92, d.oy + dy));
              setSelfPos({ x: nx, y: ny });
            }}
            onPointerUp={() => {
              const d = dragSelfRef.current;
              dragSelfRef.current = null;
              if (!d || !d.moved) return;
              setSelfDragging(false);
              const b = getBounds();
              const compact = b.width < 600;
              const w = compact ? 104 : 152;
              const h = compact ? 66 : 96;
              const cur = selfPos ?? selfStylePos;
              const nextC = nearestCorner(cur.x, cur.y, b, w, h);
              setSelfCorner(nextC);
              setSelfPos(cornerCoords(nextC, b, w, h));
            }}
            data-testid={`watch-camera-tile-${selfTile.userId}`}
            data-self-view="true"
            data-snap-corner={selfCorner}
          >
            <TileVisual tile={selfTile} />
            <div className={s.hoverTools}>
              <button
                type="button"
                className={s.iconChip}
                onClick={(e) => { e.stopPropagation(); setSelfHidden(true); }}
                aria-label="Hide self view"
                data-testid="watch-hide-self-tile"
              >
                <EyeOff size={11} />
              </button>
            </div>
            <div className={s.tileFooter}>
              <span className={s.tileName}>You</span>
              {selfTile.micEnabled ? <Mic size={11} color="#34d399" /> : <MicOff size={11} color="#f87171" />}
            </div>
          </div>
        ))}
    </div>
  );
}
