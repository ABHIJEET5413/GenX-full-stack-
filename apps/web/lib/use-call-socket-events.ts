'use client';

import { useEffect, useRef } from 'react';
import type { TranslationKey } from '@genx/i18n';
import type { Socket } from 'socket.io-client';
import { getCallAudioEngine } from './call-audio';
import { resolveCallEndedFeedback, showBrowserIncomingCallNotification } from './call-notifications';
import { retainSharedSocket, subscribeSharedSocket } from './dm-socket-bus';
import { socialApi } from './social-api';
import type {
  CallAcceptedSocketEvent,
  CallEndedSocketEvent,
  CallSignalSocketEvent,
  IncomingCallSocketEvent,
} from './social-types';

type TrFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

export function useCallSocketBridge({
  isNormal,
  myUserId,
  incoming,
  hasActiveCall,
  onSocketChange,
  onIncomingCall,
  onHydrateIncomingAvatar,
  onAcceptedElsewhere,
  onAcceptedForActive,
  onRemoteCameraState,
  onSignalForActive,
  onCallEnded,
  onNotificationUpdated,
  tr,
  addToast,
  clearAlertsRef,
  browserNotifRef,
  baseTitleRef,
  acceptedCallIdRef,
  activeCallIdRef,
  activePeerNameRef,
  incomingRef,
}: {
  isNormal: boolean;
  myUserId: string;
  incoming: IncomingCallSocketEvent | null;
  hasActiveCall: () => boolean;
  onSocketChange: (sock: Socket | null) => void;
  onIncomingCall: (ev: IncomingCallSocketEvent) => void;
  onHydrateIncomingAvatar: (callId: string, avatarUrl: string) => void;
  onAcceptedElsewhere: () => void;
  onAcceptedForActive: (ev: CallAcceptedSocketEvent) => Promise<void>;
  onRemoteCameraState: (off: boolean) => void;
  onSignalForActive: (sig: CallSignalSocketEvent) => Promise<void>;
  onCallEnded: () => void;
  onNotificationUpdated: (unreadCount?: number, isNew?: boolean) => void;
  tr: TrFn;
  addToast: (variant: 'info' | 'error' | 'success', msg: string) => void;
  clearAlertsRef: React.MutableRefObject<() => void>;
  browserNotifRef: React.MutableRefObject<Notification | null>;
  baseTitleRef: React.MutableRefObject<string | null>;
  acceptedCallIdRef: React.MutableRefObject<string | null>;
  activeCallIdRef: React.MutableRefObject<string | null>;
  activePeerNameRef: React.MutableRefObject<string | null>;
  incomingRef: React.MutableRefObject<IncomingCallSocketEvent | null>;
}) {
  const callbacksRef = useRef({
    onSocketChange,
    onIncomingCall,
    onHydrateIncomingAvatar,
    onAcceptedElsewhere,
    onAcceptedForActive,
    onRemoteCameraState,
    onSignalForActive,
    onCallEnded,
    onNotificationUpdated,
    hasActiveCall,
    tr,
    addToast,
  });
  callbacksRef.current = {
    onSocketChange,
    onIncomingCall,
    onHydrateIncomingAvatar,
    onAcceptedElsewhere,
    onAcceptedForActive,
    onRemoteCameraState,
    onSignalForActive,
    onCallEnded,
    onNotificationUpdated,
    hasActiveCall,
    tr,
    addToast,
  };

  useEffect(() => {
    if (!isNormal || !myUserId) return;
    const release = retainSharedSocket(myUserId);
    const unsub = subscribeSharedSocket((sock) => {
      callbacksRef.current.onSocketChange(sock);
      if (!sock) return;

      const onIncoming = (ev: IncomingCallSocketEvent) => {
        if (callbacksRef.current.hasActiveCall()) return;
        callbacksRef.current.onIncomingCall(ev);
        getCallAudioEngine().startIncomingRingtone();
        callbacksRef.current.onNotificationUpdated();
        if (!ev.caller.avatarUrl && ev.conversationId) {
          void socialApi
            .dmConversationDetail(ev.conversationId)
            .then((det) => {
              if (det.peer.avatarUrl) callbacksRef.current.onHydrateIncomingAvatar(ev.callId, det.peer.avatarUrl);
            })
            .catch(() => undefined);
        }
        if (typeof document !== 'undefined' && document.hidden) {
          if (baseTitleRef.current === null) baseTitleRef.current = document.title;
          document.title = `📞 ${ev.caller.name} — GenX`;
          browserNotifRef.current = showBrowserIncomingCallNotification(ev, callbacksRef.current.tr);
        }
      };

      const onAccepted = async (ev: CallAcceptedSocketEvent) => {
        if (incomingRef.current?.callId === ev.callId && acceptedCallIdRef.current !== ev.callId) {
          getCallAudioEngine().stopAll();
          clearAlertsRef.current();
          callbacksRef.current.onAcceptedElsewhere();
          return;
        }
        if (activeCallIdRef.current !== ev.callId) return;
        getCallAudioEngine().stopAll();
        await callbacksRef.current.onAcceptedForActive(ev);
      };

      const onSignal = async (sig: CallSignalSocketEvent) => {
        if (activeCallIdRef.current === sig.callId && sig.kind === 'CAMERA_STATE') {
          callbacksRef.current.onRemoteCameraState(sig.payload.enabled === false);
          return;
        }
        if (sig.kind === 'SCREEN_SHARE') return;
        await callbacksRef.current.onSignalForActive(sig);
      };

      const onEnded = (ev: CallEndedSocketEvent) => {
        const wasIn = incomingRef.current?.callId === ev.callId;
        const wasAct = activeCallIdRef.current === ev.callId;
        if (!wasIn && !wasAct) return;
        const peerName = activePeerNameRef.current ?? (myUserId === ev.callerId ? ev.calleeName : ev.callerName);
        callbacksRef.current.onCallEnded();
        callbacksRef.current.onNotificationUpdated();
        const fb = resolveCallEndedFeedback(ev, myUserId, peerName, wasIn, wasAct, callbacksRef.current.tr);
        if (fb) callbacksRef.current.addToast(fb.variant, fb.message);
      };

      const onNotifNew = (payload?: { unreadCount?: number }) => {
        callbacksRef.current.onNotificationUpdated(
          typeof payload?.unreadCount === 'number' ? payload.unreadCount : undefined,
          true,
        );
      };
      const onNotifUpdate = (payload?: { unreadCount?: number }) => {
        callbacksRef.current.onNotificationUpdated(
          typeof payload?.unreadCount === 'number' ? payload.unreadCount : undefined,
          false,
        );
      };

      sock.on('call:incoming', onIncoming);
      sock.on('call:accepted', onAccepted);
      sock.on('call:signal', onSignal);
      sock.on('call:ended', onEnded);
      sock.on('notification:new', onNotifNew);
      sock.on('notification:updated', onNotifUpdate);
      return () => {
        sock.off('call:incoming', onIncoming);
        sock.off('call:accepted', onAccepted);
        sock.off('call:signal', onSignal);
        sock.off('call:ended', onEnded);
        sock.off('notification:new', onNotifNew);
        sock.off('notification:updated', onNotifUpdate);
      };
    });
    return () => {
      unsub();
      release();
    };
  }, [isNormal, myUserId, acceptedCallIdRef, activeCallIdRef, activePeerNameRef, baseTitleRef, browserNotifRef, clearAlertsRef, incomingRef]);

  useEffect(() => {
    if (!incoming || typeof document === 'undefined') return;
    if (baseTitleRef.current === null) baseTitleRef.current = document.title;
    let flip = false;
    const id = window.setInterval(() => {
      if (!incomingRef.current) return;
      flip = !flip;
      document.title = flip ? `📞 ${incoming.caller.name}…` : (baseTitleRef.current ?? 'GenX');
    }, 1_100);
    return () => {
      window.clearInterval(id);
      if (baseTitleRef.current !== null && !incomingRef.current) {
        document.title = baseTitleRef.current;
        baseTitleRef.current = null;
      }
    };
  }, [incoming, baseTitleRef, incomingRef]);
}

