'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Room,
  RoomEvent,
  Track,
  VideoPresets,
  type LocalTrack,
  type Participant,
  type RemoteTrack,
} from 'livekit-client';
import { watchApi, type WatchPartyStateDto } from '../../lib/watch-api';

export type WatchDeviceLists = {
  audioInputs: MediaDeviceInfo[];
  videoInputs: MediaDeviceInfo[];
  audioOutputs: MediaDeviceInfo[];
};

export type WatchCameraTile = {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  isLocal: boolean;
  micEnabled: boolean;
  camEnabled: boolean;
  speaking: boolean;
  videoTrack?: Track | MediaStreamTrack | null;
};

export type WatchMediaHookResult = {
  micEnabled: boolean;
  camEnabled: boolean;
  mediaBusy: boolean;
  sfuStatus: 'IDLE' | 'CONNECTING' | 'CONNECTED' | 'LOCAL_ONLY' | 'UNAVAILABLE';
  mediaError: string | null;
  speakingUserIds: string[];
  tiles: WatchCameraTile[];
  devices: WatchDeviceLists;
  selectedMicId: string;
  selectedCamId: string;
  selectedSpeakerId: string;
  localMutedIds: string[];
  perUserVolume: Record<string, number>;
  toggleMic: () => Promise<void>;
  setMicExplicit: (next: boolean) => Promise<void>;
  toggleCam: () => Promise<void>;
  forceMuteMic: () => Promise<void>;
  toggleLocalMuteUser: (userId: string) => void;
  setUserVolume: (userId: string, volume: number) => void;
  selectMic: (deviceId: string) => Promise<void>;
  selectCam: (deviceId: string) => Promise<void>;
  selectSpeaker: (deviceId: string) => void;
  clearError: () => void;
};

function mapMediaError(err: unknown): string {
  const msg = err instanceof Error ? err.message : '';
  if (msg === 'VOICE_PERMISSION_REQUIRED') return 'VOICE_PERMISSION_REQUIRED';
  if (msg === 'VIEW_ONLY_GUEST') return 'VIEW_ONLY_GUEST';
  const name = err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name) : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') return 'PERMISSION_DENIED';
  if (name === 'NotReadableError' || name === 'TrackStartError' || name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'DEVICE_BUSY';
  }
  return 'MEDIA_ERROR';
}

function getUserMediaWithTimeout(constraints: MediaStreamConstraints, timeoutMs = 3_500): Promise<MediaStream> {
  return Promise.race([
    navigator.mediaDevices.getUserMedia(constraints),
    new Promise<never>((_, reject) => {
      window.setTimeout(() => reject(Object.assign(new Error('Device timed out'), { name: 'NotReadableError' })), timeoutMs);
    }),
  ]);
}

