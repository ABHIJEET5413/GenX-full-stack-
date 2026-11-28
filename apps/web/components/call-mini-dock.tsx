'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@genx/ui-kit';
import { formatCallDuration } from '../lib/dm-format';
import { useLocale } from './app-providers';
import { FullscreenIcon, MicIcon, MicOffIcon, PhoneEndIcon } from './call-icons';
import s from './call-pip.module.css';

export function CallMiniDock({
  peerName,
  peerAvatarUrl,
  isVideo,
  remoteStream,
  remoteCameraOff,
  muted,
  elapsedSec,
  statusText,
  onExpand,
  onToggleMute,
  onEnd,
}: {
  peerName: string;
  peerAvatarUrl: string | null;
  isVideo: boolean;
  remoteStream: MediaStream | null;
  remoteCameraOff: boolean;
  muted: boolean;
  elapsedSec: number;
  statusText: string;
  onExpand: () => void;
  onToggleMute: () => void;
  onEnd: () => void;
}) {
  const { tr } = useLocale();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragStateRef = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);
  const [pos, setPos] = useState<{ right: number; bottom: number }>({ right: 20, bottom: 24 });

  const bindVideoRef = (el: HTMLVideoElement | null) => {
    videoRef.current = el;
    const target = remoteStream && !remoteCameraOff ? remoteStream : null;
    if (el && el.srcObject !== target) {
      el.srcObject = target;
      if (target) void el.play().catch(() => undefined);
    }
  };

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const target = remoteStream && !remoteCameraOff ? remoteStream : null;
    if (el.srcObject !== target) el.srcObject = target;
  }, [remoteStream, remoteCameraOff]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.right, origY: pos.bottom, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.hypot(dx, dy) > 6) st.moved = true;
    const maxRight = Math.max(12, window.innerWidth - 260);
    const maxBottom = Math.max(12, window.innerHeight - 210);
    setPos({
      right: Math.min(maxRight, Math.max(12, st.origX - dx)),
      bottom: Math.min(maxBottom, Math.max(12, st.origY - dy)),
    });
  };

  const onPointerUp = () => {
    const st = dragStateRef.current;
    dragStateRef.current = null;
    if (st && !st.moved) onExpand();
  };

  const hasRemoteVideo = Boolean(isVideo && remoteStream && remoteStream.getVideoTracks().length > 0 && !remoteCameraOff);

  return (
    <aside
      className={s.pip}
      style={{ right: `${pos.right}px`, bottom: `${pos.bottom}px` }}
      aria-label={peerName}
    >
      <div
        className={s.videoPreview}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {hasRemoteVideo ? (
          <video ref={bindVideoRef} autoPlay playsInline muted className={s.videoEl} />
        ) : (
          <div className={s.audioStage}>
            <Avatar {...(peerAvatarUrl ? { src: peerAvatarUrl } : {})} name={peerName} size="lg" />
          </div>
        )}
        <span className={s.dockBadge}>{elapsedSec > 0 ? formatCallDuration(elapsedSec) : statusText}</span>
        <button type="button" className={s.expandHint} onClick={onExpand} aria-label={tr('calls.expand')} title={tr('calls.expand')}>
          <FullscreenIcon width={14} height={14} />
        </button>
      </div>

      <div className={s.footer}>
        <div className={s.nameCol} onClick={onExpand} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onExpand(); }}>
          <span className={s.peerName}>{peerName}</span>
          <span className={s.subLabel}>{elapsedSec > 0 ? formatCallDuration(elapsedSec) : statusText}</span>
        </div>
        <div className={s.btns}>
          <button
            type="button"
            className={`${s.circleBtn} ${muted ? s.circleBtnMuted : ''}`}
            onClick={onToggleMute}
            aria-label={muted ? tr('calls.unmuteMic') : tr('calls.muteMic')}
          >
            {muted ? <MicOffIcon width={16} height={16} /> : <MicIcon width={16} height={16} />}
          </button>
          <button
            type="button"
            className={`${s.circleBtn} ${s.circleBtnEnd}`}
            onClick={onEnd}
            aria-label={tr('calls.endCall')}
          >
            <PhoneEndIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