export function useCallRuntimeEffects({
  active,
  pendingInvite,
  getAnsweredAtMs,
  getActiveCallInfo,
  getSocket,
  sampleQuality,
  onQuality,
  onElapsedSec,
  onBeforeUnloadTeardown,
}: {
  active: boolean;
  pendingInvite: boolean;
  getAnsweredAtMs: () => number | null;
  getActiveCallInfo: () => { callId: string; isCallerRinging: boolean } | null;
  getSocket: () => Socket | null;
  sampleQuality: () => Promise<'good' | 'fair' | 'poor'> | undefined;
  onQuality: (q: 'good' | 'fair' | 'poor') => void;
  onElapsedSec: (sec: number) => void;
  onBeforeUnloadTeardown: () => void;
}) {
  const cbRef = useRef({ getAnsweredAtMs, getActiveCallInfo, getSocket, sampleQuality, onQuality, onElapsedSec, onBeforeUnloadTeardown });
  cbRef.current = { getAnsweredAtMs, getActiveCallInfo, getSocket, sampleQuality, onQuality, onElapsedSec, onBeforeUnloadTeardown };

  useEffect(() => {
    if (!active || pendingInvite) return;
    const secId = window.setInterval(() => {
      const ms = cbRef.current.getAnsweredAtMs();
      if (ms) cbRef.current.onElapsedSec(Math.floor((Date.now() - ms) / 1_000));
    }, 1_000);
    const qualId = window.setInterval(() => {
      void cbRef.current.sampleQuality()?.then(cbRef.current.onQuality);
    }, 2_500);
    const hbId = window.setInterval(() => {
      const info = cbRef.current.getActiveCallInfo();
      if (!info) return;
      const sock = cbRef.current.getSocket();
      if (sock?.connected) sock.emit('call:heartbeat', { callId: info.callId });
      else void socialApi.heartbeatCall(info.callId).catch(() => undefined);
    }, 10_000);
    return () => {
      window.clearInterval(secId);
      window.clearInterval(qualId);
      window.clearInterval(hbId);
    };
  }, [active, pendingInvite]);

  useEffect(() => {
    const onUnload = () => {
      const info = cbRef.current.getActiveCallInfo();
      if (!info) return;
      const sock = cbRef.current.getSocket();
      if (sock?.connected) {
        sock.emit(info.isCallerRinging ? 'call:cancel' : 'call:end', { callId: info.callId, reason: 'DISCONNECTED' });
      }
      socialApi.beaconEndCall(info.callId, 'DISCONNECTED');
      cbRef.current.onBeforeUnloadTeardown();
    };
    window.addEventListener('beforeunload', onUnload);
    window.addEventListener('pagehide', onUnload);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      window.removeEventListener('pagehide', onUnload);
    };
  }, []);
}
