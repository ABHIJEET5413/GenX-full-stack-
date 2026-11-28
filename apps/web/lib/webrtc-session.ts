'use client';

import type { IceConfiguration } from './social-types';

export type CallQualityLevel = 'good' | 'fair' | 'poor';
export type SignalPayloadKind = 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE' | 'SCREEN_SHARE' | 'CAMERA_STATE';

export type MediaAcquireResult =
  | { ok: true; stream: MediaStream; videoEnabled: boolean }
  | { ok: false; code: 'PERMISSION_DENIED' | 'DEVICE_NOT_FOUND' | 'UNSUPPORTED' | 'UNKNOWN' };

const AUDIO_CONSTRAINTS: MediaTrackConstraints = {
  echoCancellation: true,
  noiseSuppression: true,
  autoGainControl: true,
};

export async function acquireCallMedia(
  wantVideo: boolean,
  facingMode: 'user' | 'environment' = 'user',
): Promise<MediaAcquireResult> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return { ok: false, code: 'UNSUPPORTED' };
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: AUDIO_CONSTRAINTS,
      video: wantVideo
        ? { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 }, facingMode }
        : false,
    });
    return { ok: true, stream, videoEnabled: wantVideo && stream.getVideoTracks().length > 0 };
  } catch (err: unknown) {
    const name = err instanceof DOMException ? err.name : '';
    if (wantVideo && (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError')) {
      try {
        const fallback = await navigator.mediaDevices.getUserMedia({ audio: AUDIO_CONSTRAINTS, video: true });
        return { ok: true, stream: fallback, videoEnabled: fallback.getVideoTracks().length > 0 };
      } catch (e2: unknown) {
        return { ok: false, code: classifyMediaError(e2) };
      }
    }
    return { ok: false, code: classifyMediaError(err) };
  }
}

export function classifyMediaError(err: unknown): 'PERMISSION_DENIED' | 'DEVICE_NOT_FOUND' | 'UNKNOWN' {
  const name = err instanceof DOMException ? err.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
    return 'PERMISSION_DENIED';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'NotReadableError') {
    return 'DEVICE_NOT_FOUND';
  }
  return 'UNKNOWN';
}

export async function applyVideoBitrate(pc: RTCPeerConnection, isScreenShare: boolean): Promise<void> {
  const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
  if (!sender || typeof sender.getParameters !== 'function' || typeof sender.setParameters !== 'function') return;
  try {
    const params = sender.getParameters();
    if (!params.encodings || params.encodings.length === 0) params.encodings = [{}];
    params.encodings[0] = {
      ...params.encodings[0],
      maxBitrate: isScreenShare ? 2_500_000 : 1_500_000,
    };
    await sender.setParameters(params);
  } catch {
    // Some browsers disallow bitrate edits before negotiation finishes
  }
}

export async function sampleConnectionQuality(pc: RTCPeerConnection): Promise<CallQualityLevel> {
  try {
    const stats = await pc.getStats();
    let rttMs = 0;
    let packetsLost = 0;
    let packetsReceived = 0;
    stats.forEach((report) => {
      if (report.type === 'candidate-pair') {
        const pair = report as unknown as { state?: string; nominated?: boolean; currentRoundTripTime?: number };
        if ((pair.state === 'succeeded' || pair.nominated) && typeof pair.currentRoundTripTime === 'number') {
          rttMs = pair.currentRoundTripTime * 1000;
        }
      } else if (report.type === 'inbound-rtp') {
        const rtp = report as unknown as { packetsLost?: number; packetsReceived?: number };
        if (typeof rtp.packetsLost === 'number') packetsLost += Math.max(0, rtp.packetsLost);
        if (typeof rtp.packetsReceived === 'number') packetsReceived += Math.max(0, rtp.packetsReceived);
      }
    });
    const total = packetsLost + packetsReceived;
    const lossRate = total > 20 ? packetsLost / total : 0;
    if (rttMs > 350 || lossRate > 0.06) return 'poor';
    if (rttMs > 160 || lossRate > 0.02) return 'fair';
    return 'good';
  } catch {
    return 'good';
  }
}

export async function listCallDevices(): Promise<{
  videoInputs: MediaDeviceInfo[];
  audioOutputs: MediaDeviceInfo[];
}> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
    return { videoInputs: [], audioOutputs: [] };
  }
  try {
    const all = await navigator.mediaDevices.enumerateDevices();
    return {
      videoInputs: all.filter((d) => d.kind === 'videoinput'),
      audioOutputs: all.filter((d) => d.kind === 'audioinput' ? false : d.kind === 'audiooutput'),
    };
  } catch {
    return { videoInputs: [], audioOutputs: [] };
  }
}

export function stopMediaStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    try {
      track.onended = null;
      track.stop();
    } catch {
      // ignore
    }
  }
}

export function createConfiguredPeerConnection(ice?: IceConfiguration | null): RTCPeerConnection {
  const iceServers =
    ice?.iceServers && ice.iceServers.length > 0
      ? ice.iceServers
      : [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  return new RTCPeerConnection({ iceServers });
}
