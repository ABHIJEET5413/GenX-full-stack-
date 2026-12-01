'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { parseWatchSlashCommand, type WatchEffectKind } from '../../lib/watch-commands';
import { useToast } from '@genx/ui-kit';
import { formatApiError } from '../../lib/error-messages';
import { watchApi, type WatchChatMessageDto, type WatchEffectEventDto, type WatchPartyStateDto, type WatchPlaybackStatus } from '../../lib/watch-api';
import { computeClockDeltaMs, type ClockPingSample } from '../../lib/watch-sync';
import { useLocale } from '../app-providers';
import { useWatchStageShortcuts } from './use-watch-stage-shortcuts';
import { WatchCallDock } from './watch-call-dock';
import { WatchCameraOverlay } from './watch-camera-overlay';
import { getUnlockedWatchSecrets, rememberUnlockedWatchSecret } from './watch-command-menu';
import { WatchDevicesModal } from './watch-devices-modal';
import { WatchEffectsCanvas, type WatchEffectsMode } from './watch-effects-canvas';
import { WatchFloatingChat, toFloatingMessage, type FloatingMessageItem, type FloatingReactionItem } from './watch-floating-chat';
import { WatchInvitePicker } from './watch-invite-picker';
import { useWatchMediaEngine } from './watch-media-engine';
import { useWatchRoomSocket } from './watch-room-socket';
import { WatchRoomTopBar, WatchShortcutsModal } from './watch-room-topbar';
import { WatchSidebarPanel, type WatchPanelTab } from './watch-sidebar-panel';
import { YouTubeSyncPlayer } from './youtube-sync-player';
import s from './watch-room-stage.module.css';

