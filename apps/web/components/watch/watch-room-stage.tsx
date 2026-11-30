'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import {
  watchApi,
  type WatchChatMessageDto,
  type WatchPartyStateDto,
  type WatchPlaybackStatus,
} from '../../lib/watch-api';
import { computeClockDeltaMs, type ClockPingSample } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import { WatchCameraOverlay } from './watch-camera-overlay';
import { WatchDevicesModal } from './watch-devices-modal';
import { WatchFloatingChat, toFloatingMessage, type FloatingMessageItem, type FloatingReactionItem } from './watch-floating-chat';
import { WatchInvitePicker } from './watch-invite-picker';
import { useWatchMediaEngine } from './watch-media-engine';
import { useWatchRoomSocket } from './watch-room-socket';
import { WatchRoomTopBar, WatchShortcutsModal } from './watch-room-topbar';
import { WatchSidebarPanel } from './watch-sidebar-panel';
import { YouTubeSyncPlayer } from './youtube-sync-player';
import s from './watch-room-stage.module.css';

export function WatchRoomStage({
  initialParty,
  myUserId,
  myDisplayName,
  onExitToLobby,
}: {
  initialParty: WatchPartyStateDto;
  myUserId: string;
  myDisplayName: string;
  onExitToLobby: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoBoundsRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const leavingRef = useRef(false);

  const [party, setParty] = useState<WatchPartyStateDto>(initialParty);
  const [messages, setMessages] = useState<WatchChatMessageDto[]>([]);
  const [floatingMessages, setFloatingMessages] = useState<FloatingMessageItem[]>([]);
  const [reactions, setReactions] = useState<FloatingReactionItem[]>([]);
  const [clockDeltaMs, setClockDeltaMs] = useState(0);
  const [driftMs, setDriftMs] = useState(0);
  const [syncState, setSyncState] = useState<'SYNCED' | 'ADJUSTING' | 'BUFFERING'>('SYNCED');
  const [socketConnected, setSocketConnected] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [videoVolume, setVideoVolume] = useState(0.85);
  const [voicesVolume, setVoicesVolume] = useState(1.0);
  const [autoDuck, setAutoDuck] = useState(true);
  const [kickedMsg, setKickedMsg] = useState<string | null>(null);
  const [sfuNoticeDismissed, setSfuNoticeDismissed] = useState(false);
  const isHost = party.hostId === myUserId;
  const canControl = isHost || party.controlPolicy === 'EVERYONE';
  const media = useWatchMediaEngine(party, myUserId, voicesVolume, setParty);

  const bumpControls = useCallback(() => {
    setControlsVisible(true);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (isFullscreen) {
      idleTimerRef.current = window.setTimeout(() => setControlsVisible(false), 5_000);
    }
  }, [isFullscreen]);

  useEffect(() => {
    if (media.mediaBusy || inviteOpen || devicesOpen || shortcutsOpen) {
      setControlsVisible(true);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    }
  }, [media.mediaBusy, inviteOpen, devicesOpen, shortcutsOpen]);

  const calibrateClock = useCallback(async () => {
    const samples: ClockPingSample[] = [];
    for (let i = 0; i < 3; i += 1) {
      try {
        const t0Ms = Date.now();
        const res = await watchApi.serverTime();
        samples.push({ t0Ms, serverNowMs: res.serverNowMs, t1Ms: Date.now() });
      } catch { /* keep partial samples */ }
    }
    if (samples.length > 0) setClockDeltaMs(computeClockDeltaMs(samples).clockDeltaMs);
  }, []);

  const refreshFullRoom = useCallback(async () => {
    try {
      const [latestParty, chatPage] = await Promise.all([
        watchApi.getParty(party.id),
        watchApi.listChat(party.id, 50),
      ]);
      setParty(latestParty);
      setMessages([...chatPage.items].reverse());
    } catch { /* stay resilient during transient drop */ }
  }, [party.id]);

  useEffect(() => {
    void calibrateClock();
    void refreshFullRoom();
  }, [calibrateClock, refreshFullRoom]);

  // Prune expired floating chat bubbles cleanly.
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setFloatingMessages((prev) => prev.filter((m) => m.expiresAtMs > now));
    }, 600);
    return () => window.clearInterval(id);
  }, []);

  // Reconnect + laptop sleep / tab focus recovery.
  useEffect(() => {
    const onRestore = () => {
      if (document.visibilityState === 'visible') {
        void calibrateClock();
        void refreshFullRoom();
      }
    };
    window.addEventListener('online', onRestore);
    document.addEventListener('visibilitychange', onRestore);
    return () => {
      window.removeEventListener('online', onRestore);
      document.removeEventListener('visibilitychange', onRestore);
    };
  }, [calibrateClock, refreshFullRoom]);

  const handleSocketReconnect = useCallback(() => {
    void calibrateClock();
    void refreshFullRoom();
  }, [calibrateClock, refreshFullRoom]);

  const handleSocketChat = useCallback((msg: WatchChatMessageDto) => {
    setMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev, msg]));
    if (msg.kind === 'TEXT') {
      setFloatingMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev.slice(-6), toFloatingMessage(msg)]));
    }
  }, []);

  const handleSocketReaction = useCallback((r: { id: string; partyId: string; emoji: FloatingReactionItem['emoji']; displayName: string }) => {
    const item: FloatingReactionItem = { id: r.id, emoji: r.emoji, displayName: r.displayName, lanePct: 12 + Math.floor(Math.random() * 68) };
    setReactions((prev) => [...prev.slice(-14), item]);
    window.setTimeout(() => setReactions((prev) => prev.filter((x) => x.id !== item.id)), 2_600);
  }, []);

  const handleSocketKicked = useCallback((action: string) => {
    setKickedMsg(action === 'BAN' ? 'You were removed and banned from this Watch Together room.' : 'You were removed from this room by the host.');
  }, []);
  const handleSocketMuted = useCallback(() => {
    void media.forceMuteMic();
    addToast('info', 'The host muted your microphone.');
  }, [media.forceMuteMic, addToast]);
  const handleSocketPartyState = useCallback((next: WatchPartyStateDto) => {
    if (!leavingRef.current) setParty(next);
  }, []);
  useWatchRoomSocket(party.id, myUserId, {
    onConnectChange: setSocketConnected,
    onReconnect: handleSocketReconnect,
    onPartyState: handleSocketPartyState,
    onChat: handleSocketChat,
    onReaction: handleSocketReaction,
    onKicked: handleSocketKicked,
    onMutedByHost: handleSocketMuted,
  });

  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
        setControlsVisible(true);
        return;
      }
      if (el?.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
        setPanelOpen(false);
        return;
      }
    } catch { /* fallback theater fullscreen below */ }
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) setPanelOpen(false);
      else setControlsVisible(true);
      return next;
    });
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) setControlsVisible(true);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleSyncCommand = useCallback(
    async (cmd: { status: WatchPlaybackStatus; positionMs: number; sourceUrl?: string; videoTitle?: string }) => {
      try {
        const updated = await watchApi.syncPlayback(party.id, {
          ...cmd,
          expectedVersion: party.version,
        });
        setParty(updated);
      } catch (err: unknown) {
        // On version conflict, re-fetch authoritative state and retry cleanly once.
        const latest = await watchApi.getParty(party.id).catch(() => null);
        if (latest) {
          setParty(latest);
          if (latest.roomState === 'ACTIVE') {
            await watchApi.syncPlayback(party.id, { ...cmd, expectedVersion: latest.version }).then(setParty).catch(() => undefined);
          }
        } else {
          addToast('error', formatApiError(err) || 'Could not sync playback.');
        }
      }
    },
    [party.id, party.version, addToast],
  );

  const handleSendChat = useCallback(async (body: string) => {
    const msg = await watchApi.sendChat(party.id, body);
    setMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev, msg]));
    setFloatingMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev.slice(-6), toFloatingMessage(msg)]));
  }, [party.id]);

  const handleMetricsUpdate = useCallback(({ driftMs: d, syncState: st }: { driftMs: number; syncState: 'SYNCED' | 'ADJUSTING' | 'BUFFERING' }) => {
    setDriftMs((prev) => (Math.abs(prev - d) >= 25 ? d : prev));
    setSyncState((prev) => (prev === st ? prev : st));
  }, []);

  const handleLeave = useCallback(async (endRoomForAll = false) => {
    leavingRef.current = true;
    await watchApi.leaveParty(party.id, endRoomForAll).catch(() => undefined);
    if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
    onExitToLobby();
  }, [party.id, onExitToLobby]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (e.key === '?') { setShortcutsOpen((v) => !v); return; }
      if (e.key === 'Escape') { setShortcutsOpen(false); setInviteOpen(false); setDevicesOpen(false); return; }
      if (!isFullscreen && (e.key === 'f' || e.key === 'F')) { e.preventDefault(); void toggleFullscreen(); }
      if (!isFullscreen && (e.key === 'm' || e.key === 'M')) { e.preventDefault(); void media.toggleMic(); }
      if (!isFullscreen && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); void media.toggleCam(); }
      if (e.key === ' ' && canControl) {
        e.preventDefault();
        void handleSyncCommand({ status: party.status === 'PLAYING' ? 'PAUSED' : 'PLAYING', positionMs: party.effectivePositionMs });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen, toggleFullscreen, media, canControl, handleSyncCommand, party.status, party.effectivePositionMs]);

  const themeClass =
    party.theme === 'CINEMA' ? s.themeCinema : party.theme === 'SUNSET' ? s.themeSunset : party.theme === 'LOFI' ? s.themeLofi : s.themeMidnight;

  if (party.roomState === 'ENDED' || kickedMsg) {
    return (
      <div className={`${s.stageRoot} ${themeClass}`} data-testid="watch-room-ended">
        <div className={s.endedCard}>
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>{kickedMsg ? kickedMsg : tr('watch.roomEndedTitle')}</h1>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'rgba(255,255,255,0.72)' }}>{tr('watch.roomEndedDesc')}</p>
          <button type="button" className={`${s.barBtn} ${s.inviteBtn}`} style={{ justifyContent: 'center', height: 42 }} onClick={onExitToLobby} data-testid="watch-back-lobby-btn">
            {tr('watch.backToLobby')}
          </button>
        </div>
      </div>
    );
  }

  const mediaBannerText =
    media.mediaError === 'PERMISSION_DENIED' ? tr('watch.permissionDenied')
      : media.mediaError === 'DEVICE_BUSY' ? tr('watch.deviceBusy')
      : media.sfuStatus === 'LOCAL_ONLY' && !sfuNoticeDismissed ? tr('watch.mediaUnavailable') : null;

  return (
    <div ref={stageRef} className={`${s.stageRoot} ${themeClass}`} onMouseMove={bumpControls} onTouchStart={bumpControls} data-testid="watch-room-stage" data-fullscreen={isFullscreen ? 'true' : 'false'} data-party-id={party.id}>
      <WatchRoomTopBar
        title={party.title} isHost={isHost} isFullscreen={isFullscreen} controlsVisible={controlsVisible} socketConnected={socketConnected}
        syncState={syncState} driftMs={driftMs} micEnabled={media.micEnabled} camEnabled={media.camEnabled} mediaBusy={media.mediaBusy} panelOpen={panelOpen}
        onOpenInvite={() => setInviteOpen(true)} onToggleMic={() => void media.toggleMic()} onToggleCam={() => void media.toggleCam()}
        onOpenDevices={() => setDevicesOpen(true)} onTogglePanel={() => setPanelOpen((v) => !v)} onToggleShortcuts={() => setShortcutsOpen((v) => !v)} onLeave={() => void handleLeave(false)}
      />

      {mediaBannerText && (
        <div className={s.noticeBanner} role="status" data-testid="watch-media-banner">
          <span>{mediaBannerText}</span>
          <button type="button" onClick={() => { if (media.mediaError) media.clearError(); else setSfuNoticeDismissed(true); }} style={{ background: 'none', border: 'none', color: '#fde68a', cursor: 'pointer' }} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}

      <div className={s.mainLayout}>
        <div ref={videoBoundsRef} className={s.videoArea}>
          <YouTubeSyncPlayer
            party={party}
            clockDeltaMs={clockDeltaMs}
            canControl={canControl}
            videoVolume={videoVolume}
            autoDuck={autoDuck}
            anyoneSpeaking={media.speakingUserIds.length > 0}
            controlsVisible={controlsVisible}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => void toggleFullscreen()}
            onSyncCommand={(cmd) => void handleSyncCommand(cmd)}
            onPlayNextQueue={() => void watchApi.mutateQueue(party.id, { action: 'PLAY_NEXT' }).then(setParty).catch(() => undefined)}
            onMetricsUpdate={handleMetricsUpdate}
          />
          <WatchFloatingChat
            enabled={!inviteOpen && !devicesOpen && !shortcutsOpen}
            isFullscreen={isFullscreen}
            controlsVisible={controlsVisible}
            floatingMessages={floatingMessages}
            reactions={reactions}
            onSendChat={handleSendChat}
          />
          <WatchCameraOverlay tiles={media.tiles} boundsRef={videoBoundsRef} />
        </div>

        {panelOpen && (
          <WatchSidebarPanel
            party={party}
            myUserId={myUserId}
            myDisplayName={myDisplayName}
            isHost={isHost}
            canControl={canControl}
            messages={messages}
            speakingUserIds={media.speakingUserIds}
            onSendChat={handleSendChat}
            onSendReaction={async (emoji) => { await watchApi.sendReaction(party.id, emoji).catch(() => undefined); }}
            onPartyUpdated={setParty}
            onEndRoomForAll={() => void handleLeave(true)}
          />
        )}
      </div>

      <WatchInvitePicker
        open={inviteOpen}
        party={party}
        onClose={() => setInviteOpen(false)}
        onInvited={(updated) => { if (updated) setParty(updated); }}
      />

      <WatchDevicesModal
        open={devicesOpen}
        devices={media.devices}
        selectedMicId={media.selectedMicId}
        selectedCamId={media.selectedCamId}
        selectedSpeakerId={media.selectedSpeakerId}
        videoVolume={videoVolume}
        voicesVolume={voicesVolume}
        autoDuck={autoDuck}
        onSelectMic={(id) => void media.selectMic(id)}
        onSelectCam={(id) => void media.selectCam(id)}
        onSelectSpeaker={media.selectSpeaker}
        onVideoVolume={setVideoVolume}
        onVoicesVolume={setVoicesVolume}
        onAutoDuck={setAutoDuck}
        onClose={() => setDevicesOpen(false)}
      />

      <WatchShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
