'use client';

import {
  ArrowLeft,
  Globe,
  HelpCircle,
  Lock,
  LogOut,
  PanelRightClose,
  PanelRightOpen,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { WatchRoomPrivacy } from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import s from './watch-room-stage.module.css';

export function WatchRoomTopBar({
  title,
  privacy,
  memberCount,
  isHostOrMod,
  isAnonymous,
  controlsVisible,
  socketConnected,
  syncState,
  driftMs,
  panelOpen,
  unreadCount,
  onOpenInvite,
  onOpenSettings,
  onTogglePanel,
  onToggleShortcuts,
  onLeave,
}: {
  title: string;
  privacy: WatchRoomPrivacy;
  memberCount: number;
  isHostOrMod: boolean;
  isAnonymous: boolean;
  controlsVisible: boolean;
  socketConnected: boolean;
  syncState: 'SYNCED' | 'ADJUSTING' | 'BUFFERING';
  driftMs: number;
  panelOpen: boolean;
  unreadCount: number;
  onOpenInvite: () => void;
  onOpenSettings: () => void;
  onTogglePanel: () => void;
  onToggleShortcuts: () => void;
  onLeave: () => void;
}) {
  const { tr } = useLocale();

  const privacyLabel =
    privacy === 'PUBLIC'
      ? tr('watch.privacyPublic')
      : privacy === 'FRIENDS'
        ? tr('watch.privacyFriends')
        : tr('watch.privacyPrivate');

  return (
    <header
      className={`${s.topBar} ${s.topBarFloating} ${!controlsVisible ? s.topBarHidden : ''}`}
      onClick={(e) => e.stopPropagation()}
      data-testid="watch-room-topbar"
    >
      <div className={s.titleGroup}>
        <button
          type="button"
          className={s.iconTopBtn}
          onClick={onLeave}
          aria-label={tr('watch.leaveRoom')}
          title={tr('watch.leaveRoom')}
        >
          <ArrowLeft size={16} />
        </button>

        <span className={s.roomTitle} title={title}>{title}</span>

        <button
          type="button"
          className={s.privacyPill}
          onClick={isHostOrMod ? onOpenSettings : undefined}
          title={isHostOrMod ? 'Click to change room privacy' : privacyLabel}
          data-testid="watch-privacy-pill"
          data-privacy={privacy}
        >
          {privacy === 'PUBLIC' ? <Globe size={11} /> : privacy === 'FRIENDS' ? <Users size={11} /> : <Lock size={11} />}
          <span>{privacyLabel}</span>
          <span style={{ opacity: 0.65 }}>· {memberCount}</span>
        </button>

        <span
          className={`${s.syncPill} ${!socketConnected || syncState !== 'SYNCED' ? s.syncWarn : ''}`}
          title={socketConnected ? `Sync drift: ${Math.abs(driftMs)}ms` : 'Reconnecting'}
          data-testid="watch-sync-pill"
        >
          {socketConnected ? <Wifi size={11} /> : <WifiOff size={11} />}
          <span>
            {!socketConnected
              ? tr('watch.syncReconnecting')
              : syncState === 'BUFFERING'
                ? 'Buffering…'
                : syncState === 'SYNCED'
                  ? `${tr('watch.syncSynced')} · ${Math.abs(driftMs)}ms`
                  : tr('watch.syncAdjusting')}
          </span>
        </span>
      </div>

      <div className={s.actionsGroup}>
        {isHostOrMod && !isAnonymous && (
          <button
            type="button"
            className={`${s.barBtn} ${s.inviteBtn}`}
            onClick={onOpenInvite}
            aria-label={tr('watch.inviteFriends')}
            data-testid="watch-open-invite-btn"
          >
            <UserPlus size={14} />
            <span className={s.barBtnLabel}>{tr('watch.inviteFriends')}</span>
          </button>
        )}

        <button
          type="button"
          className={s.iconTopBtn}
          onClick={onTogglePanel}
          aria-label="Toggle room panel"
          title="Toggle chat & people panel"
          data-testid="watch-panel-toggle"
          style={{ position: 'relative' }}
        >
          {panelOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
          {!panelOpen && unreadCount > 0 && (
            <span className={s.unreadDot}>{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>

        <button
          type="button"
          className={`${s.iconTopBtn} ${s.shortcutsBtn}`}
          onClick={onToggleShortcuts}
          aria-label={tr('watch.shortcutsTitle')}
          title={tr('watch.shortcutsTitle')}
        >
          <HelpCircle size={15} />
        </button>

        <button
          type="button"
          className={`${s.barBtn} ${s.leaveBtn}`}
          onClick={onLeave}
          aria-label={tr('watch.leaveRoom')}
          data-testid="watch-leave-btn"
        >
          <LogOut size={14} />
          <span className={s.barBtnLabel}>{tr('watch.leaveRoom')}</span>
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
      <div style={{ width: 'min(380px, 100%)', borderRadius: 20, background: '#121322', border: '1px solid rgba(255,255,255,0.14)', padding: 20, display: 'grid', gap: 10 }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ margin: 0 }}>{tr('watch.shortcutsTitle')}</h3>
        <div style={{ display: 'grid', gap: 7, fontSize: '0.84rem', color: 'rgba(255,255,255,0.84)' }}>
          <div><strong>Space</strong> — Play / Pause</div>
          <div><strong>F</strong> — Toggle full screen</div>
          <div><strong>M</strong> — Toggle microphone</div>
          <div><strong>Hold V</strong> — Push-to-Talk (when enabled)</div>
          <div><strong>C</strong> — Toggle camera</div>
          <div><strong>Type in full screen / T</strong> — Floating quick chat</div>
          <div><strong>/</strong> — Open Couple & Room Tricks menu</div>
          <div><strong>Esc</strong> — Dismiss floating chat or modal</div>
        </div>
      </div>
    </div>
  );
}
