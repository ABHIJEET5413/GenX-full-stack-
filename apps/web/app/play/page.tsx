'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Gamepad2, Heart, Lock, Settings, UserPlus, Users, Volume2, VolumeX } from 'lucide-react';
import { Button, Card, EmptyState, Spinner, useToast } from '@genx/ui-kit';
import { useAuth } from '../../components/app-providers';
import { AuthGate } from '../../components/auth-gate';
import { CoupleRealmPanel } from '../../components/play/couple-realm-panel';
import { PlayInviteModal } from '../../components/play/play-invite-modal';
import { PlayLeaderboardPanel } from '../../components/play/play-leaderboard-panel';
import { PlayPortalOverlay } from '../../components/play/play-portal-overlay';
import { PlaySettingsModal } from '../../components/play/play-settings-modal';
import { NeonRailRush } from '../../components/play/runner/neon-rail-rush';
import { playApi, type PlayGameKey, type PlayInviteDto, type PlayOnlinePlayerDto, type PlayRoomDto } from '../../lib/play-api';
import {
  loadPlaySettings,
  playAudio,
  savePlaySettings,
  type PlayAudioSettings,
  type PlayAudioTrack,
} from '../../lib/play-audio';
import s from '../../components/play/play-world.module.css';

type WorldSection = 'ONLINE' | 'COUPLE';