export function WatchRoomStage({
  initialParty,
  myUserId,
  myDisplayName,
  isAnonymous = false,
  onExitToLobby,
}: {
  initialParty: WatchPartyStateDto;
  myUserId: string;
  myDisplayName: string;
  isAnonymous?: boolean;
  onExitToLobby: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoBoundsRef = useRef<HTMLDivElement | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const leavingRef = useRef(false);
  const panelBeforeFsRef = useRef(true);

  const [party, setParty] = useState<WatchPartyStateDto>(initialParty);
  const [messages, setMessages] = useState<WatchChatMessageDto[]>([]);
  const [floatingMessages, setFloatingMessages] = useState<FloatingMessageItem[]>([]);
  const [reactions, setReactions] = useState<FloatingReactionItem[]>([]);
  const [activeEffect, setActiveEffect] = useState<WatchEffectEventDto | null>(null);
  const [unlockedSecrets, setUnlockedSecrets] = useState<string[]>(() => getUnlockedWatchSecrets());
  const [effectsMode, setEffectsMode] = useState<WatchEffectsMode>('full');
  const [effectSounds, setEffectSounds] = useState(true);
  const [clockDeltaMs, setClockDeltaMs] = useState(0);
  const [driftMs, setDriftMs] = useState(0);
  const [syncState, setSyncState] = useState<'SYNCED' | 'ADJUSTING' | 'BUFFERING'>('SYNCED');
  const [socketConnected, setSocketConnected] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [panelTab, setPanelTab] = useState<WatchPanelTab>('chat');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [videoVolume, setVideoVolume] = useState(0.85);
  const [voicesVolume, setVoicesVolume] = useState(1.0);
  const [autoDuck, setAutoDuck] = useState(true);
  const [pushToTalk, setPushToTalk] = useState(false);
  const [kickedMsg, setKickedMsg] = useState<string | null>(null);
  const [sfuNoticeDismissed, setSfuNoticeDismissed] = useState(false);

  const myMember = party.members.find((m) => m.userId === myUserId && m.active);
  const isHost = party.hostId === myUserId;
  const isMod = myMember?.role === 'MODERATOR';
  const isStaff = isHost || isMod;
  const isViewOnly = isAnonymous || Boolean(myMember?.isViewOnly);
  const canControl = !isViewOnly && (isStaff || party.controlPolicy === 'EVERYONE');
  const canUseStageMedia = !isViewOnly && (isStaff || party.voicePolicy === 'OPEN' || (party.voicePolicy === 'STAGE_APPROVAL' && Boolean(myMember?.canSpeak)));
  const needsStageApproval = !isViewOnly && !isStaff && party.voicePolicy === 'STAGE_APPROVAL' && !myMember?.canSpeak;
  const media = useWatchMediaEngine(party, myUserId, voicesVolume, setParty);

  const bumpControls = useCallback(() => {
    setControlsVisible(true);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    if (isFullscreen || party.status === 'PLAYING') {
      idleTimerRef.current = window.setTimeout(() => setControlsVisible(false), 3_800);
    }
  }, [isFullscreen, party.status]);

  useEffect(() => {
    if (media.mediaBusy || inviteOpen || devicesOpen || shortcutsOpen || party.status === 'PAUSED') {
      setControlsVisible(true);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    }
  }, [media.mediaBusy, inviteOpen, devicesOpen, shortcutsOpen, party.status]);

  const calibrateClock = useCallback(async () => {
    const samples: ClockPingSample[] = [];
    for (let i = 0; i < 3; i += 1) {
      try {
        const t0Ms = Date.now();
        const res = await watchApi.serverTime();
        samples.push({ t0Ms, serverNowMs: res.serverNowMs, t1Ms: Date.now() });
      } catch { /* partial */ }
    }
    if (samples.length > 0) setClockDeltaMs(computeClockDeltaMs(samples).clockDeltaMs);
  }, []);

  const refreshFullRoom = useCallback(async () => {
    try {
      const [latestParty, chatPage] = await Promise.all([watchApi.getParty(party.id), watchApi.listChat(party.id, 50)]);
      setParty(latestParty);
      setMessages([...chatPage.items].reverse());
    } catch { /* transient */ }
  }, [party.id]);

  useEffect(() => { void calibrateClock(); void refreshFullRoom(); }, [calibrateClock, refreshFullRoom]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setFloatingMessages((prev) => prev.filter((m) => m.expiresAtMs > now));
    }, 600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onRestore = () => { if (document.visibilityState === 'visible') { void calibrateClock(); void refreshFullRoom(); } };
    window.addEventListener('online', onRestore);
    document.addEventListener('visibilitychange', onRestore);
    return () => { window.removeEventListener('online', onRestore); document.removeEventListener('visibilitychange', onRestore); };
  }, [calibrateClock, refreshFullRoom]);

  const handleSocketChat = useCallback((msg: WatchChatMessageDto) => {
    setMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev, msg]));
    if (!panelOpen && msg.senderId !== myUserId) setUnreadCount((c) => c + 1);
    if (msg.kind === 'TEXT') setFloatingMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev.slice(-6), toFloatingMessage(msg)]));
  }, [panelOpen, myUserId]);

  const handleSocketEffect = useCallback((eff: WatchEffectEventDto) => {
    setActiveEffect(eff);
    if (eff.secret) { rememberUnlockedWatchSecret(eff.command); setUnlockedSecrets(getUnlockedWatchSecrets()); }
  }, []);

  const handleSocketReaction = useCallback((r: { id: string; partyId: string; emoji: FloatingReactionItem['emoji']; displayName: string }) => {
    const item: FloatingReactionItem = { id: r.id, emoji: r.emoji, displayName: r.displayName, lanePct: 12 + Math.floor(Math.random() * 68) };
    setReactions((prev) => [...prev.slice(-14), item]);
    window.setTimeout(() => setReactions((prev) => prev.filter((x) => x.id !== item.id)), 2_600);
  }, []);

  useWatchRoomSocket(party.id, myUserId, {
    onConnectChange: setSocketConnected,
    onReconnect: () => { void calibrateClock(); void refreshFullRoom(); },
    onPartyState: useCallback((next: WatchPartyStateDto) => { if (!leavingRef.current) setParty(next); }, []),
    onChat: handleSocketChat,
    onChatCleared: useCallback(() => setMessages([]), []),
    onReaction: handleSocketReaction,
    onEffect: handleSocketEffect,
    onKicked: useCallback((action: string) => {
      setKickedMsg(action === 'BAN' ? 'You were removed and banned from this room.' : action === 'PRIVACY_EVICT' ? 'The host tightened room privacy and ended your session.' : 'You were removed from this room by a moderator.');
    }, []),
    onMutedByHost: useCallback((action?: string) => {
      void media.forceMuteMic();
      addToast('info', action === 'REVOKE_SPEAKER' ? 'You were moved back to the audience.' : 'Your microphone was muted by a moderator.');
    }, [media.forceMuteMic, addToast]),
  });

  const toggleFullscreen = useCallback(async () => {
    const el = stageRef.current;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
        setControlsVisible(true);
        setPanelOpen(panelBeforeFsRef.current);
        return;
      }
      if (el?.requestFullscreen) {
        panelBeforeFsRef.current = panelOpen;
        await el.requestFullscreen();
        setIsFullscreen(true);
        setPanelOpen(false);
        return;
      }
    } catch { /* fallback theater */ }
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) { panelBeforeFsRef.current = panelOpen; setPanelOpen(false); }
      else { setControlsVisible(true); setPanelOpen(panelBeforeFsRef.current); }
      return next;
    });
  }, [panelOpen]);

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) { setControlsVisible(true); setPanelOpen(panelBeforeFsRef.current); }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleSyncCommand = useCallback(
    async (cmd: { status: WatchPlaybackStatus; positionMs: number; sourceUrl?: string; videoTitle?: string }) => {
      try {
        setParty(await watchApi.syncPlayback(party.id, { ...cmd, expectedVersion: party.version }));
      } catch (err: unknown) {
        const latest = await watchApi.getParty(party.id).catch(() => null);
        if (latest) {
          setParty(latest);
          if (latest.roomState === 'ACTIVE') await watchApi.syncPlayback(party.id, { ...cmd, expectedVersion: latest.version }).then(setParty).catch(() => undefined);
        } else { addToast('error', formatApiError(err) || 'Could not sync playback.'); }
      }
    },
    [party.id, party.version, addToast],
  );

  const handleTriggerEffect = useCallback(async (command: WatchEffectKind, arg?: string) => {
    try {
      const eff = await watchApi.triggerEffect(party.id, command, arg);
      setActiveEffect(eff);
      if (eff.secret) { rememberUnlockedWatchSecret(eff.command); setUnlockedSecrets(getUnlockedWatchSecrets()); addToast('success', `Secret trick /${eff.command} unlocked!`); }
      if (eff.chatMessage) setMessages((prev) => (prev.some((x) => x.id === eff.chatMessage!.id) ? prev : [...prev, eff.chatMessage!]));
    } catch (err: unknown) {
      addToast('error', formatApiError(err) || 'Slow down — wait a moment before sending another effect.');
    }
  }, [party.id, addToast]);

  const handleSendChat = useCallback(async (body: string) => {
    const parsed = parseWatchSlashCommand(body);
    if (parsed.kind === 'UNKNOWN') { addToast('info', `Unknown command /${parsed.rawCommand} — type / to see available tricks.`); return; }
    if (parsed.kind === 'COMMAND') { await handleTriggerEffect(parsed.spec.command, parsed.arg || undefined); return; }
    try {
      const msg = await watchApi.sendChat(party.id, body);
      setMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev, msg]));
      setFloatingMessages((prev) => (prev.some((x) => x.id === msg.id) ? prev : [...prev.slice(-6), toFloatingMessage(msg)]));
    } catch (err: unknown) { addToast('error', formatApiError(err) || 'Could not send message.'); throw err; }
  }, [party.id, handleTriggerEffect, addToast]);

  const handleToggleHand = useCallback(async () => {
    try {
      const updated = await watchApi.setHandRaised(party.id, !myMember?.handRaised);
      setParty(updated);
      addToast('info', !myMember?.handRaised ? 'Hand raised — waiting for host or mod approval.' : 'Hand lowered.');
    } catch (err: unknown) { addToast('error', formatApiError(err) || 'Could not update hand state.'); }
  }, [party.id, myMember?.handRaised, addToast]);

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

  useWatchStageShortcuts({
    isFullscreen, canControl, canUseStageMedia, pushToTalk,
    onToggleShortcuts: () => setShortcutsOpen((v) => !v),
    onCloseModals: () => { setShortcutsOpen(false); setInviteOpen(false); setDevicesOpen(false); },
    onToggleFullscreen: () => void toggleFullscreen(),
    onToggleMic: () => void media.toggleMic(),
    onSetMicExplicit: (on) => void media.setMicExplicit(on),
    onToggleCam: () => void media.toggleCam(),
    onTogglePlayPause: () => void handleSyncCommand({ status: party.status === 'PLAYING' ? 'PAUSED' : 'PLAYING', positionMs: party.effectivePositionMs }),
  });

  const themeClass = party.theme === 'CINEMA' ? s.themeCinema : party.theme === 'SUNSET' ? s.themeSunset : party.theme === 'LOFI' ? s.themeLofi : s.themeMidnight;

  if (party.roomState === 'ENDED' || kickedMsg) {
    return (
      <div className={`${s.stageRoot} ${themeClass}`} data-testid="watch-room-ended">
        <div className={s.endedCard}>
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>{kickedMsg || tr('watch.roomEndedTitle')}</h1>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'rgba(255,255,255,0.72)' }}>{tr('watch.roomEndedDesc')}</p>
          <button type="button" className={`${s.barBtn} ${s.inviteBtn}`} style={{ justifyContent: 'center', height: 42 }} onClick={onExitToLobby} data-testid="watch-back-lobby-btn">{tr('watch.backToLobby')}</button>
        </div>
      </div>
    );
  }

  const mediaBannerText =
    media.mediaError === 'PERMISSION_DENIED' ? tr('watch.permissionDenied')
      : media.mediaError === 'DEVICE_BUSY' ? tr('watch.deviceBusy')
      : media.mediaError === 'VOICE_PERMISSION_REQUIRED' ? tr('watch.stageApprovalNeeded')
      : media.sfuStatus === 'LOCAL_ONLY' && !sfuNoticeDismissed ? tr('watch.mediaUnavailable') : null;

  return (
    <div ref={stageRef} className={`${s.stageRoot} ${themeClass}`} onMouseMove={bumpControls} onTouchStart={bumpControls} data-testid="watch-room-stage" data-fullscreen={isFullscreen ? 'true' : 'false'} data-party-id={party.id}>
      <div className={s.mainLayout}>
        <div ref={videoBoundsRef} className={s.videoArea}>
          <WatchRoomTopBar
            title={party.title} privacy={party.privacy} memberCount={party.memberCount} isHostOrMod={isStaff} isAnonymous={isViewOnly}
            controlsVisible={controlsVisible} socketConnected={socketConnected} syncState={syncState} driftMs={driftMs} panelOpen={panelOpen} unreadCount={unreadCount}
            onOpenInvite={() => setInviteOpen(true)} onOpenSettings={() => { setPanelOpen(true); setPanelTab('settings'); }}
            onTogglePanel={() => setPanelOpen((v) => { if (!v) setUnreadCount(0); return !v; })}
            onToggleShortcuts={() => setShortcutsOpen((v) => !v)} onLeave={() => void handleLeave(false)}
          />

          {mediaBannerText && (
            <div className={s.noticeBanner} role="status" data-testid="watch-media-banner">
              <span>{mediaBannerText}</span>
              <button type="button" onClick={() => { if (media.mediaError) media.clearError(); else setSfuNoticeDismissed(true); }} style={{ background: 'none', border: 'none', color: '#fde68a', cursor: 'pointer' }} aria-label="Dismiss"><X size={14} /></button>
            </div>
          )}

          <YouTubeSyncPlayer
            party={party} clockDeltaMs={clockDeltaMs} canControl={canControl} videoVolume={videoVolume} autoDuck={autoDuck}
            anyoneSpeaking={media.speakingUserIds.length > 0} controlsVisible={controlsVisible} isFullscreen={isFullscreen}
            onToggleFullscreen={() => void toggleFullscreen()} onSyncCommand={(cmd) => void handleSyncCommand(cmd)}
            onPlayNextQueue={() => void watchApi.mutateQueue(party.id, { action: 'PLAY_NEXT' }).then(setParty).catch(() => undefined)}
            onMetricsUpdate={handleMetricsUpdate}
          />

          <WatchEffectsCanvas activeEffect={activeEffect} mode={effectsMode} soundsEnabled={effectSounds} />

          <WatchFloatingChat
            enabled={!inviteOpen && !devicesOpen && !shortcutsOpen} isFullscreen={isFullscreen} isViewOnly={isViewOnly}
            controlsVisible={controlsVisible} floatingMessages={floatingMessages} reactions={reactions}
            members={party.members} unlockedSecrets={unlockedSecrets} onSendChat={handleSendChat}
          />

          <WatchCameraOverlay tiles={media.tiles} boundsRef={videoBoundsRef} controlsVisible={controlsVisible} />

          <WatchCallDock
            visible={controlsVisible} isViewOnly={isViewOnly} canUseStageMedia={canUseStageMedia} needsStageApproval={needsStageApproval}
            handRaised={Boolean(myMember?.handRaised)} micEnabled={media.micEnabled} camEnabled={media.camEnabled} mediaBusy={media.mediaBusy} pushToTalk={pushToTalk}
            onToggleMic={() => void media.toggleMic()} onToggleCam={() => void media.toggleCam()} onToggleHand={() => void handleToggleHand()}
            onOpenDevices={() => setDevicesOpen(true)}
            onSendReaction={(emoji) => void watchApi.sendReaction(party.id, emoji).catch(() => undefined)}
            onTriggerQuickEffect={(cmd) => void handleTriggerEffect(cmd)}
          />
        </div>

        {panelOpen && (
          <WatchSidebarPanel
            party={party} myUserId={myUserId} myDisplayName={myDisplayName} isHost={isHost} isMod={Boolean(isMod)}
            canControl={canControl} isViewOnly={isViewOnly} activeTab={panelTab} onTabChange={setPanelTab}
            messages={messages} speakingUserIds={media.speakingUserIds} localMutedIds={media.localMutedIds}
            perUserVolume={media.perUserVolume} unlockedSecrets={unlockedSecrets}
            onToggleLocalMute={media.toggleLocalMuteUser} onSetUserVolume={media.setUserVolume}
            onSendChat={handleSendChat} onSendReaction={async (emoji) => { await watchApi.sendReaction(party.id, emoji).catch(() => undefined); }}
            onPartyUpdated={setParty} onOpenInvite={() => setInviteOpen(true)} onEndRoomForAll={() => void handleLeave(true)}
          />
        )}
      </div>

      <WatchInvitePicker open={inviteOpen} party={party} onClose={() => setInviteOpen(false)} onInvited={(u) => { if (u) setParty(u); }} />
      <WatchDevicesModal
        open={devicesOpen} devices={media.devices} selectedMicId={media.selectedMicId} selectedCamId={media.selectedCamId}
        selectedSpeakerId={media.selectedSpeakerId} videoVolume={videoVolume} voicesVolume={voicesVolume} autoDuck={autoDuck}
        pushToTalk={pushToTalk} effectsMode={effectsMode} effectSounds={effectSounds}
        onSelectMic={(id) => void media.selectMic(id)} onSelectCam={(id) => void media.selectCam(id)} onSelectSpeaker={media.selectSpeaker}
        onVideoVolume={setVideoVolume} onVoicesVolume={setVoicesVolume} onAutoDuck={setAutoDuck} onPushToTalk={setPushToTalk}
        onEffectsMode={setEffectsMode} onEffectSounds={setEffectSounds} onClose={() => setDevicesOpen(false)}
      />
      <WatchShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  );
}
