'use client';

import { useState } from 'react';
import { Hand, Mic, MicOff, Sliders, Sparkles, Video, VideoOff } from 'lucide-react';
import type { WatchEffectKind } from '../../lib/watch-commands';
import type { WatchReactionEmoji } from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import s from './watch-call-dock.module.css';

const QUICK_REACTIONS: readonly WatchReactionEmoji[] = ['🔥', '😂', '❤️', '😮', '👏', '😭'];
const QUICK_TRICKS: readonly { cmd: WatchEffectKind; icon: string; label: string }[] = [
  { cmd: 'kiss', icon: '💋', label: '/kiss' },
  { cmd: 'hug', icon: '🫂', label: '/hug' },
  { cmd: 'hearts', icon: '💖', label: '/hearts' },
  { cmd: 'petals', icon: '🌸', label: '/petals' },
  { cmd: 'confetti', icon: '🎉', label: '/confetti' },
];

export function WatchCallDock({
  visible,
  isViewOnly,
  canUseStageMedia,
  needsStageApproval,
  handRaised,
  micEnabled,
  camEnabled,
  mediaBusy,
  pushToTalk,
  onToggleMic,
  onToggleCam,
  onToggleHand,
  onOpenDevices,
  onSendReaction,
  onTriggerQuickEffect,
}: {
  visible: boolean;
  isViewOnly: boolean;
  canUseStageMedia: boolean;
  needsStageApproval: boolean;
  handRaised: boolean;
  micEnabled: boolean;
  camEnabled: boolean;
  mediaBusy: boolean;
  pushToTalk: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onToggleHand: () => void;
  onOpenDevices: () => void;
  onSendReaction: (emoji: WatchReactionEmoji) => void;
  onTriggerQuickEffect: (cmd: WatchEffectKind) => void;
}) {
  const { tr } = useLocale();
  const [trayOpen, setTrayOpen] = useState(false);

  return (
    <div
      className={`${s.dockWrap} ${!visible && !trayOpen ? s.dockHidden : ''}`}
      onClick={(e) => e.stopPropagation()}
      data-testid="watch-call-dock"
    >
      {trayOpen && !isViewOnly && (
        <div className={s.tray} role="toolbar" aria-label="Quick reactions and tricks" data-testid="watch-quick-tricks-tray">
          {QUICK_REACTIONS.map((em) => (
            <button
              key={em}
              type="button"
              className={s.emojiChip}
              onClick={() => { onSendReaction(em); setTrayOpen(false); }}
              aria-label={`React ${em}`}
            >
              {em}
            </button>
          ))}
          <span className={s.divider} />
          {QUICK_TRICKS.map((tk) => (
            <button
              key={tk.cmd}
              type="button"
              className={s.emojiChip}
              title={tk.label}
              onClick={() => { onTriggerQuickEffect(tk.cmd); setTrayOpen(false); }}
              aria-label={`Trigger ${tk.label}`}
              data-testid={`watch-quick-effect-${tk.cmd}`}
            >
              {tk.icon}
            </button>
          ))}
        </div>
      )}

      <div className={s.dockPill}>
        {isViewOnly ? (
          <span style={{ fontSize: '0.76rem', fontWeight: 700, padding: '0 10px', color: 'rgba(255,255,255,0.82)' }} data-testid="watch-view-only-pill">
            {tr('watch.viewOnlyHint')}
          </span>
        ) : needsStageApproval ? (
          <button
            type="button"
            className={`${s.roundBtn} ${handRaised ? s.handRaised : ''}`}
            onClick={onToggleHand}
            aria-pressed={handRaised}
            aria-label={handRaised ? tr('watch.lowerHand') : tr('watch.raiseHand')}
            title={handRaised ? tr('watch.lowerHand') : tr('watch.raiseHand')}
            data-testid="watch-raise-hand-btn"
          >
            <Hand size={18} />
          </button>
        ) : (
          <>
            <button
              type="button"
              className={`${s.roundBtn} ${micEnabled ? s.micActive : ''}`}
              disabled={mediaBusy || !canUseStageMedia}
              onClick={onToggleMic}
              aria-pressed={micEnabled}
              aria-label={micEnabled ? tr('watch.micOn') : tr('watch.micOff')}
              title={pushToTalk ? 'Push-to-Talk active (Hold V)' : micEnabled ? tr('watch.micOn') : tr('watch.micOff')}
              data-testid="watch-mic-toggle"
            >
              {micEnabled ? <Mic size={18} /> : <MicOff size={18} />}
            </button>
            <button
              type="button"
              className={`${s.roundBtn} ${camEnabled ? s.camActive : ''}`}
              disabled={mediaBusy || !canUseStageMedia}
              onClick={onToggleCam}
              aria-pressed={camEnabled}
              aria-label={camEnabled ? tr('watch.camOn') : tr('watch.camOff')}
              title={camEnabled ? tr('watch.camOn') : tr('watch.camOff')}
              data-testid="watch-cam-toggle"
            >
              {camEnabled ? <Video size={18} /> : <VideoOff size={18} />}
            </button>
          </>
        )}

        {!isViewOnly && (
          <button
            type="button"
            className={`${s.roundBtn} ${s.roundBtnSm}`}
            onClick={() => setTrayOpen((v) => !v)}
            aria-expanded={trayOpen}
            aria-label="Reactions and effects"
            title="Reactions & Couple Tricks (/)"
            data-testid="watch-dock-tricks-btn"
          >
            <Sparkles size={16} color={trayOpen ? '#ff2e93' : '#fff'} />
          </button>
        )}

        <button
          type="button"
          className={`${s.roundBtn} ${s.roundBtnSm}`}
          onClick={onOpenDevices}
          aria-label={tr('watch.devicesTitle')}
          title={tr('watch.devicesTitle')}
          data-testid="watch-devices-btn"
        >
          <Sliders size={16} />
        </button>
      </div>
    </div>
  );
}
