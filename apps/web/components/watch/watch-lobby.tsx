'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Plus, RefreshCw, Search, Sparkles, Users, WifiOff, X } from 'lucide-react';
import { useToast } from '@genx/ui-kit';
import { retainSharedSocket, subscribeSharedSocket } from '../../lib/dm-socket-bus';
import { formatApiError } from '../../lib/error-messages';
import {
  watchApi,
  type WatchLobbyResponseDto,
  type WatchLobbySort,
  type WatchPartyStateDto,
  type WatchPartySummaryDto,
  type WatchYouTubeSearchItemDto,
} from '../../lib/watch-api';
import { useLocale } from '../app-providers';
import { WatchCreateModal } from './watch-create-modal';
import { WatchLobbyCard } from './watch-lobby-card';
import { WatchLobbyPublicSection } from './watch-lobby-public';
import s from './watch-lobby.module.css';

export function WatchLobby({
  myUserId,
  isAnonymous,
  backendReady,
  onCreated,
  onOpenRoom,
}: {
  myUserId: string | null;
  isAnonymous: boolean;
  backendReady: boolean;
  onCreated: (party: WatchPartyStateDto) => void;
  onOpenRoom: (partyId: string, inviteId?: string) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [lobby, setLobby] = useState<WatchLobbyResponseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [offline, setOffline] = useState(false);

  const [publicItems, setPublicItems] = useState<WatchPartySummaryDto[]>([]);
  const [publicCursor, setPublicCursor] = useState<string | undefined>(undefined);
  const [loadingMore, setLoadingMore] = useState(false);
  const [tagFilter, setTagFilter] = useState('ALL');
  const [langFilter, setLangFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<WatchLobbySort>('ACTIVE');
  const [publicSearch, setPublicSearch] = useState('');

  const [ytQuery, setYtQuery] = useState('');
  const [ytResults, setYtResults] = useState<WatchYouTubeSearchItemDto[]>([]);
  const [ytSearching, setYtSearching] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [pickedVideo, setPickedVideo] = useState<WatchYouTubeSearchItemDto | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const lastEventAtRef = useRef<number>(0);

  const hasCustomPublicFilters = tagFilter !== 'ALL' || langFilter !== 'ALL' || sortBy !== 'ACTIVE' || publicSearch.trim().length > 0;

  const fetchLobby = useCallback(async (silent = false) => {
    if (!backendReady || !myUserId) return;
    if (!silent) setLoading(true);
    setLoadError('');
    try {
      const data = await watchApi.getLobby();
      setLobby(data);
      if (!hasCustomPublicFilters) {
        setPublicItems(data.publicRooms);
        setPublicCursor(data.publicNextCursor);
      }
      if (lastEventAtRef.current > 0) {
        document.documentElement.dataset.watchLobbyLatencyMs = String(Date.now() - lastEventAtRef.current);
        lastEventAtRef.current = 0;
      }
    } catch (err: unknown) {
      setLoadError(formatApiError(err) || 'Could not load Watch Together lobby.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [backendReady, myUserId, hasCustomPublicFilters]);

  const fetchFilteredPublic = useCallback(async (cursor?: string, append = false) => {
    if (!backendReady || !myUserId) return;
    if (append) setLoadingMore(true);
    try {
      const page = await watchApi.listPublic({
        ...(cursor ? { cursor } : {}),
        limit: 18,
        sort: sortBy,
        tag: tagFilter,
        language: langFilter,
        q: publicSearch.trim(),
      });
      setPublicItems((prev) => (append ? [...prev, ...page.items] : page.items));
      setPublicCursor(page.nextCursor);
    } catch { /* keep previous */ }
    finally { if (append) setLoadingMore(false); }
  }, [backendReady, myUserId, sortBy, tagFilter, langFilter, publicSearch]);

  useEffect(() => {
    const syncOnline = () => setOffline(typeof navigator !== 'undefined' && !navigator.onLine);
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    return () => { window.removeEventListener('online', syncOnline); window.removeEventListener('offline', syncOnline); };
  }, []);

  useEffect(() => { void fetchLobby(false); }, [fetchLobby]);

  useEffect(() => {
    if (!hasCustomPublicFilters) return;
    const t = window.setTimeout(() => void fetchFilteredPublic(undefined, false), 180);
    return () => window.clearTimeout(t);
  }, [hasCustomPublicFilters, fetchFilteredPublic]);

  useEffect(() => {
    if (!myUserId || !backendReady) return;
    const release = retainSharedSocket(myUserId);
    const unsub = subscribeSharedSocket((sock) => {
      if (!sock) return;
      const subscribe = () => sock.emit('watch:lobby-subscribe');
      if (sock.connected) subscribe();
      let timer: number | null = null;
      const scheduleRefresh = (ev?: { atMs?: number }) => {
        if (ev?.atMs) lastEventAtRef.current = ev.atMs;
        if (timer) window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          void fetchLobby(true);
          if (hasCustomPublicFilters) void fetchFilteredPublic(undefined, false);
        }, 120);
      };
      sock.on('connect', subscribe);
      sock.on('watch:lobby-event', scheduleRefresh);
      sock.on('watch:invite-updated', scheduleRefresh);
      return () => {
        if (timer) window.clearTimeout(timer);
        sock.emit('watch:lobby-unsubscribe');
        sock.off('connect', subscribe);
        sock.off('watch:lobby-event', scheduleRefresh);
        sock.off('watch:invite-updated', scheduleRefresh);
      };
    });
    return () => { unsub(); release(); };
  }, [myUserId, backendReady, fetchLobby, fetchFilteredPublic, hasCustomPublicFilters]);

  useEffect(() => {
    const q = ytQuery.trim();
    if (!q || isAnonymous) { setYtResults([]); return; }
    let cancelled = false;
    setYtSearching(true);
    const timer = window.setTimeout(() => {
      void watchApi.searchYouTube(q, 6)
        .then((res) => { if (!cancelled) setYtResults(res.items ?? []); })
        .catch(() => { if (!cancelled) setYtResults([]); })
        .finally(() => { if (!cancelled) setYtSearching(false); });
    }, 220);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [ytQuery, isAnonymous]);

  const handleIgnoreInvite = async (inviteId: string) => {
    setBusyId(inviteId);
    try {
      await watchApi.respondInvite(inviteId, 'IGNORE');
      addToast('info', 'Invite ignored.');
      void fetchLobby(true);
    } catch (err: unknown) {
      addToast('error', formatApiError(err) || 'Could not ignore invite.');
    } finally { setBusyId(null); }
  };

  const handleEndMyRoom = async (partyId: string) => {
    setBusyId(partyId);
    try {
      await watchApi.leaveParty(partyId, true);
      addToast('info', 'Room ended.');
      void fetchLobby(true);
    } catch { /* ignore */ }
    finally { setBusyId(null); }
  };

  const invited = lobby?.invited ?? [];
  const myRooms = lobby?.myRooms ?? [];
  const friendsWatching = lobby?.friendsWatching ?? [];
  const livePublicCount = lobby?.livePublicCount ?? publicItems.length;

  return (
    <div className={s.shell} data-testid="watch-lobby">
      {offline && (
        <div role="status" className={s.emptyPanel} style={{ padding: 14, flexDirection: 'row', display: 'flex', justifyContent: 'center' }}>
          <WifiOff size={16} /> <span>You appear to be offline. Live rooms will resume when your connection returns.</span>
        </div>
      )}

      <section className={s.hero}>
        <div className={s.heroTop}>
          <div className={s.heroTitleWrap}>
            <div className={s.liveRow}>
              <span className={s.livePill}><span className={s.liveDot} />{livePublicCount} {tr('watch.liveNowCount')}</span>
              {isAnonymous && <span className={s.pillDark}>{tr('watch.guestViewOnlyBadge')}</span>}
            </div>
            <h1 className={s.heroTitle}>{tr('watch.title')}</h1>
            <p className={s.heroSub}>{tr('watch.lobbySubtitle')}</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className={s.ghostBtn} onClick={() => void fetchLobby(false)} aria-label="Refresh lobby" data-testid="watch-lobby-refresh">
              <RefreshCw size={15} />
            </button>
            <button type="button" className={s.startBtn} disabled={isAnonymous} onClick={() => { setPickedVideo(null); setCreateOpen(true); }} data-testid="watch-open-create-btn">
              <Plus size={18} aria-hidden="true" /> {tr('watch.startRoom')}
            </button>
          </div>
        </div>

        {!isAnonymous && (
          <div>
            <div className={s.searchBarWrap}>
              <Search size={17} style={{ opacity: 0.6 }} aria-hidden="true" />
              <input className={s.searchInput} value={ytQuery} onChange={(e) => setYtQuery(e.target.value)} placeholder={tr('watch.lobbySearchYtPlaceholder')} aria-label={tr('watch.lobbySearchYtPlaceholder')} data-testid="watch-lobby-yt-search" />
              {ytQuery && (
                <button type="button" className={s.ghostBtn} style={{ height: 30, padding: '0 9px' }} onClick={() => setYtQuery('')} aria-label="Clear search"><X size={13} /></button>
              )}
            </div>
            {ytQuery.trim().length > 0 && (
              <div className={s.ytResultsTray} data-testid="watch-lobby-yt-results">
                {ytSearching && ytResults.length === 0 ? (
                  <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.65)', padding: 8 }}>Searching YouTube…</span>
                ) : (
                  ytResults.map((vid) => (
                    <button key={vid.videoId} type="button" className={s.ytPickCard} onClick={() => { setPickedVideo(vid); setCreateOpen(true); }} data-testid={`watch-lobby-yt-item-${vid.videoId}`}>
                      <img src={vid.thumbnailUrl} alt={vid.title} className={s.ytPickThumb} />
                      <div className={s.ytPickMeta}>
                        <span className={s.ytPickTitle}>{vid.title}</span>
                        <span className={s.ytPickChan}>{vid.channelTitle} · {tr('watch.startWithVideo')}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {loadError && (
        <div role="alert" className={s.emptyPanel} data-testid="watch-lobby-error">
          <strong>{loadError}</strong>
          <button type="button" className={s.ghostBtn} onClick={() => void fetchLobby(false)}><RefreshCw size={14} /> {tr('explore.retry')}</button>
        </div>
      )}

      {!isAnonymous && invited.length > 0 && (
        <section className={s.section} aria-label={tr('watch.invitedSection')} data-testid="watch-section-invited">
          <div className={s.sectionHead}>
            <h2 className={s.sectionTitle}><Bell size={18} color="#ff2e93" aria-hidden="true" /> {tr('watch.invitedSection')} <span className={s.countChip}>{invited.length}</span></h2>
          </div>
          <div className={s.cardsGrid}>
            {invited.map((room) => (
              <WatchLobbyCard key={room.id} room={room} variant="invited" busy={busyId === room.myInviteId} onJoin={(r) => onOpenRoom(r.id, r.myInviteId ?? undefined)} onIgnore={(invId) => void handleIgnoreInvite(invId)} />
            ))}
          </div>
        </section>
      )}

      {!isAnonymous && myRooms.length > 0 && (
        <section className={s.section} aria-label={tr('watch.myRoomsSection')} data-testid="watch-section-mine">
          <div className={s.sectionHead}>
            <h2 className={s.sectionTitle}><Sparkles size={18} color="#a78bfa" aria-hidden="true" /> {tr('watch.myRoomsSection')} <span className={s.countChip}>{myRooms.length}</span></h2>
          </div>
          <div className={s.cardsGrid}>
            {myRooms.map((room) => (
              <WatchLobbyCard key={room.id} room={room} variant="mine" busy={busyId === room.id} onJoin={(r) => onOpenRoom(r.id)} onEndMine={(id) => void handleEndMyRoom(id)} />
            ))}
          </div>
        </section>
      )}

      {!isAnonymous && (
        <section className={s.section} aria-label={tr('watch.friendsSection')} data-testid="watch-section-friends">
          <div className={s.sectionHead}>
            <h2 className={s.sectionTitle}><Users size={18} color="#38bdf8" aria-hidden="true" /> {tr('watch.friendsSection')} <span className={s.countChip}>{friendsWatching.length}</span></h2>
          </div>
          {loading && !lobby ? (
            <div className={s.cardsGrid}><div className={s.skeletonCard} /><div className={s.skeletonCard} /></div>
          ) : friendsWatching.length === 0 ? (
            <div className={s.emptyPanel} style={{ padding: '22px 18px' }} data-testid="watch-friends-empty">
              <span style={{ fontSize: '0.86rem', color: 'rgba(226,232,240,0.74)' }}>{tr('watch.friendsEmpty')}</span>
            </div>
          ) : (
            <div className={s.cardsGrid}>
              {friendsWatching.map((room) => (
                <WatchLobbyCard key={room.id} room={room} variant="friends" onJoin={(r) => onOpenRoom(r.id)} />
              ))}
            </div>
          )}
        </section>
      )}

      <WatchLobbyPublicSection
        publicItems={publicItems}
        publicCursor={publicCursor}
        loading={loading}
        hasLoadedOnce={Boolean(lobby)}
        loadingMore={loadingMore}
        isAnonymous={isAnonymous}
        tagFilter={tagFilter}
        langFilter={langFilter}
        sortBy={sortBy}
        publicSearch={publicSearch}
        onTagChange={setTagFilter}
        onLangChange={setLangFilter}
        onSortChange={setSortBy}
        onSearchChange={setPublicSearch}
        onLoadMore={() => void fetchFilteredPublic(publicCursor, true)}
        onOpenCreate={() => { setPickedVideo(null); setCreateOpen(true); }}
        onOpenRoom={(id) => onOpenRoom(id)}
      />

      <WatchCreateModal open={createOpen} initialVideo={pickedVideo} onClose={() => setCreateOpen(false)} onCreated={onCreated} />
    </div>
  );
}
