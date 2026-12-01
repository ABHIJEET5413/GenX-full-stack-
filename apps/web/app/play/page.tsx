'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2, Heart, Lock, Settings, Users, Volume2, VolumeX } from 'lucide-react';
import { Button, Card, EmptyState, Spinner, useToast } from '@genx/ui-kit';
import { useAuth } from '../../components/app-providers';
import { AuthGate } from '../../components/auth-gate';
import { CoupleRealmPanel } from '../../components/play/couple-realm-panel';
import { OnlineGamesHub } from '../../components/play/hub/games-hub';
import { ONLINE_GAMES_CATALOG } from '../../components/play/hub/games-catalog';
import { PlayInviteModal } from '../../components/play/play-invite-modal';
import { PlayPortalOverlay } from '../../components/play/play-portal-overlay';
import { PlaySettingsModal } from '../../components/play/play-settings-modal';
import {
  ensurePlayBackendReady,
  playApi,
  type OnlineGameKey,
  type PlayBackendStatus,
  type PlayGameKey,
  type PlayHubGameStatDto,
  type PlayInviteDto,
  type PlayOnlinePlayerDto,
  type PlayRoomDto,
} from '../../lib/play-api';
import {
  loadPlaySettings,
  playAudio,
  savePlaySettings,
  type PlayAudioSettings,
  type PlayAudioTrack,
} from '../../lib/play-audio';
import s from '../../components/play/play-world.module.css';

// Lazy-loaded game stages so Three.js & game bundles never impact Home/Explore/Reels/Messages
const GameLoaderFallback = () => (
  <div style={{ position: 'fixed', inset: 0, zIndex: 90, display: 'grid', placeItems: 'center', background: '#050814', color: '#fff' }}>
    <Card variant="glass" padding={24} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Spinner size="md" />
      <span>Loading game engine…</span>
    </Card>
  </div>
);

const NeonRailRush = dynamic(() => import('../../components/play/runner/neon-rail-rush'), { ssr: false, loading: GameLoaderFallback });
const ApexTower3D = dynamic(() => import('../../components/play/games/apex-tower/apex-tower-3d'), { ssr: false, loading: GameLoaderFallback });
const VoidStrikers = dynamic(() => import('../../components/play/games/void-strikers/void-strikers'), { ssr: false, loading: GameLoaderFallback });
const PrismBreaker = dynamic(() => import('../../components/play/games/prism-breaker/prism-breaker'), { ssr: false, loading: GameLoaderFallback });

type WorldSection = 'ONLINE' | 'COUPLE';

