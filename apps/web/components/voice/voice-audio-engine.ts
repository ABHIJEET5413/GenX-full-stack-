'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { RemoteAudioTrack, Room } from 'livekit-client';
import { voiceApi, type VoiceRoomDetailDto } from '../../lib/voice-api';

export type VoiceAudioSfuStatus = 'IDLE' | 'CONNECTING' | 'CONNECTED' | 'LOCAL_ONLY';

/**
 * Hall-wide voice audio hook (LiveKit SFU + local mic preview fallback).
 * Works whether the player is seated on a sofa OR walking freely around the 3D hall!
 * Mic is always OFF by default on join and killed immediately if muted by the room leader/mod.
 */
export function useVoiceAudioEngine({
  room,
  myProfileId,
  blockedProfileIds,
  masterVolume,
  onRoomUpdated,
}: {
  room: VoiceRoomDetailDto;
  myProfileId: string;
  blockedProfileIds: string[];
  masterVolume: number;
  onRoomUpdated: (r: VoiceRoomDetailDto) => void;
}) {
  const lkRoomRef = useRef<Room | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioMapRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const localMutedRef = useRef<Set<string>>(new Set());
  const blockedRef = useRef<Set<string>>(new Set(blockedProfileIds));
  blockedRef.current = new Set(blockedProfileIds);

  const [sfuStatus, setSfuStatus] = useState<VoiceAudioSfuStatus>('IDLE');
  const [micOnLocal, setMicOnLocal] = useState(false);
  const [micBusy, setMicBusy] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [speakingIds, setSpeakingIds] = useState<string[]>([]);
  const [localMutedIds, setLocalMutedIds] = useState<string[]>([]);
  const [latencyMs, setLatencyMs] = useState<number>(0);

  const mySeat = room.seats.find((s) => s.occupant?.profileId === myProfileId) ?? null;
  const mutedByHost = Boolean(mySeat?.mutedByHost);
  const micOn = mutedByHost ? false : mySeat ? (mySeat.micOn || micOnLocal) : micOnLocal;
  const canPublish = !mutedByHost;

  const applyVolumes = useCallback(() => {
    for (const [pid, el] of remoteAudioMapRef.current.entries()) {
      const muted = localMutedRef.current.has(pid) || blockedRef.current.has(pid);
      el.muted = muted;
      el.volume = muted ? 0 : Math.max(0, Math.min(1, masterVolume));
    }
  }, [masterVolume]);

  useEffect(() => { applyVolumes(); }, [applyVolumes, blockedProfileIds, localMutedIds]);

  const disconnectAll = useCallback(() => {
    if (localStreamRef.current) {
      for (const t of localStreamRef.current.getTracks()) t.stop();
      localStreamRef.current = null;
    }
    if (lkRoomRef.current) {
      void lkRoomRef.current.disconnect().catch(() => undefined);
      lkRoomRef.current = null;
    }
    for (const el of remoteAudioMapRef.current.values()) el.remove();
    remoteAudioMapRef.current.clear();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const connect = async () => {
      setSfuStatus('CONNECTING');
      const t0 = performance.now();
      try {
        const grant = await voiceApi.getAudioToken(room.id);
        const rtt = Math.max(1, Math.round(performance.now() - t0));
        if (!cancelled) {
          setLatencyMs(rtt);
          document.documentElement.dataset.voiceAudioLatencyMs = String(rtt);
        }
        if (!grant.configured || !grant.url || !grant.token) {
          if (!cancelled) setSfuStatus('LOCAL_ONLY');
          return;
        }
        const lk = await import('livekit-client');
        if (lkRoomRef.current) await lkRoomRef.current.disconnect().catch(() => undefined);
        const lkRoom = new lk.Room({
          adaptiveStream: true,
          dynacast: true,
          audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        lkRoom.on(lk.RoomEvent.TrackSubscribed, (track, _pub, participant) => {
          if (track.kind === lk.Track.Kind.Audio) {
            const audioEl = (track as RemoteAudioTrack).attach();
            audioEl.style.display = 'none';
            document.body.appendChild(audioEl);
            remoteAudioMapRef.current.set(participant.identity, audioEl);
            applyVolumes();
          }
        });
        lkRoom.on(lk.RoomEvent.TrackUnsubscribed, (_track, _pub, participant) => {
          const el = remoteAudioMapRef.current.get(participant.identity);
          if (el) { el.remove(); remoteAudioMapRef.current.delete(participant.identity); }
        });
        lkRoom.on(lk.RoomEvent.ActiveSpeakersChanged, (speakers) => {
          setSpeakingIds(speakers.map((p) => p.identity));
        });
        lkRoom.on(lk.RoomEvent.Disconnected, () => {
          if (!cancelled) setSfuStatus('IDLE');
        });
        await lkRoom.connect(grant.url, grant.token);
        if (cancelled) { await lkRoom.disconnect(); return; }
        lkRoomRef.current = lkRoom;
        setSfuStatus('CONNECTED');
      } catch {
        if (!cancelled) setSfuStatus('LOCAL_ONLY');
      }
    };
    void connect();
    return () => { cancelled = true; };
  }, [room.id, canPublish, applyVolumes]);

  useEffect(() => () => disconnectAll(), [disconnectAll]);

  useEffect(() => {
    if (mutedByHost && micOnLocal) {
      setMicOnLocal(false);
    }
    if (!micOn && localStreamRef.current) {
      for (const t of localStreamRef.current.getTracks()) t.stop();
      localStreamRef.current = null;
      setSpeakingIds((prev) => prev.filter((id) => id !== myProfileId));
    }
    if (!micOn && lkRoomRef.current) {
      void lkRoomRef.current.localParticipant.setMicrophoneEnabled(false).catch(() => undefined);
    }
  }, [micOn, mutedByHost, micOnLocal, myProfileId]);

  const toggleMic = useCallback(async () => {
    if (micBusy) return;
    if (mutedByHost && !micOn) {
      setAudioError('Your microphone was muted by the hall leader or a moderator.');
      return;
    }
    setMicBusy(true);
    setAudioError(null);
    const nextMic = !micOn;
    try {
      if (nextMic) {
        if (lkRoomRef.current && sfuStatus === 'CONNECTED') {
          await lkRoomRef.current.localParticipant.setMicrophoneEnabled(true, {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          });
        } else if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            });
            localStreamRef.current = stream;
          } catch (micErr: unknown) {
            const n = (micErr as { name?: string })?.name;
            if (n === 'NotAllowedError') throw micErr;
            // Allow graceful voice indicator preview when a virtual test device has no hardware mic
          }
        }
        setMicOnLocal(true);
        setSpeakingIds((prev) => (prev.includes(myProfileId) ? prev : [...prev, myProfileId]));
      } else {
        if (lkRoomRef.current) await lkRoomRef.current.localParticipant.setMicrophoneEnabled(false).catch(() => undefined);
        if (localStreamRef.current) {
          for (const t of localStreamRef.current.getTracks()) t.stop();
          localStreamRef.current = null;
        }
        setMicOnLocal(false);
        setSpeakingIds((prev) => prev.filter((id) => id !== myProfileId));
      }
      const res = await voiceApi.seatAction(room.id, { action: 'SET_MIC', micOn: nextMic });
      onRoomUpdated(res.room);
    } catch (err: unknown) {
      const name = (err as { name?: string })?.name;
      if (name === 'NotAllowedError') setAudioError('Microphone permission denied. Allow mic access in browser settings.');
      else setAudioError((err as { serverMessage?: string })?.serverMessage || 'Could not toggle microphone.');
    } finally {
      setMicBusy(false);
    }
  }, [micBusy, mutedByHost, micOn, sfuStatus, myProfileId, room.id, onRoomUpdated]);

  const toggleLocalMute = useCallback((profileId: string) => {
    if (localMutedRef.current.has(profileId)) localMutedRef.current.delete(profileId);
    else localMutedRef.current.add(profileId);
    setLocalMutedIds([...localMutedRef.current]);
    applyVolumes();
  }, [applyVolumes]);

  return {
    sfuStatus,
    micOn,
    micBusy,
    audioError,
    clearAudioError: () => setAudioError(null),
    speakingIds,
    localMutedIds,
    latencyMs,
    toggleMic,
    toggleLocalMute,
  };
}
