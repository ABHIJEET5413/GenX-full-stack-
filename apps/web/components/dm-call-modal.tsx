'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Avatar } from '@genx/ui-kit';
import { socialApi, type CallSessionRecord } from '../lib/social-api';
import type { CallSignalRecord } from '../lib/dm-types';
import { useCallPip } from './call-pip-provider';
import s from './dm-call-modal.module.css';

type DmCallModalProps = {
  myUserId: string;
  peerName: string;
  peerAvatarUrl: string | null;
  incomingCall?: CallSessionRecord | null;
  onDismissIncoming?: () => void;
};

export function DmCallModal({
  myUserId,
  peerName,
  peerAvatarUrl,
  incomingCall,
  onDismissIncoming,
}: DmCallModalProps) {
  const { activeCall, setCallSession, setMinimized, toggleMute, toggleCamera, endActiveCall } = useCallPip();
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [peerConnected, setPeerConnected] = useState(false);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const processedSignalIds = useRef<Set<string>>(new Set());
  const lastSignalAfterRef = useRef<string | undefined>(undefined);
  const callSession = activeCall?.call;

  const stopMediaAndPc = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    localStreamRef.current = null;
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    processedSignalIds.current.clear();
    lastSignalAfterRef.current = undefined;
    setPeerConnected(false);
  }, []);

  useEffect(() => {
    if (!callSession) {
      stopMediaAndPc();
      setMediaError(null);
      return;
    }
    if (callSession.status === 'ENDED' || callSession.status === 'DECLINED') {
      stopMediaAndPc();
      return;
    }

    let cancelled = false;
    const isVideo = callSession.mode === 'VIDEO';
    const isCaller = callSession.initiatorId === myUserId;

    const setupPeerConnection = async () => {
      try {
        const ice = await socialApi.iceConfig();
        if (cancelled) return;
        const pc = new RTCPeerConnection({ iceServers: ice.iceServers });
        pcRef.current = pc;

        if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: isVideo });
            if (cancelled) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            localStreamRef.current = stream;
            if (localVideoRef.current && isVideo) localVideoRef.current.srcObject = stream;
            for (const track of stream.getTracks()) pc.addTrack(track, stream);
          } catch {
            setMediaError('Camera/microphone unavailable or permission denied.');
          }
        }

        pc.ontrack = (event) => {
          const remoteStream = event.streams[0];
          if (!remoteStream) return;
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = remoteStream;
          if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream;
          setPeerConnected(true);
        };

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            void socialApi.sendCallSignal(callSession.id, 'ICE_CANDIDATE', { candidate: event.candidate.toJSON() }).catch(() => undefined);
          }
        };

        if (isCaller) {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          await socialApi.sendCallSignal(callSession.id, 'OFFER', { sdp: offer });
        }
      } catch {
        if (!cancelled) setMediaError('Could not initialize call connection.');
      }
    };

    void setupPeerConnection();
    return () => {
      cancelled = true;
      stopMediaAndPc();
    };
  }, [callSession?.id, callSession?.mode, callSession?.initiatorId, callSession?.status, myUserId, stopMediaAndPc]);

  useEffect(() => {
    const stream = localStreamRef.current;
    if (!stream || !activeCall) return;
    stream.getAudioTracks().forEach((track) => { track.enabled = !activeCall.muted; });
    stream.getVideoTracks().forEach((track) => { track.enabled = activeCall.cameraOn; });
  }, [activeCall?.muted, activeCall?.cameraOn, activeCall]);

  useEffect(() => {
    if (!callSession || callSession.status === 'ENDED' || callSession.status === 'DECLINED') return;
    let disposed = false;

    const handleSignal = async (sig: CallSignalRecord) => {
      if (sig.senderId === myUserId || processedSignalIds.current.has(sig.id)) return;
      processedSignalIds.current.add(sig.id);
      const pc = pcRef.current;
      if (!pc) return;
      try {
        if (sig.kind === 'OFFER' && sig.payload.sdp) {
          await pc.setRemoteDescription(sig.payload.sdp as RTCSessionDescriptionInit);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          await socialApi.sendCallSignal(callSession.id, 'ANSWER', { sdp: answer });
        } else if (sig.kind === 'ANSWER' && sig.payload.sdp && !pc.currentRemoteDescription) {
          await pc.setRemoteDescription(sig.payload.sdp as RTCSessionDescriptionInit);
        } else if (sig.kind === 'ICE_CANDIDATE' && sig.payload.candidate) {
          await pc.addIceCandidate(sig.payload.candidate as RTCIceCandidateInit);
        }
      } catch {
        // Ignore stale signaling frames.
      }
    };

    const timer = window.setInterval(async () => {
      if (disposed) return;
      try {
        const res = await socialApi.getCallSignals(callSession.id, lastSignalAfterRef.current);
        for (const sig of res.items) {
          lastSignalAfterRef.current = sig.createdAt;
          await handleSignal(sig);
        }
      } catch {
        // Ignore transient polling failures.
      }
    }, 1_500);

    return () => {
      disposed = true;
      window.clearInterval(timer);
    };
  }, [callSession, myUserId]);

  const handleAcceptIncoming = async () => {
    if (!incomingCall) return;
    try {
      const updated = await socialApi.respondCall(incomingCall.id, 'ACCEPT');
      setCallSession(updated);
      onDismissIncoming?.();
    } catch {
      onDismissIncoming?.();
    }
  };

  const handleDeclineIncoming = async () => {
    if (!incomingCall) return;
    await socialApi.respondCall(incomingCall.id, 'DECLINE').catch(() => undefined);
    onDismissIncoming?.();
  };

  if (incomingCall && !activeCall) {
    return (
      <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={`Incoming ${incomingCall.mode.toLowerCase()} call`}>
        <div className={s.dialog}>
          <div className={s.audioStage}>
            <Avatar {...(peerAvatarUrl ? { src: peerAvatarUrl } : {})} name={peerName} size="xl" />
            <div className={s.peerName}>{peerName}</div>
            <div className={s.statusText}>Incoming {incomingCall.mode.toLowerCase()} call…</div>
          </div>
          <div className={s.controls}>
            <button type="button" className={s.acceptBtn} onClick={() => void handleAcceptIncoming()}>Accept</button>
            <button type="button" className={s.endBtn} onClick={() => void handleDeclineIncoming()}>Decline</button>
          </div>
        </div>
      </div>
    );
  }

  if (!activeCall || activeCall.minimized) return null;
  const session = activeCall.call;
  const isVideo = session.mode === 'VIDEO';

  return (
    <div className={s.backdrop} role="dialog" aria-modal="true" aria-label={`${session.mode.toLowerCase()} call with ${peerName}`}>
      <div className={s.dialog}>
        <div className={s.header}>
          <div>
            <div className={s.peerName}>{peerName}</div>
            <div className={s.statusText}>{peerConnected ? 'Connected' : session.status === 'RINGING' ? 'Ringing…' : session.status}</div>
          </div>
          <button type="button" className={s.ctrlBtn} onClick={() => setMinimized(true)}>Minimize</button>
        </div>

        <div className={s.stage}>
          {isVideo ? (
            <>
              <video ref={remoteVideoRef} className={s.remoteVideo} autoPlay playsInline />
              <video ref={localVideoRef} className={s.localVideo} autoPlay muted playsInline />
            </>
          ) : (
            <div className={s.audioStage}>
              <audio ref={remoteAudioRef} autoPlay />
              <Avatar {...(peerAvatarUrl ? { src: peerAvatarUrl } : {})} name={peerName} size="xl" />
              <span className={s.statusText}>{peerConnected ? 'Voice connected' : 'Connecting audio…'}</span>
            </div>
          )}
        </div>

        {mediaError && <p className={s.errorNote}>{mediaError}</p>}

        <div className={s.controls}>
          <button type="button" className={s.ctrlBtn} onClick={toggleMute}>
            {activeCall.muted ? 'Unmute' : 'Mute'}
          </button>
          {isVideo && (
            <button type="button" className={s.ctrlBtn} onClick={toggleCamera}>
              {activeCall.cameraOn ? 'Camera off' : 'Camera on'}
            </button>
          )}
          <button type="button" className={s.endBtn} onClick={() => void endActiveCall()}>End call</button>
        </div>
      </div>
    </div>
  );
}
