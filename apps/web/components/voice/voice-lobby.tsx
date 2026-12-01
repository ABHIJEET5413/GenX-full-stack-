'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Flame, Heart, Plus, RefreshCw, Sparkles, WifiOff } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { retainSharedSocket, subscribeSharedSocket } from '../../lib/dm-socket-bus';
import {
  voiceApi,
  type VoiceRoomDetailDto,
  type VoiceRoomSummaryDto,
  type VoiceSelfProfileDto,
} from '../../lib/voice-api';
import { VOICE_LOBBY_TAGS } from '../../lib/voice-catalog';
import type { GraphicsQuality } from './engine/voice-3d-types';
import { VoiceLobbyBackdrop3D } from './engine/voice-lobby-backdrop-3d';
import { VoiceCreateRoomModal } from './voice-create-room-modal';
import { VoiceLobbyCard } from './voice-lobby-card';
import { VoiceLobbyHeader } from './voice-lobby-header';
import { VoiceMissionsModal } from './voice-missions-modal';
import { VoiceProfileEditorModal } from './voice-profile-editor-modal';
import { VoiceRankingsModal } from './voice-rankings-modal';
import sol from './voice-solaris.module.css';

export function VoiceLobby({
  myUserId,
  profile,
  graphicsQuality,
  onGraphicsQualityChange,
  ambientOn,
  soundMuted,
  onToggleAmbient,
  onProfileChange,
  onEnterRoom,
  onExitRealm,
}: {
  myUserId: string;
  profile: VoiceSelfProfileDto;
  graphicsQuality: GraphicsQuality;
  onGraphicsQualityChange: (q: GraphicsQuality) => void;
  ambientOn: boolean;
  soundMuted: boolean;
  onToggleAmbient: () => void;
  onProfileChange: (p: VoiceSelfProfileDto) => void;
  onEnterRoom: (room: VoiceRoomDetailDto) => void;
  onExitRealm: () => void;
}) {
  const { addToast } = useToast();
  const [tab, setTab] = useState<'POPULAR' | 'NEW' | 'FOLLOWING' | 'RECENT'>('POPULAR');
  const [q, setQ] = useState('');
  const [language, setLanguage] = useState('ALL');
  const [tag, setTag] = useState('ALL');
  const [rooms, setRooms] = useState<VoiceRoomSummaryDto[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [rankingsOpen, setRankingsOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [passcodeRoom, setPasscodeRoom] = useState<VoiceRoomSummaryDto | null>(null);
  const [pinInput, setPinInput] = useState('');
  const lastEventAtRef = useRef(0);

  const fetchRooms = useCallback(async (cursor?: string, append = false, silent = false) => {
    if (!silent && !append) setLoading(true);
    if (append) setLoadingMore(true);
    setError('');
    try {
      const res = await voiceApi.listRooms({ tab, q: q.trim(), language, tag, ...(cursor ? { cursor } : {}), limit: 18 });
      setRooms((prev) => (append ? [...prev, ...res.items] : res.items));
      setNextCursor(res.nextCursor);
      if (lastEventAtRef.current > 0) {
        document.documentElement.dataset.voiceLobbyLatencyMs = String(Date.now() - lastEventAtRef.current);
        lastEventAtRef.current = 0;
      }
    } catch (err: unknown) {
      setError((err as { serverMessage?: string })?.serverMessage || 'Could not load public 3D halls.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [tab, q, language, tag]);

  useEffect(() => {
    const syncNet = () => setOffline(typeof navigator !== 'undefined' && !navigator.onLine);
    syncNet();
    window.addEventListener('online', syncNet);
    window.addEventListener('offline', syncNet);
    return () => { window.removeEventListener('online', syncNet); window.removeEventListener('offline', syncNet); };
  }, []);

  useEffect(() => {
    const t = window.setTimeout(() => void fetchRooms(undefined, false, false), 140);
    return () => window.clearTimeout(t);
  }, [fetchRooms]);

  useEffect(() => {
    const release = retainSharedSocket(myUserId);
    const unsub = subscribeSharedSocket((sock) => {
      if (!sock) return;
      const sub = () => sock.emit('voice:lobby-subscribe');
      if (sock.connected) sub();
      let timer: number | null = null;
      const onLobby = (ev?: { atMs?: number }) => {
        if (ev?.atMs) lastEventAtRef.current = ev.atMs;
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => void fetchRooms(undefined, false, true), 150);
      };
      const onBond = () => {
        void voiceApi.getMe().then((r) => { if (r.profile) onProfileChange(r.profile); }).catch(() => undefined);
      };
      sock.on('connect', sub);
      sock.on('voice:lobby-event', onLobby);
      sock.on('voice:bond-event', onBond);
      return () => {
        if (timer) window.clearTimeout(timer);
        sock.emit('voice:lobby-unsubscribe');
        sock.off('connect', sub);
        sock.off('voice:lobby-event', onLobby);
        sock.off('voice:bond-event', onBond);
      };
    });
    return () => { unsub(); release(); };
  }, [myUserId, fetchRooms, onProfileChange]);

  const enterRoom = async (room: VoiceRoomSummaryDto, pin?: string) => {
    if (room.requiresPasscode && !pin) {
      setPasscodeRoom(room);
      setPinInput('');
      return;
    }
    try {
      const joined = await voiceApi.joinRoom(room.id, pin);
      setPasscodeRoom(null);
      onEnterRoom(joined.room);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not enter hall.');
    }
  };

  const handleBondReply = async (bondId: string, action: 'ACCEPT' | 'DECLINE') => {
    try {
      await voiceApi.respondBond(bondId, action);
      addToast('success', action === 'ACCEPT' ? 'Bond formed! Your halo now shines inside the 3D hall.' : 'Bond declined.');
      const me = await voiceApi.getMe();
      if (me.profile) onProfileChange(me.profile);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not update bond.');
    }
  };

  const incomingBonds = profile.pendingBonds.filter((b) => b.direction === 'INCOMING');

  return (
    <div className={sol.shell} data-testid="voice-lobby">
      <VoiceLobbyBackdrop3D />
      <div className={sol.backdropVignette} />

      <div className={sol.lobbyContainer}>
        {offline && (
          <div className={sol.emptyCard} style={{ padding: 14, display: 'flex', justifyContent: 'center' }} role="status">
            <WifiOff size={15} /> Offline — public halls will reconnect automatically.
          </div>
        )}

        <VoiceLobbyHeader
          profile={profile}
          graphicsQuality={graphicsQuality}
          onGraphicsQualityChange={onGraphicsQualityChange}
          ambientOn={ambientOn}
          soundMuted={soundMuted}
          onToggleAmbient={onToggleAmbient}
          onOpenMissions={() => setMissionsOpen(true)}
          onOpenRankings={() => setRankingsOpen(true)}
          onOpenEditor={() => setEditorOpen(true)}
          onOpenCreate={() => setCreateOpen(true)}
          onExitRealm={onExitRealm}
        />

        {incomingBonds.map((b) => (
          <div
            key={b.bondId}
            data-testid={`voice-bond-invite-${b.bondId}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '12px 18px',
              borderRadius: 16,
              border: '1px solid rgba(244,114,182,0.4)',
              background: 'rgba(24,14,26,0.82)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 700 }}>
              <Heart size={15} color="#f472b6" />
              {b.partner.displayName} invited you to become {b.bondType === 'PARTNER' ? 'Bonded Partners' : 'Besties'}!
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className={sol.goldBtn} style={{ height: 32 }} onClick={() => void handleBondReply(b.bondId, 'ACCEPT')} data-testid={`voice-bond-accept-${b.bondId}`}>
                Accept
              </button>
              <button type="button" className={sol.ghostBtn} style={{ height: 32 }} onClick={() => void handleBondReply(b.bondId, 'DECLINE')}>
                Decline
              </button>
            </div>
          </div>
        ))}

        <div className={sol.controlStrip}>
          <div className={sol.tabRail} role="tablist">
            {([
              ['POPULAR', 'Popular Halls', Flame],
              ['NEW', 'Newly Opened', Sparkles],
              ['FOLLOWING', 'Following', Heart],
              ['RECENT', 'Recent', RefreshCw],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`${sol.tabPill} ${tab === key ? sol.tabPillActive : ''}`}
                onClick={() => setTab(key)}
                data-testid={`voice-tab-${key}`}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              className={sol.searchInput}
              style={{ width: 240 }}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search halls, topics, or leaders…"
              data-testid="voice-lobby-search"
            />
            <select className={sol.selectInput} value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language filter">
              <option value="ALL">All languages</option>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="es">Spanish</option>
              <option value="ja">Japanese</option>
            </select>
            <button type="button" className={sol.ghostBtn} onClick={() => void fetchRooms(undefined, false, false)} aria-label="Refresh halls">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        <div className={sol.tagStrip}>
          <button type="button" className={`${sol.tagChip} ${tag === 'ALL' ? sol.tagChipActive : ''}`} onClick={() => setTag('ALL')}>
            All Topics
          </button>
          {VOICE_LOBBY_TAGS.map((t) => (
            <button key={t} type="button" className={`${sol.tagChip} ${tag === t ? sol.tagChipActive : ''}`} onClick={() => setTag(t)}>
              #{t}
            </button>
          ))}
        </div>

        {error && (
          <div className={sol.emptyCard} role="alert" data-testid="voice-lobby-error">
            <strong>{error}</strong>
            <button type="button" className={sol.ghostBtn} onClick={() => void fetchRooms(undefined, false, false)}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className={sol.hallGrid}>
            {[0, 1, 2].map((idx) => (
              <div key={idx} className={sol.hallCard} style={{ height: 240, opacity: 0.45 }} />
            ))}
          </div>
        ) : rooms.length === 0 ? (
          <div className={sol.emptyCard} data-testid="voice-lobby-empty">
            <Sparkles size={30} color="#e5b869" />
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>No Live 3D Halls Right Now</h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'rgba(245,239,230,0.68)', maxWidth: 440 }}>
              Be the first to open a Solaris Penthouse hall. Up to 8 players can walk in, mingle, sit on lounge sofas, speak live, and exchange 3D gifts. Halls close automatically when empty.
            </p>
            <button type="button" className={sol.goldBtn} onClick={() => setCreateOpen(true)}>
              <Plus size={15} /> Open New Hall
            </button>
          </div>
        ) : (
          <>
            <div className={sol.hallGrid} data-testid="voice-rooms-grid">
              {rooms.map((r) => <VoiceLobbyCard key={r.id} room={r} onEnter={(room) => void enterRoom(room)} />)}
            </div>
            {nextCursor && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button type="button" className={sol.ghostBtn} disabled={loadingMore} onClick={() => void fetchRooms(nextCursor, true, false)}>
                  {loadingMore ? 'Loading…' : 'Load More Halls'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <VoiceCreateRoomModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={onEnterRoom} />
      <VoiceRankingsModal
        open={rankingsOpen}
        onClose={() => setRankingsOpen(false)}
        onSelectRoom={(rid) => {
          void voiceApi.joinRoom(rid).then((r) => onEnterRoom(r.room)).catch(() => addToast('error', 'Hall is closed, full, or passcode protected.'));
        }}
      />
      <VoiceMissionsModal
        open={missionsOpen}
        soundMuted={soundMuted}
        onBalanceChange={(bal) => onProfileChange({ ...profile, coinBalance: bal })}
        onClose={() => setMissionsOpen(false)}
      />
      {editorOpen && (
        <VoiceProfileEditorModal profile={profile} onUpdated={onProfileChange} onClose={() => setEditorOpen(false)} />
      )}
      {passcodeRoom && (
        <div className={sol.modalOverlay} onClick={() => setPasscodeRoom(null)}>
          <div className={sol.modalSheet} style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0 }}>Enter Hall Passcode</h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(245,239,230,0.72)' }}>{passcodeRoom.title} requires a 4-digit PIN.</p>
            <input
              className={sol.searchInput}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4-digit PIN"
              maxLength={4}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className={sol.goldBtn} style={{ flex: 1, justifyContent: 'center' }} onClick={() => void enterRoom(passcodeRoom, pinInput)}>
                Unlock & Enter
              </button>
              <button type="button" className={sol.ghostBtn} onClick={() => setPasscodeRoom(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
