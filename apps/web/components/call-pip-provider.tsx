'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Socket } from 'socket.io-client';
import { useToast } from '@genx/ui-kit';
import { getCallAudioEngine } from '../lib/call-audio';
import { buildSessionStub, emitCallPromise, type ActiveCallState, type CallPipContextValue, type StartDmCallInput } from '../lib/call-notifications';
import { socialApi } from '../lib/social-api';
import type { CallAcceptedSocketEvent, CallPeerInfo, CallQualityLevel, CallSessionRecord, CallSignalSocketEvent, IceConfiguration, IncomingCallSocketEvent } from '../lib/social-types';
import { useCallMediaControls } from '../lib/use-call-media-controls';
import { useCallRuntimeEffects, useCallSocketBridge } from '../lib/use-call-socket-events';
import { WebRtcPeerDriver } from '../lib/webrtc-peer-driver';
import { acquireCallMedia, listCallDevices, stopMediaStream } from '../lib/webrtc-session';
import { useAuth, useLocale } from './app-providers';
import { CallIncomingBanner } from './call-incoming-banner';
import { CallMiniDock } from './call-mini-dock';
import { CallWindow } from './call-window';

const CallPipContext = createContext<CallPipContextValue | null>(null);

export function CallPipProvider({ children }: { children: ReactNode }) {
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';
  const myUserId = user?.id ?? '';

  const [incoming, setIncoming] = useState<IncomingCallSocketEvent | null>(null);
  const [active, setActive] = useState<ActiveCallState | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [remoteCameraOff, setRemoteCameraOff] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [quality, setQuality] = useState<CallQualityLevel>('good');
  const [soundBlocked, setSoundBlocked] = useState(false);
  const [permissionIssue, setPermissionIssue] = useState<'PERMISSION_DENIED' | 'DEVICE_NOT_FOUND' | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [videoInputs, setVideoInputs] = useState<MediaDeviceInfo[]>([]);
  const [audioOutputs, setAudioOutputs] = useState<MediaDeviceInfo[]>([]);
  const [selectedAudioOut, setSelectedAudioOut] = useState('');
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  const socketRef = useRef<Socket | null>(null);
  const activeRef = useRef<ActiveCallState | null>(null);
  const unreadEpochRef = useRef(0);
  const unreadClearHoldUntilRef = useRef(0);
  activeRef.current = active;
  const activeCallIdRef = useRef<string | null>(null);
  activeCallIdRef.current = active?.callId ?? null;
  const activePeerNameRef = useRef<string | null>(null);
  activePeerNameRef.current = active?.peer.name ?? null;
  const incomingRef = useRef<IncomingCallSocketEvent | null>(null);
  incomingRef.current = incoming;
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peerDriverRef = useRef<WebRtcPeerDriver | null>(null);
  const pendingSignalsRef = useRef<CallSignalSocketEvent[]>([]);
  const iceConfigRef = useRef<IceConfiguration | null>(null);
  const peerDriverPromiseRef = useRef<{ callId: string; promise: Promise<WebRtcPeerDriver> } | null>(null);
  const cleaningRef = useRef(false);
  const acceptedCallIdRef = useRef<string | null>(null);
  const baseTitleRef = useRef<string | null>(null);
  const browserNotifRef = useRef<Notification | null>(null);

  const sendSignal = useCallback((callId: string, kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE' | 'CAMERA_STATE', payload: Record<string, unknown>) => {
    const sock = socketRef.current;
    if (sock?.connected) sock.emit('call:signal', { callId, kind, payload });
    else void socialApi.sendCallSignal(callId, kind, payload).catch(() => undefined);
  }, []);

  const { muted, cameraOn, screenSharing, facingModeRef, setCameraOn, resetControls, toggleMute, toggleCamera, flipCamera, toggleScreenShare } =
    useCallMediaControls({
      localStreamRef, screenStreamRef, peerDriverRef, videoInputs, setLocalStream,
      getActiveCallId: () => (activeRef.current && !activeRef.current.pendingInvite ? activeRef.current.callId : null),
      sendSignal,
    });

  const refreshUnreadNotifications = useCallback(async (overrideCount?: number, force = false) => {
    if (!isNormal) {
      unreadEpochRef.current += 1;
      return setUnreadNotificationCount(0);
    }
    const epoch = ++unreadEpochRef.current;
    if (typeof overrideCount === 'number') {
      if (!force && overrideCount > 0 && Date.now() < unreadClearHoldUntilRef.current) return;
      if (overrideCount === 0) unreadClearHoldUntilRef.current = 0;
      setUnreadNotificationCount(overrideCount);
      return;
    }
    try {
      const summary = await socialApi.notificationsUnreadCount();
      if (epoch !== unreadEpochRef.current) return;
      if (!force && summary.unreadCount > 0 && Date.now() < unreadClearHoldUntilRef.current) return;
      setUnreadNotificationCount(summary.unreadCount);
    } catch { /* ignore */ }
  }, [isNormal]);

  const clearUnreadNotifications = useCallback(() => {
    unreadEpochRef.current += 1;
    unreadClearHoldUntilRef.current = Date.now() + 3_000;
    setUnreadNotificationCount(0);
  }, []);

  const decrementUnreadNotifications = useCallback(() => {
    unreadEpochRef.current += 1;
    setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    void refreshUnreadNotifications();
    if (isNormal && !iceConfigRef.current) void socialApi.iceConfig().then((c) => { iceConfigRef.current = c; }).catch(() => undefined);
  }, [refreshUnreadNotifications, isNormal]);
  useEffect(() => getCallAudioEngine().onBlockedChange(setSoundBlocked), []);

  const clearAlerts = useCallback(() => {
    browserNotifRef.current?.close();
    browserNotifRef.current = null;
    if (baseTitleRef.current !== null && typeof document !== 'undefined') {
      document.title = baseTitleRef.current;
      baseTitleRef.current = null;
    }
  }, []);
  const clearAlertsRef = useRef(clearAlerts);
  clearAlertsRef.current = clearAlerts;

  const cleanupAll = useCallback(() => {
    if (cleaningRef.current) return;
    cleaningRef.current = true;
    try {
      getCallAudioEngine().stopAll();
      clearAlerts();
      peerDriverPromiseRef.current = null;
      peerDriverRef.current?.dispose();
      peerDriverRef.current = null;
      stopMediaStream(screenStreamRef.current);
      stopMediaStream(localStreamRef.current);
      screenStreamRef.current = null;
      localStreamRef.current = null;
      pendingSignalsRef.current = [];
      acceptedCallIdRef.current = null;
      activeRef.current = null;
      activeCallIdRef.current = null;
      resetControls();
      setLocalStream(null); setRemoteStream(null); setActive(null); setIncoming(null);
      setMinimized(false); setRemoteCameraOff(false); setReconnecting(false); setElapsedSec(0); setPermissionIssue(null);
    } finally {
      cleaningRef.current = false;
    }
  }, [clearAlerts, resetControls]);

  const endActiveCall = useCallback(async (reason: 'COMPLETED' | 'DISCONNECTED' | 'FAILED' = 'COMPLETED') => {
    const cur = activeRef.current;
    if (!cur || cur.pendingInvite) return cleanupAll();
    const callId = cur.callId;
    const sock = socketRef.current;
    const evName = cur.phase === 'ringing' && cur.role === 'caller' ? 'call:cancel' : 'call:end';
    cleanupAll();
    if (sock?.connected) sock.emit(evName, evName === 'call:cancel' ? { callId } : { callId, reason });
    else await socialApi.respondCall(callId, evName === 'call:cancel' ? 'CANCEL' : 'END', reason).catch(() => undefined);
  }, [cleanupAll]);

  const flushPendingSignals = useCallback(async (callId: string) => {
    const driver = peerDriverRef.current;
    if (!driver) return;
    const queued = pendingSignalsRef.current.filter((s) => s.callId === callId);
    pendingSignalsRef.current = pendingSignalsRef.current.filter((s) => s.callId !== callId);
    for (const sig of queued) {
      if (sig.kind === 'CAMERA_STATE') setRemoteCameraOff(sig.payload.enabled === false);
      else if (sig.kind === 'OFFER' || sig.kind === 'ANSWER' || sig.kind === 'ICE_CANDIDATE') {
        await driver.handleSignal(sig.kind, sig.payload).catch(() => undefined);
      }
    }
  }, []);

  const ensurePeerDriver = useCallback(async (callId: string, stream: MediaStream | null): Promise<WebRtcPeerDriver> => {
    if (peerDriverRef.current) { await flushPendingSignals(callId); return peerDriverRef.current; }
    if (peerDriverPromiseRef.current?.callId === callId) return peerDriverPromiseRef.current.promise;
    const promise = (async () => {
      if (!iceConfigRef.current) iceConfigRef.current = await socialApi.iceConfig().catch(() => null);
      if (peerDriverRef.current) return peerDriverRef.current;
      const driver = new WebRtcPeerDriver(iceConfigRef.current, stream, {
        onSignal: (kind, payload) => sendSignal(callId, kind, payload),
        onRemoteStream: (rs) => setRemoteStream(new MediaStream(rs.getTracks())),
        onRemoteTrackEnded: () => { if (activeRef.current?.callId === callId && activeRef.current.phase === 'active') void endActiveCall('DISCONNECTED'); },
        onConnected: () => {
          setReconnecting(false);
          setActive((prev) => (prev && prev.callId === callId ? { ...prev, phase: 'active', answeredAtMs: prev.answeredAtMs ?? Date.now() } : prev));
        },
        onReconnecting: (flag) => setReconnecting(flag),
        onFatalDisconnect: (reason) => { if (activeRef.current?.callId === callId) void endActiveCall(reason); },
      });
      peerDriverRef.current = driver;
      await flushPendingSignals(callId);
      return driver;
    })();
    peerDriverPromiseRef.current = { callId, promise };
    return promise;
  }, [sendSignal, endActiveCall, flushPendingSignals]);

  useCallSocketBridge({
    isNormal, myUserId, incoming,
    hasActiveCall: () => Boolean(activeRef.current),
    onSocketChange: (sock) => { socketRef.current = sock; },
    onIncomingCall: (ev) => setIncoming(ev),
    onHydrateIncomingAvatar: (cid, url) => setIncoming((cur) => (cur && cur.callId === cid ? { ...cur, caller: { ...cur.caller, avatarUrl: url } } : cur)),
    onAcceptedElsewhere: () => setIncoming(null),
    onAcceptedForActive: async (ev: CallAcceptedSocketEvent) => {
      const cur = activeRef.current;
      if (!cur) return;
      setActive((prev) => (prev && prev.callId === ev.callId ? { ...prev, phase: 'connecting', answeredAtMs: Date.now() } : prev));
      if (cur.role === 'caller') {
        const driver = await ensurePeerDriver(ev.callId, localStreamRef.current);
        await driver.createAndSendOffer().catch(() => undefined);
      }
    },
    onRemoteCameraState: setRemoteCameraOff,
    onSignalForActive: async (sig) => {
      if (!activeRef.current || activeRef.current.callId !== sig.callId || !peerDriverRef.current) {
        pendingSignalsRef.current.push(sig);
        return;
      }
      if (sig.kind === 'OFFER' || sig.kind === 'ANSWER' || sig.kind === 'ICE_CANDIDATE') {
        await peerDriverRef.current.handleSignal(sig.kind, sig.payload).catch(() => undefined);
      }
    },
    onCallEnded: cleanupAll,
    onNotificationUpdated: (unreadCount?: number, isNew?: boolean) => { void refreshUnreadNotifications(unreadCount, Boolean(isNew)); },
    tr, addToast, clearAlertsRef, browserNotifRef, baseTitleRef, acceptedCallIdRef, activeCallIdRef, activePeerNameRef, incomingRef,
  });

  useCallRuntimeEffects({
    active: Boolean(active),
    pendingInvite: Boolean(active?.pendingInvite),
    getAnsweredAtMs: () => activeRef.current?.answeredAtMs ?? null,
    getActiveCallInfo: () =>
      activeRef.current && !activeRef.current.pendingInvite
        ? { callId: activeRef.current.callId, isCallerRinging: activeRef.current.phase === 'ringing' && activeRef.current.role === 'caller' }
        : null,
    getSocket: () => socketRef.current,
    sampleQuality: () => peerDriverRef.current?.sampleQuality(),
    onQuality: setQuality,
    onElapsedSec: setElapsedSec,
    onBeforeUnloadTeardown: () => {
      stopMediaStream(localStreamRef.current);
      stopMediaStream(screenStreamRef.current);
    },
  });

  const acquireAndBindMedia = useCallback(async (wantVideo: boolean): Promise<MediaStream | null> => {
    const res = await acquireCallMedia(wantVideo, facingModeRef.current);
    if (!res.ok) {
      setPermissionIssue(res.code === 'PERMISSION_DENIED' ? 'PERMISSION_DENIED' : 'DEVICE_NOT_FOUND');
      return null;
    }
    setPermissionIssue(null);
    localStreamRef.current = res.stream;
    setLocalStream(res.stream);
    setCameraOn(res.videoEnabled);
    const devs = await listCallDevices();
    setVideoInputs(devs.videoInputs);
    setAudioOutputs(devs.audioOutputs);
    if (peerDriverRef.current) await peerDriverRef.current.attachOrReplaceStream(res.stream);
    return res.stream;
  }, [facingModeRef, setCameraOn]);

  const dispatchInvite = useCallback(async (calleeId: string, conversationId: string, type: 'audio' | 'video', peer: CallPeerInfo, stream: MediaStream) => {
    const sock = socketRef.current;
    if (!sock?.connected) { cleanupAll(); addToast('error', tr('calls.startFailed')); return; }
    const wantVideo = type === 'video';
    getCallAudioEngine().startCallerRingback();
    const ack = await emitCallPromise(sock, 'call:invite', { calleeId, conversationId, type });
    if (!ack.ok || !ack.call?.id) {
      cleanupAll();
      if (ack.code === 'CALLEE_BUSY') addToast('info', tr('calls.busyToast', { name: peer.name }));
      else if (ack.code === 'CALLER_BUSY') addToast('info', tr('calls.alreadyOnCall'));
      else addToast('error', tr('calls.startFailed'));
      return;
    }
    const mode: 'AUDIO' | 'VIDEO' = wantVideo ? 'VIDEO' : 'AUDIO';
    const nextState: ActiveCallState = {
      callId: ack.call.id, conversationId, peer, mode, role: 'caller', phase: 'ringing', answeredAtMs: null,
      callRecord: buildSessionStub(ack.call.id, myUserId, conversationId, mode, 'RINGING', new Date().toISOString()),
    };
    activeRef.current = nextState;
    activeCallIdRef.current = ack.call.id;
    activePeerNameRef.current = peer.name;
    setActive(nextState);
    await ensurePeerDriver(ack.call.id, stream);
  }, [myUserId, tr, addToast, cleanupAll, ensurePeerDriver]);

  const startDmCall = useCallback(async ({ calleeId, conversationId, type, peer }: StartDmCallInput) => {
    if (activeRef.current) { addToast('info', tr('calls.alreadyOnCall')); return; }
    if (!socketRef.current?.connected) { addToast('error', tr('calls.startFailed')); return; }
    const wantVideo = type === 'video';
    const stream = await acquireAndBindMedia(wantVideo);
    if (!stream) {
      const mode: 'AUDIO' | 'VIDEO' = wantVideo ? 'VIDEO' : 'AUDIO';
      setActive({
        callId: 'pending-media', conversationId, peer, mode, role: 'caller', phase: 'ringing', answeredAtMs: null,
        callRecord: buildSessionStub('pending-media', myUserId, conversationId, mode, 'RINGING', null),
        pendingInvite: { calleeId, conversationId, type },
      });
      return;
    }
    await dispatchInvite(calleeId, conversationId, type, peer, stream);
  }, [myUserId, tr, addToast, acquireAndBindMedia, dispatchInvite]);

  const acceptIncomingCall = useCallback(async (audioOnly = false) => {
    const inc = incomingRef.current;
    if (!inc) return;
    getCallAudioEngine().stopAll();
    clearAlerts();
    acceptedCallIdRef.current = inc.callId;
    setIncoming(null);
    const useVideo = !audioOnly && (inc.type === 'video' || inc.mode === 'VIDEO');
    const mode: 'AUDIO' | 'VIDEO' = useVideo ? 'VIDEO' : 'AUDIO';
    const nextState: ActiveCallState = {
      callId: inc.callId, conversationId: inc.conversationId, peer: inc.caller, mode,
      role: 'callee', phase: 'connecting', answeredAtMs: Date.now(),
      callRecord: buildSessionStub(inc.callId, inc.callerId, inc.conversationId, inc.mode, 'ACTIVE', inc.startedAt),
    };
    activeRef.current = nextState;
    activeCallIdRef.current = inc.callId;
    activePeerNameRef.current = inc.caller.name;
    setActive(nextState);
    const stream = await acquireAndBindMedia(useVideo);
    if (activeCallIdRef.current !== inc.callId) { stopMediaStream(stream); return; }
    await ensurePeerDriver(inc.callId, stream);
    if (activeCallIdRef.current !== inc.callId) return;
    const sock = socketRef.current;
    if (sock?.connected) {
      const ack = await emitCallPromise(sock, 'call:accept', { callId: inc.callId });
      if (!ack.ok && ack.code === 'CALL_ALREADY_ENDED') { cleanupAll(); return; }
    } else await socialApi.respondCall(inc.callId, 'ACCEPT').catch(() => undefined);
    await flushPendingSignals(inc.callId);
  }, [acquireAndBindMedia, cleanupAll, clearAlerts, ensurePeerDriver, flushPendingSignals]);

  const declineIncomingCall = useCallback(() => {
    const inc = incomingRef.current;
    if (!inc) return;
    getCallAudioEngine().stopAll();
    clearAlerts();
    setIncoming(null);
    if (socketRef.current?.connected) socketRef.current.emit('call:decline', { callId: inc.callId });
    else void socialApi.respondCall(inc.callId, 'DECLINE').catch(() => undefined);
  }, [clearAlerts]);

  const setCallSessionLegacy = useCallback((session: CallSessionRecord | null) => {
    if (!session) return cleanupAll();
    setActive({
      callId: session.id, conversationId: session.conversationId,
      peer: { id: session.initiatorId, username: 'member', name: 'Call', avatarUrl: null },
      mode: session.mode === 'VIDEO' ? 'VIDEO' : 'AUDIO', role: session.initiatorId === myUserId ? 'caller' : 'callee',
      phase: session.status === 'ACTIVE' ? 'active' : 'ringing', answeredAtMs: session.answeredAt ? Date.parse(session.answeredAt) : null, callRecord: session,
    });
  }, [myUserId, cleanupAll]);

  const retryOrFallbackMedia = useCallback(async (audioOnly: boolean) => {
    const cur = activeRef.current;
    if (!cur) return;
    const stream = await acquireAndBindMedia(audioOnly ? false : cur.mode === 'VIDEO');
    if (!stream) return;
    if (audioOnly && cur.mode === 'VIDEO') setActive((p) => (p ? { ...p, mode: 'AUDIO' } : p));
    if (cur.pendingInvite) {
      await dispatchInvite(cur.pendingInvite.calleeId, cur.pendingInvite.conversationId, audioOnly ? 'audio' : cur.pendingInvite.type, cur.peer, stream);
    }
  }, [acquireAndBindMedia, dispatchInvite]);

  const statusText = useMemo(() => {
    if (!active) return '';
    if (active.phase === 'ringing') return active.role === 'caller' ? tr('calls.ringing') : tr('calls.connecting');
    return active.phase === 'connecting' ? tr('calls.connecting') : tr('calls.connected');
  }, [active, tr]);

  const canScreenShare = typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getDisplayMedia === 'function';
  const canSwitchSpeaker = typeof HTMLMediaElement !== 'undefined' && typeof (HTMLMediaElement.prototype as { setSinkId?: unknown }).setSinkId === 'function';

  const value = useMemo<CallPipContextValue>(() => ({
    activeCall: active ? { call: active.callRecord, minimized, muted, cameraOn, screenSharing } : null,
    activeCallConversationId: active?.conversationId ?? null, activeCallStatusLabel: statusText,
    unreadNotificationCount, refreshUnreadNotifications, clearUnreadNotifications, decrementUnreadNotifications,
    startDmCall, acceptIncomingCall, declineIncomingCall,
    setCallSession: setCallSessionLegacy, setMinimized, toggleMute, toggleCamera, toggleScreenShare, endActiveCall,
  }), [active, minimized, muted, cameraOn, screenSharing, statusText, unreadNotificationCount, refreshUnreadNotifications, clearUnreadNotifications, decrementUnreadNotifications, startDmCall, acceptIncomingCall, declineIncomingCall, setCallSessionLegacy, toggleMute, toggleCamera, toggleScreenShare, endActiveCall]);

  return (
    <CallPipContext.Provider value={value}>
      {children}
      {incoming && !active && (
        <CallIncomingBanner incoming={incoming} soundBlocked={soundBlocked} onEnableSound={() => void getCallAudioEngine().unlock()} onAccept={() => void acceptIncomingCall(false)} onDecline={declineIncomingCall} />
      )}
      {active && !minimized && (
        <CallWindow
          mode={active.mode} phaseLabel={statusText} connected={active.phase === 'active'} reconnecting={reconnecting}
          elapsedSec={elapsedSec} quality={quality} peerName={active.peer.name || active.peer.username}
          peerAvatarUrl={active.peer.avatarUrl} localStream={localStream} remoteStream={remoteStream}
          muted={muted} cameraOn={cameraOn} remoteCameraOff={remoteCameraOff} screenSharing={screenSharing}
          hasMultipleCameras={videoInputs.length > 1} canScreenShare={canScreenShare} audioOutputs={audioOutputs}
          selectedAudioOutputId={selectedAudioOut} canSwitchSpeaker={canSwitchSpeaker} permissionIssue={permissionIssue}
          onToggleMute={toggleMute} onToggleCamera={toggleCamera} onFlipCamera={() => void flipCamera()}
          onToggleScreenShare={() => void toggleScreenShare()} onSelectAudioOutput={setSelectedAudioOut}
          onMinimize={() => setMinimized(true)} onEnd={() => void endActiveCall('COMPLETED')}
          onRetryMedia={() => void retryOrFallbackMedia(false)} onAudioOnlyFallback={() => void retryOrFallbackMedia(true)}
        />
      )}
      {active && minimized && (
        <CallMiniDock
          peerName={active.peer.name || active.peer.username} peerAvatarUrl={active.peer.avatarUrl}
          isVideo={active.mode === 'VIDEO'} remoteStream={remoteStream} remoteCameraOff={remoteCameraOff}
          muted={muted} elapsedSec={elapsedSec} statusText={statusText}
          onExpand={() => setMinimized(false)} onToggleMute={toggleMute} onEnd={() => void endActiveCall('COMPLETED')}
        />
      )}
    </CallPipContext.Provider>
  );
}

export function useCallPip(): CallPipContextValue {
  const ctx = useContext(CallPipContext);
  if (!ctx) throw new Error('useCallPip must be used within CallPipProvider');
  return ctx;
}
