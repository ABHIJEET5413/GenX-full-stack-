'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Flame,
  Heart,
  Plus,
  Radio,
  RefreshCw,
  Settings,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { retainSharedSocket, subscribeSharedSocket } from '../../lib/dm-socket-bus';
import {
  voiceApi,
  type VoiceRoomDetailDto,
  type VoiceRoomSummaryDto,
  type VoiceSelfProfileDto,
} from '../../lib/voice-api';
import { VOICE_LOBBY_TAGS } from '../../lib/voice-catalog';
import { useLocale } from '../app-providers';
import { VoiceCreateRoomModal } from './voice-create-room-modal';
import { VoiceLobbyCard } from './voice-lobby-card';
import { VoiceMissionsModal } from './voice-missions-modal';
import { VoiceProfileEditorModal } from './voice-profile-editor-modal';
import { VoiceRankingsModal } from './voice-rankings-modal';
import s from './voice-lobby.module.css';

export function VoiceLobby({
  myUserId,
  profile,
  ambientOn,
  soundMuted,
  onToggleAmbient,
  onProfileChange,
  onEnterRoom,
  onExitRealm,
}: {
  myUserId: string;
  profile: VoiceSelfProfileDto;
  ambientOn: boolean;
  soundMuted: boolean;
  onToggleAmbient: () => void;
  onProfileChange: (p: VoiceSelfProfileDto) => void;
  onEnterRoom: (room: VoiceRoomDetailDto) => void;
  onExitRealm: () => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [tab, setTab] = useState<'POPULAR' | 'NEW' | 'CIRCLE' | 'FOLLOWING' | 'RECENT'>('POPULAR');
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
      setError((err as { serverMessage?: string })?.serverMessage || 'Could not load Voice Rooms.');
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
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not enter room.');
    }
  };

  const handleBondReply = async (bondId: string, action: 'ACCEPT' | 'DECLINE') => {
    try {
      await voiceApi.respondBond(bondId, action);
      addToast('success', action === 'ACCEPT' ? 'Bond formed! Enjoy your Partner halo & co-seat.' : 'Bond request declined.');
      const me = await voiceApi.getMe();
      if (me.profile) onProfileChange(me.profile);
    } catch (err: unknown) {
      addToast('error', (err as { serverMessage?: string })?.serverMessage || 'Could not update bond.');
    }
  };

  const incomingBonds = profile.pendingBonds.filter((b) => b.direction === 'INCOMING');

  return (
    <div className={s.realmShell} data-testid="voice-lobby">
      <div className={s.inner}>
        {offline && (
          <div className={s.emptyPanel} style={{ padding: 12, display: 'flex', justifyContent: 'center' }} role="status">
            <WifiOff size={15} /> You appear offline. Live voice rooms will reconnect automatically.
          </div>
        )}

        <header className={s.topHeader}>
          <div className={s.brandGroup}>
            <div className={s.brandOrb}><Radio size={20} /></div>
            <div>
              <h1 className={s.brandTitle}>{tr('voice.title')}</h1>
              <p className={s.brandSub}>{tr('voice.realmName')} · {profile.levelEmoji} {profile.displayName} (@{profile.voiceHandle})</p>
            </div>
          </div>

          <div className={s.headerActions}>
            <button type="button" className={s.coinPill} onClick={() => setMissionsOpen(true)} data-testid="voice-header-coins-btn">
              <Coins size={15} />
              <span data-testid="voice-coin-balance">{profile.coinBalance.toLocaleString()}</span>
              {profile.claimableMissionsCount > 0 && <span className={s.claimDot}>{profile.claimableMissionsCount}</span>}
            </button>
            <button type="button" className={s.ghostBtn} onClick={() => setRankingsOpen(true)} data-testid="voice-rankings-btn">
              <Trophy size={14} /> {tr('voice.rankings')}
            </button>
            <button type="button" className={s.ghostBtn} onClick={() => setEditorOpen(true)} data-testid="voice-edit-profile-btn">
              <Settings size={14} /> {tr('voice.myProfile')}
            </button>
            <button type="button" className={s.ghostBtn} onClick={onToggleAmbient} aria-label="Toggle ambient sound">
              {ambientOn ? <Volume2 size={14} color="#2dd4bf" /> : <VolumeX size={14} />}
            </button>
            <button type="button" className={s.createBtn} onClick={() => setCreateOpen(true)} data-testid="voice-open-create-btn">
              <Plus size={16} /> {tr('voice.createRoom')}
            </button>
            <button type="button" className={s.ghostBtn} onClick={onExitRealm} data-testid="voice-exit-realm-btn">
              <ArrowLeft size={14} /> {tr('voice.exitRealm')}
            </button>
          </div>
        </header>

        {incomingBonds.map((b) => (
          <div key={b.bondId} className={s.bondInviteBar} data-testid={`voice-bond-invite-${b.bondId}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 700 }}>
              <Heart size={16} color="#f472b6" />
              {b.partner.levelEmoji} {b.partner.displayName} invited you to become {b.bondType === 'PARTNER' ? 'Partners 💞' : 'Besties ✨'}!
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className={s.createBtn} style={{ height: 32 }} onClick={() => void handleBondReply(b.bondId, 'ACCEPT')} data-testid={`voice-bond-accept-${b.bondId}`}>
                {tr('voice.acceptBond')}
              </button>
              <button type="button" className={s.ghostBtn} style={{ height: 32 }} onClick={() => void handleBondReply(b.bondId, 'DECLINE')}>
                {tr('voice.declineBond')}
              </button>
            </div>
          </div>
        ))}

        <div className={s.controlsRow}>
          <div className={s.tabsBar} role="tablist">
            {([
              ['POPULAR', tr('voice.tabPopular'), Flame],
              ['NEW', tr('voice.tabNew'), Sparkles],
              ['CIRCLE', tr('voice.tabCircle'), Radio],
              ['FOLLOWING', tr('voice.tabFollowing'), Heart],
              ['RECENT', tr('voice.tabRecent'), RefreshCw],
            ] as const).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={`${s.tabBtn} ${tab === key ? s.tabBtnActive : ''}`}
                onClick={() => setTab(key)}
                data-testid={`voice-tab-${key}`}
              >
                <Icon size={13} /> {label}
              </button>
            ))}
          </div>

          <div className={s.filterGroup}>
            <input
              className={s.searchInput}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tr('voice.searchPlaceholder')}
              data-testid="voice-lobby-search"
            />
            <select className={s.selectInput} value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language filter">
              <option value="ALL">All languages</option>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="es">Spanish</option>
              <option value="ja">Japanese</option>
            </select>
            <button type="button" className={s.ghostBtn} onClick={() => void fetchRooms(undefined, false, false)} aria-label="Refresh">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        <div className={s.tagRow}>
          <button type="button" className={`${s.tagChip} ${tag === 'ALL' ? s.tagChipActive : ''}`} onClick={() => setTag('ALL')}>All Topics</button>
          {VOICE_LOBBY_TAGS.map((t) => (
            <button key={t} type="button" className={`${s.tagChip} ${tag === t ? s.tagChipActive : ''}`} onClick={() => setTag(t)}>
              #{t}
            </button>
          ))}
        </div>

        {error && (
          <div className={s.emptyPanel} role="alert" data-testid="voice-lobby-error">
            <strong>{error}</strong>
            <button type="button" className={s.ghostBtn} onClick={() => void fetchRooms(undefined, false, false)}><RefreshCw size={14} /> Retry</button>
          </div>
        )}

        {loading ? (
          <div className={s.roomsGrid}>
            <div className={s.skeletonCard} />
            <div className={s.skeletonCard} />
            <div className={s.skeletonCard} />
          </div>
        ) : rooms.length === 0 ? (
          <div className={s.emptyPanel} data-testid="voice-lobby-empty">
            <Radio size={28} color="#fbbf24" />
            <p style={{ margin: 0, fontWeight: 700 }}>{tr('voice.emptyLobby')}</p>
            <button type="button" className={s.createBtn} onClick={() => setCreateOpen(true)}>
              <Plus size={15} /> {tr('voice.createRoom')}
            </button>
          </div>
        ) : (
          <>
            <div className={s.roomsGrid} data-testid="voice-rooms-grid">
              {rooms.map((r) => <VoiceLobbyCard key={r.id} room={r} onEnter={(room) => void enterRoom(room)} />)}
            </div>
            {nextCursor && (
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button type="button" className={s.ghostBtn} disabled={loadingMore} onClick={() => void fetchRooms(nextCursor, true, false)}>
                  {loadingMore ? 'Loading…' : tr('voice.loadMore')}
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
          void voiceApi.joinRoom(rid).then((r) => onEnterRoom(r.room)).catch(() => addToast('error', 'Room is closed or passcode protected.'));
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
        <div className={s.modalBackdrop} onClick={() => setPasscodeRoom(null)}>
          <div className={s.modalCard} style={{ maxWidth: 380 }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ margin: 0 }}>Enter Room Passcode</h3>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(226,232,240,0.75)' }}>{passcodeRoom.title} requires a 4-digit PIN.</p>
            <input
              className={s.searchInput}
              style={{ width: '100%' }}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="4-digit PIN"
              maxLength={4}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className={s.createBtn} style={{ flex: 1, justifyContent: 'center' }} onClick={() => void enterRoom(passcodeRoom, pinInput)}>Unlock & Enter</button>
              <button type="button" className={s.ghostBtn} onClick={() => setPasscodeRoom(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
