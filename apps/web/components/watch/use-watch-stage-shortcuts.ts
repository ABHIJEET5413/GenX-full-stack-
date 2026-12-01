'use client';

import { useEffect } from 'react';

export function useWatchStageShortcuts(opts: {
  isFullscreen: boolean;
  canControl: boolean;
  canUseStageMedia: boolean;
  pushToTalk: boolean;
  onToggleShortcuts: () => void;
  onCloseModals: () => void;
  onToggleFullscreen: () => void;
  onToggleMic: () => void;
  onSetMicExplicit: (on: boolean) => void;
  onToggleCam: () => void;
  onTogglePlayPause: () => void;
}): void {
  const {
    isFullscreen,
    canControl,
    canUseStageMedia,
    pushToTalk,
    onToggleShortcuts,
    onCloseModals,
    onToggleFullscreen,
    onToggleMic,
    onSetMicExplicit,
    onToggleCam,
    onTogglePlayPause,
  } = opts;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.key === '?') { onToggleShortcuts(); return; }
      if (e.key === 'Escape') { onCloseModals(); return; }
      if (pushToTalk && canUseStageMedia && (e.key === 'v' || e.key === 'V') && !e.repeat) {
        e.preventDefault();
        onSetMicExplicit(true);
        return;
      }
      if (!isFullscreen && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); onToggleFullscreen(); }
      if (!isFullscreen && canUseStageMedia && (e.key === 'm' || e.key === 'M')) { e.preventDefault(); onToggleMic(); }
      if (!isFullscreen && canUseStageMedia && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); onToggleCam(); }
      if (e.key === ' ' && canControl) { e.preventDefault(); onTogglePlayPause(); }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (pushToTalk && (e.key === 'v' || e.key === 'V')) onSetMicExplicit(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    isFullscreen,
    canControl,
    canUseStageMedia,
    pushToTalk,
    onToggleShortcuts,
    onCloseModals,
    onToggleFullscreen,
    onToggleMic,
    onSetMicExplicit,
    onToggleCam,
    onTogglePlayPause,
  ]);
}
