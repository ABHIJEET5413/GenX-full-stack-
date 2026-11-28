'use client';

import { useCallback, useRef, useState } from 'react';
import type { WebRtcPeerDriver } from './webrtc-peer-driver';
import { acquireCallMedia, stopMediaStream } from './webrtc-session';

export function useCallMediaControls({
  localStreamRef,
  screenStreamRef,
  peerDriverRef,
  videoInputs,
  setLocalStream,
  getActiveCallId,
  sendSignal,
}: {
  localStreamRef: React.MutableRefObject<MediaStream | null>;
  screenStreamRef: React.MutableRefObject<MediaStream | null>;
  peerDriverRef: React.MutableRefObject<WebRtcPeerDriver | null>;
  videoInputs: MediaDeviceInfo[];
  setLocalStream: (stream: MediaStream | null) => void;
  getActiveCallId: () => string | null;
  sendSignal: (callId: string, kind: 'CAMERA_STATE' | 'SCREEN_SHARE', payload: Record<string, unknown>) => void;
}) {
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const facingModeRef = useRef<'user' | 'environment'>('user');
  const deviceIdxRef = useRef(0);

  const resetControls = useCallback(() => {
    setMuted(false);
    setCameraOn(true);
    setScreenSharing(false);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      for (const t of localStreamRef.current?.getAudioTracks() ?? []) t.enabled = !next;
      return next;
    });
  }, [localStreamRef]);

  const toggleCamera = useCallback(() => {
    const cid = getActiveCallId();
    setCameraOn((prev) => {
      const next = !prev;
      for (const t of localStreamRef.current?.getVideoTracks() ?? []) t.enabled = next;
      if (cid) sendSignal(cid, 'CAMERA_STATE', { enabled: next });
      return next;
    });
  }, [getActiveCallId, localStreamRef, sendSignal]);

  const flipCamera = useCallback(async () => {
    if (videoInputs.length <= 1 || !localStreamRef.current) return;
    deviceIdxRef.current = (deviceIdxRef.current + 1) % videoInputs.length;
    facingModeRef.current = facingModeRef.current === 'user' ? 'environment' : 'user';
    const nextDev = videoInputs[deviceIdxRef.current];
    try {
      const camStream = await navigator.mediaDevices.getUserMedia({
        video: nextDev?.deviceId
          ? { deviceId: { exact: nextDev.deviceId }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }
          : { facingMode: facingModeRef.current },
      });
      const newTrack = camStream.getVideoTracks()[0];
      if (!newTrack) return;
      for (const old of localStreamRef.current.getVideoTracks()) {
        localStreamRef.current.removeTrack(old);
        old.stop();
      }
      localStreamRef.current.addTrack(newTrack);
      setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
      await peerDriverRef.current?.replaceVideoTrack(newTrack, false);
    } catch {
      /* ignore */
    }
  }, [videoInputs, localStreamRef, peerDriverRef, setLocalStream]);

  const toggleScreenShare = useCallback(async () => {
    const cid = getActiveCallId();
    if (!cid || !localStreamRef.current) return;
    if (screenSharing && screenStreamRef.current) {
      stopMediaStream(screenStreamRef.current);
      screenStreamRef.current = null;
      setScreenSharing(false);
      sendSignal(cid, 'SCREEN_SHARE', { active: false });
      const res = await acquireCallMedia(true, facingModeRef.current);
      if (res.ok) {
        const camTrack = res.stream.getVideoTracks()[0] ?? null;
        for (const a of res.stream.getAudioTracks()) a.stop();
        for (const old of localStreamRef.current.getVideoTracks()) {
          localStreamRef.current.removeTrack(old);
          old.stop();
        }
        if (camTrack) {
          localStreamRef.current.addTrack(camTrack);
          await peerDriverRef.current?.replaceVideoTrack(camTrack, false);
        }
        setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
      }
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getDisplayMedia) return;
    try {
      const disp = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const dispTrack = disp.getVideoTracks()[0];
      if (!dispTrack) return;
      screenStreamRef.current = disp;
      setScreenSharing(true);
      sendSignal(cid, 'SCREEN_SHARE', { active: true });
      await peerDriverRef.current?.replaceVideoTrack(dispTrack, true);
      setLocalStream(new MediaStream([...localStreamRef.current.getAudioTracks(), dispTrack]));
      dispTrack.onended = () => {
        void toggleScreenShare();
      };
    } catch {
      /* canceled */
    }
  }, [getActiveCallId, localStreamRef, peerDriverRef, screenSharing, screenStreamRef, sendSignal, setLocalStream]);

  return {
    muted,
    cameraOn,
    screenSharing,
    facingModeRef,
    setCameraOn,
    resetControls,
    toggleMute,
    toggleCamera,
    flipCamera,
    toggleScreenShare,
  };
}
