'use client';

import type { TranslationKey } from '@genx/i18n';
import type { Socket } from 'socket.io-client';
import type { CallEndedSocketEvent, CallPeerInfo, CallSessionRecord, IncomingCallSocketEvent } from './social-types';

export const emitCallPromise = (sock: Socket, event: string, payload: unknown): Promise<CallAck> =>
  new Promise((resolve) => sock.emit(event, payload, (res: CallAck) => resolve(res ?? { ok: false })));

export const buildSessionStub = (
  id: string,
  initiatorId: string,
  conversationId: string | null,
  mode: 'AUDIO' | 'VIDEO',
  status: string,
  startedAt: string | null,
): CallSessionRecord => ({
  id,
  initiatorId,
  conversationId,
  mode,
  status,
  livekitRoomName: null,
  startedAt,
  endedAt: null,
  createdAt: startedAt ?? new Date().toISOString(),
  participants: [],
});

export type ActiveCallState = {
  callId: string;
  conversationId: string | null;
  peer: CallPeerInfo;
  mode: 'AUDIO' | 'VIDEO';
  role: 'caller' | 'callee';
  phase: 'ringing' | 'connecting' | 'active';
  answeredAtMs: number | null;
  callRecord: CallSessionRecord;
  pendingInvite?: { calleeId: string; conversationId: string; type: 'audio' | 'video' };
};

export type CallAck = { ok: boolean; code?: string; call?: { id?: string } };
export type StartDmCallInput = { calleeId: string; conversationId: string; type: 'audio' | 'video'; peer: CallPeerInfo };

export type CallPipContextValue = {
  activeCall: { call: CallSessionRecord; minimized: boolean; muted: boolean; cameraOn: boolean; screenSharing: boolean } | null;
  activeCallConversationId: string | null;
  activeCallStatusLabel: string;
  unreadNotificationCount: number;
  refreshUnreadNotifications: (overrideCount?: number) => Promise<void>;
  clearUnreadNotifications: () => void;
  decrementUnreadNotifications: () => void;
  startDmCall: (input: StartDmCallInput) => Promise<void>;
  acceptIncomingCall: (audioOnly?: boolean) => Promise<void>;
  declineIncomingCall: () => void;
  setCallSession: (call: CallSessionRecord | null) => void;
  setMinimized: (minimized: boolean) => void;
  toggleMute: () => void;
  toggleCamera: () => void;
  toggleScreenShare: () => Promise<void>;
  endActiveCall: (reason?: 'COMPLETED' | 'DISCONNECTED' | 'FAILED') => Promise<void>;
};

type TrFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

export function showBrowserIncomingCallNotification(
  ev: IncomingCallSocketEvent,
  tr: TrFn,
): Notification | null {
  if (typeof document === 'undefined' || !document.hidden) return null;
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return null;
  try {
    const notif = new Notification(ev.caller.name || ev.caller.username, {
      body: ev.type === 'video' ? tr('calls.incomingVideo') : tr('calls.incomingAudio'),
      tag: `call-${ev.callId}`,
    });
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return notif;
  } catch {
    return null;
  }
}

export function resolveCallEndedFeedback(
  ev: CallEndedSocketEvent,
  myUserId: string,
  peerName: string,
  wasIncoming: boolean,
  wasActive: boolean,
  tr: TrFn,
): { variant: 'info' | 'error'; message: string } | null {
  const endedByOther = ev.endedBy !== myUserId;
  if (ev.endReason === 'DECLINED' && (endedByOther || wasActive)) {
    return { variant: 'info', message: tr('calls.declinedToast', { name: peerName }) };
  }
  if (ev.endReason === 'MISSED') {
    return { variant: 'info', message: tr('calls.missedToast') };
  }
  if (ev.endReason === 'CANCELED' && wasIncoming) {
    return { variant: 'info', message: tr('calls.canceledToast') };
  }
  if (ev.endReason === 'DISCONNECTED' || ev.endReason === 'FAILED') {
    return { variant: 'error', message: tr('calls.lostToast') };
  }
  if (endedByOther) {
    return { variant: 'info', message: tr('calls.endedToast') };
  }
  return null;
}
