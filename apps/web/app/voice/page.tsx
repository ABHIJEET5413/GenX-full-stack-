'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Spinner } from '@genx/ui-kit';
import { useAuth } from '../../components/app-providers';
import { AppShell, LockedFeatureNotice } from '../../components/app-shell';
import { setRealmAmbientSound } from '../../components/voice/voice-ambient-audio';
import { VoiceLobby } from '../../components/voice/voice-lobby';
import { VoiceAgeBlockedScreen, VoiceOnboarding } from '../../components/voice/voice-onboarding';
import { VoicePortalTransition } from '../../components/voice/voice-portal-transition';
import { VoiceRoomStage } from '../../components/voice/voice-room-stage';
import { ensurePlayBackendReady } from '../../lib/play-api';
import {
  voiceApi,
  type VoiceAccessGateDto,
  type VoiceRoomDetailDto,
  type VoiceSelfProfileDto,
} from '../../lib/voice-api';
import { isVoiceRoomsFeatureEnabled } from '../../lib/voice-catalog';

const VISIT_STORAGE_KEY = 'genx:voice-realm-visited';
const SOUND_MUTE_KEY = 'genx:voice-realm-muted';

function VoiceRealmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { authStatus, user } = useAuth();

  const roomParam = searchParams.get('room');
  const enabled = isVoiceRoomsFeatureEnabled();
  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';

  const [portalMode, setPortalMode] = useState<'enter' | 'exit' | 'none'>('enter');
  const [repeatVisit, setRepeatVisit] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);

  const [accessState, setAccessState] = useState<'loading' | 'blocked' | 'onboarding' | 'ready'>('loading');
  const [blockedInfo, setBlockedInfo] = useState<{ title: string; message: string }>({
    title: 'Voice Rooms Unavailable',
    message: 'Voice Rooms is available exclusively to verified adult (18+) members.',
  });
  const [lockedAccountAge, setLockedAccountAge] = useState<number | null>(null);
  const [profile, setProfile] = useState<VoiceSelfProfileDto | null>(null);
  const [activeRoom, setActiveRoom] = useState<VoiceRoomDetailDto | null>(null);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const enteredRoomIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setRepeatVisit(window.sessionStorage.getItem(VISIT_STORAGE_KEY) === '1');
    setSoundMuted(window.localStorage.getItem(SOUND_MUTE_KEY) === '1');
    window.sessionStorage.setItem(VISIT_STORAGE_KEY, '1');
    return () => { setRealmAmbientSound(false); };
  }, []);

  const toggleSoundMuted = () => {
    setSoundMuted((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') window.localStorage.setItem(SOUND_MUTE_KEY, next ? '1' : '0');
      if (next) {
        setAmbientOn(false);
        setRealmAmbientSound(false);
      }
      return next;
    });
  };

  const toggleAmbient = () => {
    if (soundMuted) {
      setSoundMuted(false);
      if (typeof window !== 'undefined') window.localStorage.setItem(SOUND_MUTE_KEY, '0');
      setAmbientOn(true);
      setRealmAmbientSound(true);
      return;
    }
    setAmbientOn((prev) => {
      const next = !prev;
      setRealmAmbientSound(next);
      return next;
    });
  };

  const checkAccess = useCallback(async () => {
    if (!isNormal || !enabled) return;
    setAccessState('loading');
    const ac = new AbortController();
    void ensurePlayBackendReady({ signal: ac.signal }).catch(() => undefined);
    void fetch('/v1/voice/wakeup', { credentials: 'include' }).catch(() => undefined);

    try {
      const res: VoiceAccessGateDto = await voiceApi.checkAccess();
      if (!res.allowed) {
        const isAge = res.code === 'UNDER_18_BLOCKED' || res.code === 'VOICE_ROOMS_UNDER_18' || res.code === 'VOICE_ROOMS_UNDER_18_LOCKED';
        setBlockedInfo({
          title: isAge ? 'Voice Rooms is 18+ Only' : 'Access Restricted',
          message: res.message,
        });
        setPortalMode('none');
        setAccessState('blocked');
        return;
      }
      setLockedAccountAge(res.lockedAccountAgeYears);
      if (res.hasProfile && res.profile) {
        setProfile(res.profile);
        setAccessState('ready');
      } else {
        setProfile(null);
        setAccessState('onboarding');
      }
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      const code = (err as { code?: string })?.code;
      const msg = (err as { serverMessage?: string })?.serverMessage;
      const isAge = code === 'UNDER_18_BLOCKED' || code === 'VOICE_ROOMS_UNDER_18' || code === 'VOICE_ROOMS_UNDER_18_LOCKED';
      setBlockedInfo({
        title: isAge ? 'Voice Rooms is 18+ Only' : status === 404 ? 'Voice Rooms Disabled' : 'Could Not Enter Voice Rooms',
        message: msg || 'Voice Rooms is temporarily unavailable.',
      });
      setPortalMode('none');
      setAccessState('blocked');
    }
  }, [isNormal, enabled]);

  useEffect(() => {
    void checkAccess();
  }, [checkAccess]);

  // Direct join if URL has ?room=<id>
  useEffect(() => {
    if (accessState !== 'ready' || !profile) return;
    if (!roomParam) {
      enteredRoomIdRef.current = null;
      setActiveRoom(null);
      return;
    }
    if (enteredRoomIdRef.current === roomParam && activeRoom?.id === roomParam) return;
    let cancelled = false;
    setJoiningRoom(true);
    voiceApi
      .joinRoom(roomParam)
      .then((res) => {
        if (!cancelled) {
          enteredRoomIdRef.current = res.room.id;
          setActiveRoom(res.room);
        }
      })
      .catch(() => {
        if (!cancelled) router.replace('/voice');
      })
      .finally(() => {
        if (!cancelled) setJoiningRoom(false);
      });
    return () => { cancelled = true; };
  }, [accessState, profile, roomParam, activeRoom?.id, router]);

  const handleEnterRoom = (room: VoiceRoomDetailDto) => {
    enteredRoomIdRef.current = room.id;
    setActiveRoom(room);
    router.replace(`/voice?room=${encodeURIComponent(room.id)}`);
  };

  const handleLeaveRoom = () => {
    enteredRoomIdRef.current = null;
    setActiveRoom(null);
    router.replace('/voice');
  };

  const handleExitRealm = () => {
    setRealmAmbientSound(false);
    setAmbientOn(false);
    setPortalMode('exit');
  };

  if (!enabled) {
    return (
      <AppShell>
        <div style={{ maxWidth: 520, margin: '64px auto', padding: 24, textAlign: 'center' }} data-testid="voice-feature-disabled">
          <h1 style={{ margin: '0 0 8px' }}>Voice Rooms</h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>Voice Rooms is currently turned off in this environment.</p>
        </div>
      </AppShell>
    );
  }

  if (authStatus === 'loading') {
    return (
      <AppShell>
        <div style={{ display: 'flex', justifyContent: 'center', padding: 64 }}>
          <Spinner />
        </div>
      </AppShell>
    );
  }

  if (!isNormal) {
    return (
      <AppShell>
        <LockedFeatureNotice feature="Voice Rooms (18+)" />
      </AppShell>
    );
  }

  return (
    <>
      {portalMode !== 'none' && (
        <VoicePortalTransition
          direction={portalMode}
          repeatVisit={repeatVisit}
          soundMuted={soundMuted}
          onToggleSound={toggleSoundMuted}
          onComplete={() => {
            if (portalMode === 'exit') {
              router.push('/');
            } else {
              setPortalMode('none');
            }
          }}
        />
      )}

      {accessState === 'loading' || joiningRoom ? (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            background: '#050814',
            color: '#99f6e4',
          }}
          data-testid="voice-loading"
        >
          <Spinner />
          <span style={{ fontSize: '0.88rem', fontWeight: 700 }}>
            {joiningRoom ? 'Joining Voice Room...' : 'Opening Aether Voice Realm...'}
          </span>
        </div>
      ) : accessState === 'blocked' ? (
        <VoiceAgeBlockedScreen
          title={blockedInfo.title}
          message={blockedInfo.message}
          onExit={handleExitRealm}
        />
      ) : accessState === 'onboarding' ? (
        <VoiceOnboarding
          lockedAccountAgeYears={lockedAccountAge}
          soundMuted={soundMuted}
          onCompleted={(created) => {
            setProfile(created);
            setAccessState('ready');
          }}
          onUnder18Locked={(msg) => {
            setBlockedInfo({ title: 'Voice Rooms is 18+ Only', message: msg });
            setAccessState('blocked');
          }}
          onExit={handleExitRealm}
        />
      ) : activeRoom && profile ? (
        <VoiceRoomStage
          initialRoom={activeRoom}
          myUserId={user.id}
          myProfile={profile}
          soundMuted={soundMuted}
          onProfileChange={setProfile}
          onLeaveRoom={handleLeaveRoom}
        />
      ) : profile ? (
        <VoiceLobby
          myUserId={user.id}
          profile={profile}
          ambientOn={ambientOn}
          soundMuted={soundMuted}
          onToggleAmbient={toggleAmbient}
          onProfileChange={setProfile}
          onEnterRoom={handleEnterRoom}
          onExitRealm={handleExitRealm}
        />
      ) : null}
    </>
  );
}

export default function VoiceRoomsPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100dvh', background: '#050814' }} />}>
      <VoiceRealmContent />
    </Suspense>
  );
}