export default function PlayWorldPage() {
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();

  const [settings, setSettings] = useState<PlayAudioSettings>(loadPlaySettings);
  const [portalOpen, setPortalOpen] = useState(() => loadPlaySettings().portalEnabled);
  const [section, setSection] = useState<WorldSection>('ONLINE');
  const [coupleMode, setCoupleMode] = useState<'COUPLE_NORMAL' | 'COUPLE_NSFW'>('COUPLE_NORMAL');
  const [activeGame, setActiveGame] = useState<OnlineGameKey | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteRealm, setInviteRealm] = useState<'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW'>('ONLINE');
  const [inviteGameKey, setInviteGameKey] = useState<PlayGameKey>('NEON_RAIL_RUSH');
  const [onlinePlayers, setOnlinePlayers] = useState<PlayOnlinePlayerDto[]>([]);
  const [countsByGame, setCountsByGame] = useState<Record<string, number>>({});
  const [myStatsByGame, setMyStatsByGame] = useState<Record<string, PlayHubGameStatDto>>({});
  const [invites, setInvites] = useState<PlayInviteDto[]>([]);
  const [activeRoom, setActiveRoom] = useState<PlayRoomDto | null>(null);
  const [lbRefresh, setLbRefresh] = useState(0);
  const [backendStatus, setBackendStatus] = useState<PlayBackendStatus>('checking');
  const [wakeElapsedSec, setWakeElapsedSec] = useState(0);
  const [wakeAttempt, setWakeAttempt] = useState(0);

  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';
  const isGuest = authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS';

  const activeRealm: PlayAudioTrack = section === 'ONLINE' ? 'ONLINE' : coupleMode;
  const presenceGameKey =
    section === 'ONLINE'
      ? (activeGame ?? 'HUB')
      : coupleMode;
  const activeActivity =
    section === 'ONLINE'
      ? activeGame
        ? `Playing ${ONLINE_GAMES_CATALOG.find((g) => g.key === activeGame)?.title ?? activeGame}`
        : 'Browsing Games Hub'
      : coupleMode === 'COUPLE_NSFW'
        ? 'Couple · After-Dark'
        : 'Couple · Romantic Mode';

  const updateSettings = useCallback((next: PlayAudioSettings) => {
    setSettings(next);
    savePlaySettings(next);
    playAudio.updateSettings(next);
  }, []);

  const onGameFinished = useCallback(() => setLbRefresh((n) => n + 1), []);
  const exitGame = useCallback(() => {
    setActiveGame(null);
    setLbRefresh((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!isNormal) return;
    playAudio.startTrack(activeRealm, settings);
  }, [isNormal, activeRealm, settings]);

  useEffect(() => {
    if (isNormal && portalOpen) playAudio.sfxPortal();
    return () => {
      playAudio.stop();
    };
  }, [isNormal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Automatically wake Render's secondary backend (`genx-services-extra`) on entering /play
  useEffect(() => {
    if (!isNormal) return;
    const ac = new AbortController();
    void ensurePlayBackendReady({
      signal: ac.signal,
      onStatus: (status, sec) => {
        setBackendStatus(status);
        setWakeElapsedSec(sec);
      },
    }).then((ready) => {
      if (ready && !ac.signal.aborted) {
        setLbRefresh((n) => n + 1);
      }
    });
    return () => ac.abort();
  }, [isNormal, wakeAttempt]);

  const refreshHubStats = useCallback(() => {
    void playApi
      .getHubSummary()
      .then((res) => {
        setCountsByGame(res.countsByGame);
        setMyStatsByGame(res.myStatsByGame);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!isNormal || backendStatus !== 'ready') return;
    refreshHubStats();
  }, [isNormal, backendStatus, lbRefresh, refreshHubStats]);

  // Strictly Play-scoped online presence (waits until backend is awake so cold starts never drop beats)
  useEffect(() => {
    if (!isNormal || backendStatus !== 'ready') return;
    const sendBeat = () => {
      void playApi
        .heartbeat({
          realm: activeRealm,
          gameKey: presenceGameKey,
          activity: activeActivity,
          ...(user?.username ? { username: user.username } : {}),
          ...(user?.name ? { displayName: user.name } : {}),
          ...(user?.avatarSmallUrl !== undefined ? { avatarUrl: user.avatarSmallUrl } : {}),
        })
        .then((res) => {
          setOnlinePlayers(res.onlineUsers);
          if (res.countsByGame) setCountsByGame(res.countsByGame);
        })
        .catch(() => undefined);
      void playApi.listInvites().then((res) => setInvites(res.items)).catch(() => undefined);
    };

    sendBeat();
    const interval = setInterval(sendBeat, 20_000);
    const onHide = () => playApi.leaveBeacon();
    window.addEventListener('pagehide', onHide);
      return () => {
      clearInterval(interval);
      window.removeEventListener('pagehide', onHide);
      void playApi.leave().catch(() => undefined);
    };
  }, [isNormal, backendStatus, activeRealm, presenceGameKey, activeActivity, user?.avatarSmallUrl, user?.name, user?.username]);

  const handleRespondInvite = async (inv: PlayInviteDto, action: 'ACCEPT' | 'DECLINE') => {
    try {
      const res = await playApi.respondInvite(inv.id, action);
      setInvites((prev) => prev.filter((x) => x.id !== inv.id));
      if (action === 'ACCEPT' && res.room) {
        setActiveRoom(res.room);
        if (res.room.realm === 'COUPLE_NORMAL' || res.room.realm === 'COUPLE_NSFW') {
          setActiveGame(null);
          setSection('COUPLE');
          setCoupleMode(res.room.realm);
        } else {
          setSection('ONLINE');
        }
        addToast('success', `Joined @${inv.fromUsername}'s room (${res.room.code})`);
      }
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Could not respond to invite.');
    }
  };

  if (authStatus === 'loading') {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#060612', color: '#fff' }}>
        <Card variant="glass" padding={24} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Spinner size="md" />
          <span>Opening Play World…</span>
        </Card>
      </div>
    );
  }

  if (authStatus !== 'authenticated' || !user) return <AuthGate />;

  if (isGuest) {
    return (
      <div className={`${s.worldShell} ${s.realmOnline}`} style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
        <EmptyState
          icon={<Lock size={28} />}
          title="Complete your account to enter GenX Play"
          description="Sign up for a full GenX account to play all 4 Online Games, climb weekly leaderboards, and invite followers."
          secondaryAction={<Link href="/complete-account"><Button>Complete account</Button></Link>}
        />
      </div>
    );
  }

  const realmClass =
    section === 'ONLINE' ? s.realmOnline : coupleMode === 'COUPLE_NSFW' ? s.realmNsfw : s.realmRomantic;

  return (
    <div className={`${s.worldShell} ${realmClass}`}>
      <PlayPortalOverlay open={portalOpen} onDone={() => setPortalOpen(false)} />

      {/* Fullscreen Dynamic Game Stage */}
      {activeGame === 'NEON_RAIL_RUSH' && (
        <NeonRailRush
          initialBest={myStatsByGame.NEON_RAIL_RUSH?.bestScore ?? 0}
          settings={settings}
          onChangeSettings={updateSettings}
          onExit={exitGame}
          onRunFinished={onGameFinished}
        />
      )}
      {activeGame === 'APEX_TOWER_3D' && (
        <ApexTower3D
          initialBest={myStatsByGame.APEX_TOWER_3D?.bestScore ?? 0}
          settings={settings}
          onChangeSettings={updateSettings}
          onExit={exitGame}
          onRunFinished={onGameFinished}
        />
      )}
      {activeGame === 'VOID_STRIKERS' && (
        <VoidStrikers
          initialBest={myStatsByGame.VOID_STRIKERS?.bestScore ?? 0}
          settings={settings}
          onChangeSettings={updateSettings}
          onExit={exitGame}
          onRunFinished={onGameFinished}
        />
      )}
      {activeGame === 'PRISM_BREAKER' && (
        <PrismBreaker
          initialBest={myStatsByGame.PRISM_BREAKER?.bestScore ?? 0}
          settings={settings}
          onChangeSettings={updateSettings}
          onExit={exitGame}
          onRunFinished={onGameFinished}
        />
      )}

      <header className={s.hudBar}>
        <div className={s.hudGroup}>
          <Link href="/" className={s.exitLink} onClick={() => { playAudio.stop(); playApi.leaveBeacon(); }}>
            <ArrowLeft size={15} aria-hidden="true" /> <span>Return to GenX</span>
          </Link>

          <div className={s.worldTabs} role="tablist" aria-label="Play World realms">
            <button type="button" role="tab" aria-selected={section === 'ONLINE'} className={`${s.worldTab} ${section === 'ONLINE' ? s.worldTabActive : ''}`} onClick={() => setSection('ONLINE')}>
              <Gamepad2 size={15} aria-hidden="true" /> <span>Online Games</span>
            </button>
            <button type="button" role="tab" aria-selected={section === 'COUPLE'} className={`${s.worldTab} ${section === 'COUPLE' ? s.worldTabActive : ''}`} onClick={() => setSection('COUPLE')}>
              <Heart size={15} aria-hidden="true" /> <span>Couple Games</span>
            </button>
          </div>
        </div>

        <div className={s.hudGroup}>
          {section === 'COUPLE' ? (
            <button type="button" className={s.onlineBadgeBtn} onClick={() => { setInviteRealm(coupleMode); setInviteGameKey(coupleMode === 'COUPLE_NSFW' ? 'COUPLE_AFTER_DARK' : 'COUPLE_SPARK'); setInviteOpen(true); }}>
              <span className={s.onlineDot} aria-hidden="true" /> <Users size={14} aria-hidden="true" /> <span>{Math.max(1, onlinePlayers.length)} Online in Play</span>
            </button>
          ) : (
            <span className={s.onlineBadgeBtn} style={{ cursor: 'default' }}>
              <span className={s.onlineDot} aria-hidden="true" /> <Users size={14} aria-hidden="true" /> <span>{Math.max(1, onlinePlayers.length)} Online in Play</span>
            </span>
          )}
          <button type="button" className={s.iconPill} aria-label={settings.musicEnabled ? 'Mute background music' : 'Unmute background music'} onClick={() => updateSettings({ ...settings, musicEnabled: !settings.musicEnabled })}>
            {settings.musicEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <button type="button" className={s.iconPill} aria-label="Play audio and settings" onClick={() => setSettingsOpen(true)}>
            <Settings size={15} />
          </button>
        </div>
      </header>

      <main className={s.content}>
        {(backendStatus === 'waking' || backendStatus === 'offline') && (
          <div className={s.inviteBanner} role="status" data-testid="play-backend-wake-banner">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              {backendStatus === 'waking' && <Spinner size="sm" />}
              {backendStatus === 'waking'
                ? `Waking up Play & Rankings server… (${wakeElapsedSec}s) — leaderboard will appear automatically.`
                : 'Play server is still starting up. Tap Retry to connect.'}
            </span>
            {backendStatus === 'offline' && (
              <Button type="button" size="sm" onClick={() => setWakeAttempt((n) => n + 1)}>Retry</Button>
            )}
          </div>
        )}

        {invites.map((inv) => (
          <div key={inv.id} className={s.inviteBanner} role="status">
            <span>
              <strong>@{inv.fromUsername}</strong> invited you to <strong>{inv.gameKey.replace(/_/g, ' ')}</strong> (Room {inv.roomCode})
            </span>
            <div className={s.hudGroup}>
              <Button type="button" size="sm" onClick={() => void handleRespondInvite(inv, 'ACCEPT')}>Accept</Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => void handleRespondInvite(inv, 'DECLINE')}>Decline</Button>
            </div>
          </div>
        ))}

        {section === 'ONLINE' ? (
          <OnlineGamesHub
            countsByGame={countsByGame}
            myStatsByGame={myStatsByGame}
            lbRefresh={lbRefresh}
            backendStatus={backendStatus}
            wakeElapsedSec={wakeElapsedSec}
            onRetryWake={() => setWakeAttempt((n) => n + 1)}
            onLaunchGame={(gk) => setActiveGame(gk)}
          />
        ) : (
          <CoupleRealmPanel
            subMode={coupleMode}
            onSelectSubMode={setCoupleMode}
            activeRoom={activeRoom}
            onOpenInvite={(realm, gKey) => {
              setInviteRealm(realm);
              setInviteGameKey(gKey);
              setInviteOpen(true);
            }}
          />
        )}
      </main>

      <PlaySettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} settings={settings} onChange={updateSettings} />

      <PlayInviteModal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        realm={inviteRealm}
        gameKey={inviteGameKey}
        onlinePlayers={onlinePlayers}
        onRoomReady={setActiveRoom}
      />
    </div>
  );
}
