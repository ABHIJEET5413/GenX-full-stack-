'use client';

import type { CallQualityLevel, IceConfiguration } from './social-types';
import {
  applyVideoBitrate,
  createConfiguredPeerConnection,
  sampleConnectionQuality,
  stopMediaStream,
} from './webrtc-session';

export type PeerSignalSender = (kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE', payload: Record<string, unknown>) => void;

export type PeerDriverCallbacks = {
  onSignal: PeerSignalSender;
  onRemoteStream: (stream: MediaStream) => void;
  onRemoteTrackEnded: (kind: string) => void;
  onConnected: () => void;
  onReconnecting: (reconnecting: boolean) => void;
  onFatalDisconnect: (reason: 'FAILED' | 'DISCONNECTED') => void;
};

export class WebRtcPeerDriver {
  readonly pc: RTCPeerConnection;
  readonly remoteStream = new MediaStream();
  private pendingIce: RTCIceCandidateInit[] = [];
  private remoteDescReady = false;
  private disconnectTimer: number | null = null;
  private disposed = false;

  constructor(
    ice: IceConfiguration | null,
    localStream: MediaStream | null,
    private readonly cb: PeerDriverCallbacks,
  ) {
    this.pc = createConfiguredPeerConnection(ice);

    if (localStream) {
      for (const track of localStream.getTracks()) {
        this.pc.addTrack(track, localStream);
      }
      void applyVideoBitrate(this.pc, false);
    }

    this.pc.onicecandidate = (ev) => {
      if (this.disposed || !ev.candidate) return;
      this.cb.onSignal('ICE_CANDIDATE', { candidate: ev.candidate.toJSON() });
    };

    this.pc.ontrack = (ev) => {
      if (this.disposed) return;
      const track = ev.track;
      if (!this.remoteStream.getTracks().some((t) => t.id === track.id)) {
        this.remoteStream.addTrack(track);
      }
      track.onended = () => {
        if (!this.disposed) this.cb.onRemoteTrackEnded(track.kind);
      };
      this.cb.onRemoteStream(this.remoteStream);
    };

    this.pc.onconnectionstatechange = () => {
      if (this.disposed) return;
      const st = this.pc.connectionState;
      if (st === 'connected') {
        this.clearDisconnectTimer();
        this.cb.onReconnecting(false);
        this.cb.onConnected();
      } else if (st === 'failed' || st === 'closed') {
        this.clearDisconnectTimer();
        this.cb.onFatalDisconnect(st === 'closed' ? 'DISCONNECTED' : 'FAILED');
      }
    };

    this.pc.oniceconnectionstatechange = () => {
      if (this.disposed) return;
      const st = this.pc.iceConnectionState;
      if (st === 'connected' || st === 'completed') {
        this.clearDisconnectTimer();
        this.cb.onReconnecting(false);
        this.cb.onConnected();
      } else if (st === 'disconnected') {
        this.cb.onReconnecting(true);
        this.startDisconnectTimer();
      } else if (st === 'failed') {
        this.clearDisconnectTimer();
        this.cb.onFatalDisconnect('FAILED');
      }
    };
  }

  async attachOrReplaceStream(stream: MediaStream): Promise<void> {
    if (this.disposed) return;
    for (const track of stream.getTracks()) {
      const sender = this.pc.getSenders().find((s) => s.track?.kind === track.kind);
      if (sender) {
        await sender.replaceTrack(track);
      } else {
        this.pc.addTrack(track, stream);
      }
    }
    await applyVideoBitrate(this.pc, false);
  }

  async replaceVideoTrack(track: MediaStreamTrack | null, isScreenShare: boolean): Promise<void> {
    if (this.disposed) return;
    const sender = this.pc.getSenders().find((s) => s.track?.kind === 'video');
    if (sender) {
      await sender.replaceTrack(track);
      await applyVideoBitrate(this.pc, isScreenShare);
    }
  }

  async createAndSendOffer(): Promise<void> {
    if (this.disposed) return;
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    this.cb.onSignal('OFFER', { sdp: offer.sdp, type: offer.type });
    void applyVideoBitrate(this.pc, false);
  }

  async handleSignal(kind: 'OFFER' | 'ANSWER' | 'ICE_CANDIDATE', payload: Record<string, unknown>): Promise<void> {
    if (this.disposed) return;
    if (kind === 'OFFER' && typeof payload.sdp === 'string') {
      await this.pc.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp: payload.sdp }));
      this.remoteDescReady = true;
      await this.flushIce();
      const answer = await this.pc.createAnswer();
      await this.pc.setLocalDescription(answer);
      this.cb.onSignal('ANSWER', { sdp: answer.sdp, type: answer.type });
      void applyVideoBitrate(this.pc, false);
    } else if (kind === 'ANSWER' && typeof payload.sdp === 'string') {
      await this.pc.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp: payload.sdp }));
      this.remoteDescReady = true;
      await this.flushIce();
    } else if (kind === 'ICE_CANDIDATE' && payload.candidate && typeof payload.candidate === 'object') {
      const candidate = payload.candidate as RTCIceCandidateInit;
      if (this.remoteDescReady) {
        await this.pc.addIceCandidate(candidate).catch(() => undefined);
      } else {
        this.pendingIce.push(candidate);
      }
    }
  }

  sampleQuality(): Promise<CallQualityLevel> {
    return sampleConnectionQuality(this.pc);
  }

  private async flushIce(): Promise<void> {
    const queued = this.pendingIce.splice(0, this.pendingIce.length);
    for (const c of queued) {
      await this.pc.addIceCandidate(c).catch(() => undefined);
    }
  }

  private startDisconnectTimer(): void {
    if (this.disconnectTimer !== null) return;
    this.disconnectTimer = window.setTimeout(() => {
      this.disconnectTimer = null;
      if (!this.disposed && (this.pc.iceConnectionState === 'disconnected' || this.pc.connectionState !== 'connected')) {
        this.cb.onFatalDisconnect('DISCONNECTED');
      }
    }, 10_000);
  }

  private clearDisconnectTimer(): void {
    if (this.disconnectTimer !== null) {
      window.clearTimeout(this.disconnectTimer);
      this.disconnectTimer = null;
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clearDisconnectTimer();
    this.pc.onicecandidate = null;
    this.pc.ontrack = null;
    this.pc.onconnectionstatechange = null;
    this.pc.oniceconnectionstatechange = null;
    try {
      this.pc.close();
    } catch {
      // ignore
    }
    stopMediaStream(this.remoteStream);
  }
}
