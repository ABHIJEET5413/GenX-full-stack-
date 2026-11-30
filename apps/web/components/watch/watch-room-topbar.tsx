'use client';

import {
  HelpCircle,
  LogOut,
  Mic,
  MicOff,
  PanelRightClose,
  PanelRightOpen,
  Sliders,
  UserPlus,
  Video,
  VideoOff,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useLocale } from '../app-providers';
import s from './watch-room-stage.module.css';

export function WatchRoomTopBar({
  title,
  isHost,
  isFullscreen,
  controlsVisible,
  socketConnected,
  syncState,
  driftMs,
  micEnabled,
  camEnabled,
  mediaBusy,
  panelOpen,
  onOpenInvite,
  onToggleMic,
  onToggleCam,
  onOpenDevices,
  onTogglePanel,
  onToggleShortcuts,
  onLeave,
}: {
  title: string;
  isHost: boolean;
  isFullscreen: boolean;
  controlsVisible: boolean;
  socketConnected: boolean;
  syncState: 'SYNCED' | 'ADJUSTING' | 'BUFFERING';
  driftMs: number;
  micEnabled: boolean;
  camEnabled: boolean;
  mediaBusy: boolean;
  panelOpen: boolean;
  onOpenInvite: () => void;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onOpenDevices: () => void;
  onTogglePanel: () => void;
  onToggleShortcuts: () => void;
  onLeave: () => void;
}) {
  const { tr } = useLocale();

  return (
    <header className={`${s.topBar} ${isFullscreen ? s.topBarFloating : ''} ${isFullscreen && !controlsVisible ? s.topBarHidden : ''}`}>
      <div className={s.titleGroup}>
        <span className={s.roomTitle} title={title}>{title}</span>
        <span className={`${s.syncPill} ${!socketConnected || syncState !== 'SYNCED' ? s.syncWarn : ''}`} data-testid="watch-sync-pill">
          {socketConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
          {!socketConnected
            ? tr('watch.syncReconnecting')
            : syncState === 'SYNCED'
              ? `${tr('watch.syncSynced')} · ${Math.abs(driftMs)}ms`
              : tr('watch.syncAdjusting')}
        </span>
      </div>

      <div className={s.actionsGroup}>
        {isHost && (
          <button type="button" className={`${s.barBtn} ${s.inviteBtn}`} onClick={onOpenInvite} aria-label={tr('watch.inviteFriends')} data-testid="watch-open-invite-btn">
            <UserPlus size={14} /> <span className={s.barBtnLabel}>{tr('watch.inviteFriends')}</span>
          </button>
        )}
        <button
          type="button"
          className={`${s.barBtn} ${micEnabled ? s.barBtnActive : ''}`}
          disabled={mediaBusy}
          onClick={onToggleMic}
          aria-pressed={micEnabled}
          aria-label={micEnabled ? tr('watch.micOn') : tr('watch.micOff')}
          data-testid="watch-mic-toggle"
        >
          {micEnabled ? <Mic size={14} /> : <MicOff size={14} />}
          <span className={s.barBtnLabel}>{micEnabled ? tr('watch.micOn') : tr('watch.micOff')}</span>
        </button>
        <button
          type="button"
          className={`${s.barBtn} ${camEnabled ? s.barBtnActive : ''}`}
          disabled={mediaBusy}
          onClick={onToggleCam}
          aria-pressed={camEnabled}
          aria-label={camEnabled ? tr('watch.camOn') : tr('watch.camOff')}
          data-testid="watch-cam-toggle"
        >
          {camEnabled ? <Video size={14} /> : <VideoOff size={14} />}
          <span className={s.barBtnLabel}>{camEnabled ? tr('watch.camOn') : tr('watch.camOff')}</span>
        </button>
        <button type="button" className={s.barBtn} onClick={onOpenDevices} aria-label={tr('watch.devicesTitle')} data-testid="watch-devices-btn">
          <Sliders size={14} />
        </button>
        <button type="button" className={s.barBtn} onClick={onTogglePanel} aria-label="Toggle chat panel" data-testid="watch-panel-toggle">
          {panelOpen ? <PanelRightClose size={14} /> : <PanelRightOpen size={14} />}
        </button>
        <button type="button" className={`${s.barBtn} ${s.shortcutsBtn}`} onClick={onToggleShortcuts} aria-label={tr('watch.shortcutsTitle')}>
          <HelpCircle size={14} />
        </button>
        <button type="button" className={`${s.barBtn} ${s.leaveBtn}`} onClick={onLeave} aria-label={tr('watch.leaveRoom')} data-testid="watch-leave-btn">
          <LogOut size={14} /> <span className={s.barBtnLabel}>{tr('watch.leaveRoom')}</span>
        </button>
      </div>
    </header>
  );
}

export function WatchShortcutsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { tr } = useLocale();
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1300, background: 'rgba(5,6,12,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={onClose}>
      <div style={{ width: 'min(360px, 100%)', borderRadius: 18, background: '#121322', border: '1px solid rgba(255,255,255,0.14)', padding: 20, display: 'grid', gap: 10 }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0 }}>{tr('watch.shortcutsTitle')}</h3>
        <div style={{ display: 'grid', gap: 6, fontSize: '0.84rem', color: 'rgba(255,255,255,0.82)' }}>
          <div><strong>Space</strong> — Play / Pause</div>
          <div><strong>F</strong> — Toggle full screen</div>
          <div><strong>M</strong> — Toggle microphone</div>
          <div><strong>C</strong> — Toggle camera</div>
          <div><strong>Type in full screen / T</strong> — Floating quick chat</div>
          <div><strong>Esc</strong> — Dismiss floating chat or modal</div>
        </div>
      </div>
    </div>
  );
}
