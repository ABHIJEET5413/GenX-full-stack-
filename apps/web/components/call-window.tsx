'use client';

import { useEffect, useRef, useState } from 'react';
import { Avatar, Button, Spinner } from '@genx/ui-kit';
import { formatCallDuration } from '../lib/dm-format';
import type { CallQualityLevel } from '../lib/social-types';
import { useLocale } from './app-providers';
import { FullscreenIcon, MinimizeIcon, VideoOffIcon } from './call-icons';
import { CallControlBar, CallQualityBadge } from './call-window-controls';
import s from './call-window.module.css';

type PipCorner = 'br' | 'bl' | 'tr' | 'tl';

export function CallWindow({
  mode,
  phaseLabel,
  connected,
  reconnecting,
  elapsedSec,
  quality,
  peerName,
  peerAvatarUrl,
  localStream,
  remoteStream,
  muted,
  cameraOn,
  remoteCameraOff,
  screenSharing,
  hasMultipleCameras,
  canScreenShare,
  audioOutputs,
  selectedAudioOutputId,
  canSwitchSpeaker,
  permissionIssue,
  onToggleMute,
  onToggleCamera,
  onFlipCamera,
  onToggleScreenShare,
  onSelectAudioOutput,
  onMinimize,
  onEnd,
  onRetryMedia,
  onAudioOnlyFallback,
}: {
  mode: 'AUDIO' | 'VIDEO';
  phaseLabel: string;
  connected: boolean;
  reconnecting: boolean;
  elapsedSec: number;
  quality: CallQualityLevel;
  peerName: string;
  peerAvatarUrl: string | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  muted: boolean;
  cameraOn: boolean;
  remoteCameraOff: boolean;
  screenSharing: boolean;
  hasMultipleCameras: boolean;
  canScreenShare: boolean;
  audioOutputs: MediaDeviceInfo[];
  selectedAudioOutputId: string;
  canSwitchSpeaker: boolean;
  permissionIssue: 'PERMISSION_DENIED' | 'DEVICE_NOT_FOUND' | null;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onFlipCamera: () => void;
  onToggleScreenShare: () => void;
  onSelectAudioOutput: (deviceId: string) => void;
  onMinimize: () => void;
  onEnd: () => void;
  onRetryMedia: () => void;
  onAudioOnlyFallback: () => void;
}) {
  const { tr } = useLocale();
  const isVideo = mode === 'VIDEO';
  const panelRef = useRef<HTMLDivElement | null>(null);
  const stageVideoRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; baseLeft: number; baseTop: number; moved: boolean } | null>(null);

  const [swapped, setSwapped] = useState(false);
  const [chromeVisible, setChromeVisible] = useState(true);
  const [speakerMenuOpen, setSpeakerMenuOpen] = useState(false);
  const [corner, setCorner] = useState<PipCorner>('br');
  const [dragPos, setDragPos] = useState<{ left: number; top: number } | null>(null);

  const resetHideTimer = () => {
    setChromeVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    if (isVideo && connected && !reconnecting) {
      hideTimerRef.current = window.setTimeout(() => setChromeVisible(false), 3_000);
    }
  };

  useEffect(() => {
    resetHideTimer();
    return () => { if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVideo, connected, reconnecting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'm' || e.key === 'M') { e.preventDefault(); onToggleMute(); }
      else if ((e.key === 'v' || e.key === 'V') && isVideo) { e.preventDefault(); onToggleCamera(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVideo, onToggleMute, onToggleCamera]);

  const stageStream = swapped ? localStream : remoteStream;
  const pipStream = swapped ? remoteStream : localStream;
  const stageIsLocal = swapped;
  const stageHasVideo = stageIsLocal ? Boolean(cameraOn && localStream?.getVideoTracks().length) : Boolean(connected && !remoteCameraOff && remoteStream?.getVideoTracks().length);
  const pipIsLocal = !swapped;
  const pipHasVideo = pipIsLocal ? Boolean(cameraOn && localStream?.getVideoTracks().length) : Boolean(connected && !remoteCameraOff && remoteStream?.getVideoTracks().length);

  const bindStreamRef = (refObj: React.MutableRefObject<HTMLVideoElement | null>, stream: MediaStream | null) => (el: HTMLVideoElement | null) => {
    refObj.current = el;
    if (el && el.srcObject !== stream) {
      el.srcObject = stream;
      if (stream) void el.play().catch(() => undefined);
    }
  };

  useEffect(() => { if (stageVideoRef.current && stageVideoRef.current.srcObject !== stageStream) stageVideoRef.current.srcObject = stageStream; }, [stageStream, stageHasVideo]);
  useEffect(() => { if (pipVideoRef.current && pipVideoRef.current.srcObject !== pipStream) pipVideoRef.current.srcObject = pipStream; }, [pipStream, pipHasVideo]);
  useEffect(() => {
    const audioEl = audioElRef.current;
    if (!audioEl) return;
    audioEl.srcObject = remoteStream;
    if (remoteStream) void audioEl.play().catch(() => undefined);
    const sinkable = audioEl as HTMLAudioElement & { setSinkId?: (id: string) => Promise<void> };
    if (selectedAudioOutputId && typeof sinkable.setSinkId === 'function') {
      void sinkable.setSinkId(selectedAudioOutputId).catch(() => undefined);
    }
  }, [remoteStream, selectedAudioOutputId]);

  const pipStyleForCorner = (): Record<string, string> => {
    if (dragPos) return { left: `${dragPos.left}px`, top: `${dragPos.top}px` };
    if (corner === 'tl') return { left: '16px', top: '72px' };
    if (corner === 'tr') return { left: 'calc(100% - 196px)', top: '72px' };
    if (corner === 'bl') return { left: '16px', top: 'calc(100% - 216px)' };
    return { left: 'calc(100% - 196px)', top: 'calc(100% - 216px)' };
  };

  const onPipPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const panelRect = panelRef.current?.getBoundingClientRect();
    const pipRect = e.currentTarget.getBoundingClientRect();
    if (!panelRect) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, baseLeft: pipRect.left - panelRect.left, baseTop: pipRect.top - panelRect.top, moved: false };
  };

  const onPipPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    const panelRect = panelRef.current?.getBoundingClientRect();
    if (!st || !panelRect) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (Math.hypot(dx, dy) > 6) st.moved = true;
    if (!st.moved) return;
    setDragPos({
      left: Math.max(12, Math.min(panelRect.width - 192, st.baseLeft + dx)),
      top: Math.max(66, Math.min(panelRect.height - 132, st.baseTop + dy)),
    });
  };

  const onPipPointerUp = () => {
    const st = dragRef.current;
    const panelRect = panelRef.current?.getBoundingClientRect();
    dragRef.current = null;
    if (!st) return;
    if (!st.moved) { setSwapped((prev) => !prev); return; }
    if (dragPos && panelRect) {
      const isRight = dragPos.left + 90 > panelRect.width / 2;
      const isBottom = dragPos.top + 60 > panelRect.height / 2;
      setCorner(isBottom ? (isRight ? 'br' : 'bl') : isRight ? 'tr' : 'tl');
    }
    setDragPos(null);
  };

  const toggleFullscreen = () => {
    const el = panelRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else if (typeof el.requestFullscreen === 'function') void el.requestFullscreen().catch(() => undefined);
  };

  const controlsProps = {
    isVideo, muted, cameraOn, screenSharing, hasMultipleCameras, canScreenShare, canSwitchSpeaker,
    audioOutputs, selectedAudioOutputId, speakerMenuOpen,
    onToggleSpeakerMenu: () => setSpeakerMenuOpen((v) => !v),
    onSelectAudioOutput: (id: string) => { onSelectAudioOutput(id); setSpeakerMenuOpen(false); },
    onToggleMute, onToggleCamera, onFlipCamera, onToggleScreenShare, onEnd,
  };

  return (
    <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={peerName}>
      <audio ref={audioElRef} autoPlay playsInline />
      {isVideo ? (
        <div ref={panelRef} className={s.videoPanel} onMouseMove={resetHideTimer} onTouchStart={resetHideTimer} onFocusCapture={resetHideTimer}>
          {stageHasVideo ? (
            <video ref={bindStreamRef(stageVideoRef, stageStream)} autoPlay playsInline muted className={`${s.stageVideo} ${stageIsLocal && !screenSharing ? s.mirrored : ''}`} />
          ) : (
            <div className={s.stageFallback}>
              <div className={s.fallbackInner}>
                <Avatar {...(peerAvatarUrl ? { src: peerAvatarUrl } : {})} name={peerName} size="lg" />
                <div className={s.fallbackTitle}>{stageIsLocal ? tr('calls.you') : peerName}</div>
                <div className={s.fallbackSub}>
                  {connected && remoteCameraOff && !stageIsLocal ? tr('calls.peerCameraOff', { name: peerName }) : stageIsLocal && !cameraOn ? tr('calls.cameraOff') : phaseLabel}
                </div>
              </div>
            </div>
          )}

          <div className={`${s.topBar} ${!chromeVisible ? s.chromeHidden : ''}`}>
            <div className={s.peerHeader}>
              <Avatar {...(peerAvatarUrl ? { src: peerAvatarUrl } : {})} name={peerName} size="sm" />
              <div className={s.peerMeta}>
                <span className={s.peerTitle}>{peerName}</span>
                <span className={s.statusRow}><span>{connected ? formatCallDuration(elapsedSec) : phaseLabel}</span></span>
              </div>
            </div>
            <div className={s.topActions}>
              <CallQualityBadge connected={connected} quality={quality} />
              <button type="button" className={s.topIconBtn} onClick={toggleFullscreen} aria-label={tr('calls.fullscreen')} title={tr('calls.fullscreen')}><FullscreenIcon /></button>
              <button type="button" className={s.topIconBtn} onClick={onMinimize} aria-label={tr('calls.minimize')} title={tr('calls.minimize')}><MinimizeIcon /></button>
            </div>
          </div>

          <div
            className={`${s.selfPip} ${dragPos ? s.pipDragging : ''}`}
            style={pipStyleForCorner()}
            onPointerDown={onPipPointerDown}
            onPointerMove={onPipPointerMove}
            onPointerUp={onPipPointerUp}
            role="button"
            tabIndex={0}
            aria-label={tr('calls.swapViews')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSwapped((p) => !p); } }}
          >
            {pipHasVideo ? (
              <video ref={bindStreamRef(pipVideoRef, pipStream)} autoPlay playsInline muted className={`${s.pipVideo} ${pipIsLocal && !screenSharing ? s.mirrored : ''}`} />
            ) : (
              <div className={s.pipFallback}>
                <VideoOffIcon width={18} height={18} />
                <span>{pipIsLocal ? tr('calls.cameraOff') : tr('calls.peerCameraOff', { name: peerName })}</span>
              </div>
            )}
            <span className={s.pipTag}>{pipIsLocal ? tr('calls.you') : peerName}</span>
          </div>

          <div className={`${s.controlsWrap} ${!chromeVisible ? s.chromeHidden : ''}`}><CallControlBar {...controlsProps} /></div>

          {reconnecting && (
            <div className={s.overlayScrim} role="status">
              <div className={s.promptCard}><Spinner size="md" /><strong>{tr('calls.reconnecting')}</strong></div>
            </div>
          )}

          {permissionIssue && (
            <div className={s.overlayScrim} role="alert">
              <div className={s.promptCard}>
                <strong>{tr('calls.permissionTitle')}</strong>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)' }}>{tr('calls.permissionDesc')}</p>
                <div style={{ display: 'grid', gap: 8 }}>
                  <Button type="button" onClick={onRetryMedia}>{tr('calls.retryMedia')}</Button>
                  <Button type="button" variant="secondary" onClick={onAudioOnlyFallback}>{tr('calls.audioOnlyFallback')}</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className={s.audioCard}>
          <div className={s.audioTopBar}>
            <CallQualityBadge connected={connected} quality={quality} />
            <button type="button" className={s.topIconBtn} onClick={onMinimize} aria-label={tr('calls.minimize')} title={tr('calls.minimize')}><MinimizeIcon /></button>
          </div>
          <div className={s.audioCenter}>
            <div className={`${s.audioRings} ${!connected || reconnecting ? s.audioRingsActive : ''}`}>
              <div className={s.audioAvatar}><Avatar {...(peerAvatarUrl ? { src: peerAvatarUrl } : {})} name={peerName} size="lg" /></div>
            </div>
            <strong style={{ fontSize: '1.22rem' }}>{peerName}</strong>
            <span className={s.statusRow}>{reconnecting ? tr('calls.reconnecting') : connected ? formatCallDuration(elapsedSec) : phaseLabel}</span>
          </div>
          <div style={{ position: 'relative' }}><CallControlBar {...controlsProps} /></div>
          {permissionIssue && (
            <div className={s.overlayScrim} role="alert">
              <div className={s.promptCard}>
                <strong>{tr('calls.permissionTitle')}</strong>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--muted)' }}>{tr('calls.permissionDesc')}</p>
                <Button type="button" onClick={onRetryMedia}>{tr('calls.retryMedia')}</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