export default function PlayWorldPage() {
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();

  const [settings, setSettings] = useState<PlayAudioSettings>(loadPlaySettings);
  const [portalOpen, setPortalOpen] = useState(() => loadPlaySettings().portalEnabled);
  const [section, setSection] = useState<WorldSection>('ONLINE');
  const [coupleMode, setCoupleMode] = useState<'COUPLE_NORMAL' | 'COUPLE_NSFW'>('COUPLE_NORMAL');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteRealm, setInviteRealm] = useState<'ONLINE' | 'COUPLE_NORMAL' | 'COUPLE_NSFW'>('ONLINE');
  const [inviteGameKey, setInviteGameKey] = useState<PlayGameKey>('NEON_RAIL_RUSH');
  const [onlinePlayers, setOnlinePlayers] = useState<PlayOnlinePlayerDto[]>([]);
  const [invites, setInvites] = useState<PlayInviteDto[]>([]);
  const [activeRoom, setActiveRoom] = useState<PlayRoomDto | null>(null);
  const [lbRefresh, setLbRefresh] = useState(0);

  const isNormal = authStatus === 'authenticated' && user?.accountType === 'NORMAL';
  const isGuest = authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS';

  const activeRealm: PlayAudioTrack = section === 'ONLINE' ? 'ONLINE' : coupleMode;
  const activeActivity =
    section === 'ONLINE'
      ? 'Playing Neon Rail Rush'
      : coupleMode === 'COUPLE_NSFW'
        ? 'Couple · After-Dark'
        : 'Couple · Romantic Mode';

  const updateSettings = useCallback((next: PlayAudioSettings) => {
    setSettings(next);
    savePlaySettings(next);
    playAudio.updateSettings(next);
  }, []);

  // Adaptive continuous soundtrack per realm; clean stop on leaving /play
  useEffect(() => {
    if (!isNormal) return;
    playAudio.startTrack(activeRealm, settings);
  }, [isNormal, activeRealm, settings]);

  useEffect(() => {
    if (isNormal && portalOpen) {
      playAudio.sfxPortal();
    }
    return () => {
      playAudio.stop();
    };
  }, [isNormal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Play-scoped online presence (strictly isolated from main GenX website presence)
  useEffect(() => {
    if (!isNormal) return;
    const sendBeat = () => {
      void playApi
        .heartbeat({
          realm: activeRealm,
          activity: activeActivity,
          ...(user?.username ? { username: user.username } : {}),
          ...(user?.name ? { displayName: user.name } : {}),
          ...(user?.avatarSmallUrl !== undefined ? { avatarUrl: user.avatarSmallUrl } : {}),
        })
        .then((res) => setOnlinePlayers(res.onlineUsers))
        .catch(() => undefined);
      void playApi
        .listInvites()
        .then((res) => setInvites(res.items))
        .catch(() => undefined);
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
  }, [isNormal, activeRealm, activeActivity, user?.avatarSmallUrl, user?.name, user?.username]);

  const handleRespondInvite = async (inv: PlayInviteDto, action: 'ACCEPT' | 'DECLINE') => {
    try {
      const res = await playApi.respondInvite(inv.id, action);
      setInvites((prev) => prev.filter((x) => x.id !== inv.id));
      if (action === 'ACCEPT' && res.room) {
        setActiveRoom(res.room);
        if (res.room.realm === 'COUPLE_NORMAL' || res.room.realm === 'COUPLE_NSFW') {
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

  if (authStatus !== 'authenticated' || !user) {
    return <AuthGate />;
  }

  if (isGuest) {
    return (
      <div className={`${s.worldShell} ${s.realmOnline}`} style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
        <EmptyState
          icon={<Lock size={28} />}
          title="Complete your account to enter GenX Play"
          description="Sign up for a full GenX account to play Neon Rail Rush, climb weekly leaderboards, and invite followers."
          secondaryAction={<Link href="/complete-account"><Button>Complete account</Button></Link>}
        />
      </div>
    );
  }

  const realmClass =
    section === 'ONLINE'
      ? s.realmOnline
      : coupleMode === 'COUPLE_NSFW'
        ? s.realmNsfw
        : s.realmRomantic;

  return (
    <div className={`${s.worldShell} ${realmClass}`}>
      <PlayPortalOverlay open={portalOpen} onDone={() => setPortalOpen(false)} />

      <header className={s.hudBar}>
        <div className={s.hudGroup}>
          <Link
            href="/"
            className={s.exitLink}
            onClick={() => {
              playAudio.stop();
              playApi.leaveBeacon();
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Return to GenX</span>
          </Link>

          <div className={s.worldTabs} role="tablist" aria-label="Play World realms">
            <button
              type="button"
              role="tab"
              aria-selected={section === 'ONLINE'}
              className={`${s.worldTab} ${section === 'ONLINE' ? s.worldTabActive : ''}`}
              onClick={() => setSection('ONLINE')}
            >
              <Gamepad2 size={15} aria-hidden="true" />
              <span>Online Games</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'COUPLE'}
              className={`${s.worldTab} ${section === 'COUPLE' ? s.worldTabActive : ''}`}
              onClick={() => setSection('COUPLE')}
            >
              <Heart size={15} aria-hidden="true" />
              <span>Couple Games</span>
            </button>
          </div>
        </div>

        <div className={s.hudGroup}>
          <button
            type="button"
            className={s.onlineBadgeBtn}
            onClick={() => {
              setInviteRealm(section === 'ONLINE' ? 'ONLINE' : coupleMode);
              setInviteGameKey(section === 'ONLINE' ? 'NEON_RAIL_RUSH' : coupleMode === 'COUPLE_NSFW' ? 'COUPLE_AFTER_DARK' : 'COUPLE_SPARK');
              setInviteOpen(true);
            }}
          >
            <span className={s.onlineDot} aria-hidden="true" />
            <Users size={14} aria-hidden="true" />
            <span>{Math.max(1, onlinePlayers.length)} Online in Play</span>
          </button>

          <button
            type="button"
            className={s.iconPill}
            aria-label={settings.musicEnabled ? 'Mute background music' : 'Unmute background music'}
            onClick={() => updateSettings({ ...settings, musicEnabled: !settings.musicEnabled })}
          >
            {settings.musicEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className={s.iconPill}
            aria-label="Play audio and settings"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={15} />
          </button>
        </div>
      </header>

      <main className={s.content}>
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
          <div className={s.onlineLayout}>
            <div className={s.runnerCol}>
              <div className={s.runnerHeader}>
                <div>
                  <h1 className={s.worldHeading}>Online Games · Neon Rail Rush</h1>
                  <p className={s.worldSub}>
                    Sprint across 3 neon tracks, collect coins &amp; jetpacks, outrun the Track Monster, and climb the weekly ranking.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    setInviteRealm('ONLINE');
                    setInviteGameKey('NEON_RAIL_RUSH');
                    setInviteOpen(true);
                  }}
                >
                  <UserPlus size={14} aria-hidden="true" /> Invite / Match
                </Button>
              </div>

              <NeonRailRush
                onOpenLeaderboard={() => setLbRefresh((n) => n + 1)}
                onRunFinished={() => setLbRefresh((n) => n + 1)}
              />
            </div>

            <PlayLeaderboardPanel refreshKey={lbRefresh} />
          </div>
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

      <PlaySettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={updateSettings}
      />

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