export function useWatchMediaEngine(
  party: WatchPartyStateDto | null,
  myUserId: string,
  voicesVolume: number,
  onPartyUpdated?: (party: WatchPartyStateDto) => void,
): WatchMediaHookResult {
  const roomRef = useRef<Room | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const audioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map());
  const [micEnabled, setMicEnabled] = useState(false);
  const [camEnabled, setCamEnabled] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [sfuStatus, setSfuStatus] = useState<'IDLE' | 'CONNECTING' | 'CONNECTED' | 'LOCAL_ONLY' | 'UNAVAILABLE'>('IDLE');
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [speakingUserIds, setSpeakingUserIds] = useState<string[]>([]);
  const [remoteVideoTracks, setRemoteVideoTracks] = useState<Map<string, RemoteTrack>>(new Map());
  const [localVideoTrack, setLocalVideoTrack] = useState<Track | MediaStreamTrack | null>(null);
  const [devices, setDevices] = useState<WatchDeviceLists>({ audioInputs: [], videoInputs: [], audioOutputs: [] });
  const [selectedMicId, setSelectedMicId] = useState('');
  const [selectedCamId, setSelectedCamId] = useState('');
  const [selectedSpeakerId, setSelectedSpeakerId] = useState('');
  const [localMutedIds, setLocalMutedIds] = useState<string[]>([]);
  const [perUserVolume, setPerUserVolume] = useState<Record<string, number>>({});

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices({
        audioInputs: list.filter((d) => d.kind === 'audioinput'),
        videoInputs: list.filter((d) => d.kind === 'videoinput'),
        audioOutputs: list.filter((d) => d.kind === 'audiooutput'),
      });
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    void refreshDevices();
    const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    if (!md?.addEventListener) return;
    const onChange = () => { void refreshDevices(); };
    md.addEventListener('devicechange', onChange);
    return () => md.removeEventListener('devicechange', onChange);
  }, [refreshDevices]);

  // Apply master voicesVolume + per-person local mute & individual gain sliders.
  useEffect(() => {
    const mutedSet = new Set(localMutedIds);
    for (const [uid, el] of audioElsRef.current.entries()) {
      const userGain = mutedSet.has(uid) ? 0 : (perUserVolume[uid] ?? 1);
      el.volume = Math.max(0, Math.min(1, voicesVolume * userGain));
      el.muted = mutedSet.has(uid);
      const sinkable = el as HTMLAudioElement & { setSinkId?: (id: string) => Promise<void> };
      if (selectedSpeakerId && typeof sinkable.setSinkId === 'function') {
        void sinkable.setSinkId(selectedSpeakerId).catch(() => undefined);
      }
    }
  }, [voicesVolume, selectedSpeakerId, localMutedIds, perUserVolume]);

  const cleanupMedia = useCallback(() => {
    for (const el of audioElsRef.current.values()) {
      el.srcObject = null;
      el.remove();
    }
    audioElsRef.current.clear();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalVideoTrack(null);
    setRemoteVideoTracks(new Map());
    setSpeakingUserIds([]);
    if (roomRef.current) {
      void roomRef.current.disconnect().catch(() => undefined);
      roomRef.current = null;
    }
    setMicEnabled(false);
    setCamEnabled(false);
    setSfuStatus('IDLE');
  }, []);

  useEffect(() => cleanupMedia, [cleanupMedia, party?.id]);

  const ensureLiveKitConnected = useCallback(async (): Promise<Room | null> => {
    if (!party) return null;
    if (roomRef.current && roomRef.current.state === 'connected') return roomRef.current;
    setSfuStatus('CONNECTING');
    try {
      const grant = await watchApi.requestLiveKitToken(party.id);
      if (grant.configured === false || !grant.url || !grant.token) {
        setSfuStatus('LOCAL_ONLY');
        return null;
      }
      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
        audioCaptureDefaults: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          ...(selectedMicId ? { deviceId: selectedMicId } : {}),
        },
        videoCaptureDefaults: {
          resolution: VideoPresets.h360.resolution,
          ...(selectedCamId ? { deviceId: selectedCamId } : {}),
        },
        publishDefaults: {
          simulcast: true,
          videoSimulcastLayers: [VideoPresets.h180, VideoPresets.h360],
        },
      });

      room.on(RoomEvent.TrackSubscribed, (track, _pub, participant) => {
        if (track.kind === Track.Kind.Video) {
          setRemoteVideoTracks((prev) => new Map(prev).set(participant.identity, track));
        } else if (track.kind === Track.Kind.Audio) {
          const el = track.attach() as HTMLAudioElement;
          el.autoplay = true;
          el.volume = Math.max(0, Math.min(1, voicesVolume));
          document.body.appendChild(el);
          audioElsRef.current.set(participant.identity, el);
        }
      });

      room.on(RoomEvent.TrackUnsubscribed, (track, _pub, participant) => {
        if (track.kind === Track.Kind.Video) {
          setRemoteVideoTracks((prev) => {
            const next = new Map(prev);
            next.delete(participant.identity);
            return next;
          });
        } else if (track.kind === Track.Kind.Audio) {
          const el = audioElsRef.current.get(participant.identity);
          if (el) {
            track.detach(el);
            el.remove();
            audioElsRef.current.delete(participant.identity);
          }
        }
      });

      room.on(RoomEvent.ActiveSpeakersChanged, (speakers: Participant[]) => {
        setSpeakingUserIds(speakers.map((sp) => sp.identity));
      });

      room.on(RoomEvent.Disconnected, () => { setSfuStatus('IDLE'); });

      await room.connect(grant.url, grant.token);
      roomRef.current = room;
      setSfuStatus('CONNECTED');
      return room;
    } catch {
      setSfuStatus('LOCAL_ONLY');
      return null;
    }
  }, [party, selectedCamId, selectedMicId, voicesVolume]);

  const someoneHasMedia = Boolean(party?.members.some((m) => m.active && (m.micEnabled || m.camEnabled)));
  useEffect(() => {
    if (!party || !someoneHasMedia || sfuStatus !== 'IDLE') return;
    void ensureLiveKitConnected();
  }, [party, someoneHasMedia, sfuStatus, ensureLiveKitConnected]);

  const publishMediaState = useCallback(
    async (nextMic: boolean, nextCam: boolean) => {
      if (!party) return;
      const updated = await watchApi.updateMediaState(party.id, nextMic, nextCam);
      onPartyUpdated?.(updated);
    },
    [party, onPartyUpdated],
  );

  const setMicExplicit = useCallback(async (nextMic: boolean) => {
    if (!party || mediaBusy || nextMic === micEnabled) return;
    setMediaBusy(true);
    setMediaError(null);
    try {
      // Check server permission BEFORE opening mic hardware!
      await publishMediaState(nextMic, camEnabled);
      const room = await ensureLiveKitConnected();
      if (room) {
        await room.localParticipant.setMicrophoneEnabled(nextMic, {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          ...(selectedMicId ? { deviceId: selectedMicId } : {}),
        });
      } else if (nextMic && typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function') {
        try {
          const stream = await getUserMediaWithTimeout({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(selectedMicId ? { deviceId: selectedMicId } : {}) },
          });
          localStreamRef.current?.getAudioTracks().forEach((t) => t.stop());
          const prevVideo = localStreamRef.current?.getVideoTracks() ?? [];
          localStreamRef.current = new MediaStream([...stream.getAudioTracks(), ...prevVideo]);
        } catch (err) {
          const code = mapMediaError(err);
          if (code === 'PERMISSION_DENIED') {
            setMediaError(code);
            await publishMediaState(false, camEnabled).catch(() => undefined);
            return;
          }
        }
      } else if (!nextMic) {
        localStreamRef.current?.getAudioTracks().forEach((t) => t.stop());
      }
      setMicEnabled(nextMic);
      void refreshDevices();
    } catch (err) {
      setMediaError(mapMediaError(err));
    } finally {
      setMediaBusy(false);
    }
  }, [party, mediaBusy, micEnabled, camEnabled, ensureLiveKitConnected, selectedMicId, refreshDevices, publishMediaState]);

  const toggleMic = useCallback(async () => setMicExplicit(!micEnabled), [setMicExplicit, micEnabled]);

  const toggleCam = useCallback(async () => {
    if (!party || mediaBusy) return;
    const nextCam = !camEnabled;
    setMediaBusy(true);
    setMediaError(null);
    try {
      await publishMediaState(micEnabled, nextCam);
      const room = await ensureLiveKitConnected();
      if (room) {
        await room.localParticipant.setCameraEnabled(nextCam, {
          resolution: VideoPresets.h360.resolution,
          ...(selectedCamId ? { deviceId: selectedCamId } : {}),
        });
        const pub = room.localParticipant.getTrackPublication(Track.Source.Camera);
        setLocalVideoTrack(nextCam ? ((pub?.track as LocalTrack | undefined) ?? null) : null);
      } else if (nextCam && typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function') {
        try {
          const stream = await getUserMediaWithTimeout({
            video: { width: { ideal: 640 }, height: { ideal: 360 }, ...(selectedCamId ? { deviceId: selectedCamId } : {}) },
          });
          localStreamRef.current?.getVideoTracks().forEach((t) => t.stop());
          const prevAudio = localStreamRef.current?.getAudioTracks() ?? [];
          const vidTrack = stream.getVideoTracks()[0] ?? null;
          localStreamRef.current = new MediaStream([...prevAudio, ...(vidTrack ? [vidTrack] : [])]);
          setLocalVideoTrack(vidTrack);
        } catch (err) {
          const code = mapMediaError(err);
          if (code === 'PERMISSION_DENIED') {
            setMediaError(code);
            await publishMediaState(micEnabled, false).catch(() => undefined);
            return;
          }
          setLocalVideoTrack(null);
        }
      } else if (!nextCam) {
        localStreamRef.current?.getVideoTracks().forEach((t) => t.stop());
        setLocalVideoTrack(null);
      }
      setCamEnabled(nextCam);
      void refreshDevices();
    } catch (err) {
      setMediaError(mapMediaError(err));
    } finally {
      setMediaBusy(false);
    }
  }, [party, mediaBusy, camEnabled, micEnabled, ensureLiveKitConnected, selectedCamId, refreshDevices, publishMediaState]);

  const forceMuteMic = useCallback(async () => {
    if (!micEnabled && !camEnabled) return;
    if (roomRef.current) await roomRef.current.localParticipant.setMicrophoneEnabled(false).catch(() => undefined);
    localStreamRef.current?.getAudioTracks().forEach((t) => t.stop());
    setMicEnabled(false);
    if (party) await publishMediaState(false, camEnabled).catch(() => undefined);
  }, [micEnabled, camEnabled, party, publishMediaState]);

  const toggleLocalMuteUser = useCallback((uid: string) => {
    setLocalMutedIds((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  }, []);

  const setUserVolume = useCallback((uid: string, volume: number) => {
    setPerUserVolume((prev) => ({ ...prev, [uid]: Math.max(0, Math.min(1, volume)) }));
  }, []);

  const selectMic = useCallback(async (deviceId: string) => {
    setSelectedMicId(deviceId);
    if (roomRef.current && micEnabled) await roomRef.current.switchActiveDevice('audioinput', deviceId).catch(() => undefined);
  }, [micEnabled]);

  const selectCam = useCallback(async (deviceId: string) => {
    setSelectedCamId(deviceId);
    if (roomRef.current && camEnabled) await roomRef.current.switchActiveDevice('videoinput', deviceId).catch(() => undefined);
  }, [camEnabled]);

  const speakingSet = new Set(speakingUserIds);
  // Show anyone with camera ON OR mic ON (camera-off speakers appear as sleek floating avatar tiles!).
  const tiles: WatchCameraTile[] = (party?.members ?? [])
    .filter((m) => {
      if (!m.active) return false;
      const isLocal = m.userId === myUserId;
      const hasCam = isLocal ? camEnabled : m.camEnabled;
      const hasMic = isLocal ? micEnabled : m.micEnabled;
      return hasCam || hasMic;
    })
    .map((m) => {
      const isLocal = m.userId === myUserId;
      return {
        userId: m.userId,
        displayName: m.displayName || m.username,
        avatarUrl: m.avatarUrl ?? null,
        isLocal,
        micEnabled: isLocal ? micEnabled : m.micEnabled,
        camEnabled: isLocal ? camEnabled : m.camEnabled,
        speaking: speakingSet.has(m.userId),
        videoTrack: isLocal ? localVideoTrack : (remoteVideoTracks.get(m.userId) ?? null),
      };
    });

  return {
    micEnabled, camEnabled, mediaBusy, sfuStatus, mediaError, speakingUserIds, tiles, devices,
    selectedMicId, selectedCamId, selectedSpeakerId, localMutedIds, perUserVolume,
    toggleMic, setMicExplicit, toggleCam, forceMuteMic, toggleLocalMuteUser, setUserVolume,
    selectMic, selectCam, selectSpeaker: setSelectedSpeakerId, clearError: () => setMediaError(null),
  };
}
