'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Clapperboard, Plus } from 'lucide-react';
import { Button, EmptyState, Skeleton, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { CONTENT_PUBLISHED_EVENT } from '../../components/post-composer';
import { PostMenuModal } from '../../components/post-card/post-menu-modal';
import { PostViewerDialogs } from '../../components/post-modal/post-viewer-dialogs';
import { ReelCommentsSheet } from '../../components/reels/reel-comments-sheet';
import { ReelStageCard } from '../../components/reels/reel-stage-card';
import { getReelWindowState } from '../../components/reels/reel-window';
import { ShareModal } from '../../components/share-modal/share-modal';
import { formatApiError } from '../../lib/error-messages';
import { normalizeFeedAuthor } from '../../lib/feed-format';
import { emitPostSync, subscribePostSync } from '../../lib/post-sync-bus';
import { socialApi, type CollectionRecord, type ReelSummary, type SafetyReportCategory } from '../../lib/social-api';
import s from './reels.module.css';

const MUTE_STORAGE_KEY = 'genx:media-muted';
const MUTE_SYNC_EVENT = 'genx:media-mute-sync';

export default function ReelsPage() {
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const isAnonymous = !user || user.accountType === 'ANONYMOUS';

  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const [likedById, setLikedById] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [savedById, setSavedById] = useState<Record<string, boolean>>({});
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});

  const [commentsReelId, setCommentsReelId] = useState<string | null>(null);
  const [shareReelId, setShareReelId] = useState<string | null>(null);
  const [menuReel, setMenuReel] = useState<ReelSummary | null>(null);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [menuBusy, setMenuBusy] = useState(false);

  const deckRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (window.sessionStorage.getItem(MUTE_STORAGE_KEY) === 'false') setMuted(false);
    } catch { /* ignore */ }
    const onMuteSync = (ev: Event) => {
      const detail = (ev as CustomEvent<{ muted: boolean }>).detail;
      if (typeof detail?.muted === 'boolean') setMuted(detail.muted);
    };
    window.addEventListener(MUTE_SYNC_EVENT, onMuteSync);
    return () => window.removeEventListener(MUTE_SYNC_EVENT, onMuteSync);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        try { window.sessionStorage.setItem(MUTE_STORAGE_KEY, String(next)); } catch { /* ignore */ }
        window.dispatchEvent(new CustomEvent(MUTE_SYNC_EVENT, { detail: { muted: next } }));
      }
      return next;
    });
  }, []);

  const loadReels = useCallback(async (cursor?: string) => {
    if (authStatus === 'loading') return;
    if (authStatus === 'unauthenticated') { setLoading(false); return; }
    if (cursor) loadingMoreRef.current = true;
    else setLoading(true);
    setError('');
    try {
      const page = await socialApi.listReels(cursor, 10);
      setReels((prev) => {
        if (!cursor) return page.items;
        const seen = new Set(prev.map((r) => r.id));
        return [...prev, ...page.items.filter((r) => !seen.has(r.id))];
      });
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
      loadingMoreRef.current = false;
    }
  }, [authStatus]);

  useEffect(() => { void loadReels(); }, [loadReels]);

  useEffect(() => {
    if (isAnonymous) return;
    socialApi.listCollections().then((res) => setCollections(res.items)).catch(() => undefined);
  }, [isAnonymous]);

  useEffect(() => {
    const onPublished = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string; scheduled?: boolean }>).detail;
      if (detail?.kind === 'REEL' && !detail.scheduled) void loadReels();
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, [loadReels]);

  useEffect(() => {
    return subscribePostSync((ev) => {
      if (ev.type === 'like') {
        setLikedById((p) => ({ ...p, [ev.postId]: ev.liked }));
        setLikeCounts((p) => ({ ...p, [ev.postId]: ev.likeCount }));
      } else if (ev.type === 'save') {
        setSavedById((p) => ({ ...p, [ev.postId]: ev.saved }));
      } else if (ev.type === 'post-deleted') {
        setReels((prev) => prev.filter((r) => r.id !== ev.postId));
      } else if (ev.type === 'comment-added' || ev.type === 'comment-removed') {
        setCommentCounts((p) => ({ ...p, [ev.postId]: ev.commentCount }));
      }
    });
  }, []);

  useEffect(() => {
    const deck = deckRef.current;
    if (!deck || reels.length === 0 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            const idx = Number((entry.target as HTMLElement).dataset.reelIndex);
            if (!Number.isNaN(idx)) { bestIdx = idx; bestRatio = entry.intersectionRatio; }
          }
        }
        if (bestIdx >= 0 && bestRatio >= 0.55) {
          setActiveIndex(bestIdx);
          setPaused(false);
        }
      },
      { root: deck, threshold: [0.55, 0.8] },
    );
    for (const node of slotRefs.current.values()) observer.observe(node);
    return () => observer.disconnect();
  }, [reels.length]);

  useEffect(() => {
    if (nextCursor && !loadingMoreRef.current && activeIndex >= reels.length - 3) {
      void loadReels(nextCursor);
    }
  }, [activeIndex, reels.length, nextCursor, loadReels]);

  const scrollToReel = useCallback((idx: number) => {
    if (idx < 0 || idx >= reels.length) return;
    setActiveIndex(idx);
    setPaused(false);
    slotRefs.current.get(idx)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [reels.length]);

  useEffect(() => {
    const busy = Boolean(commentsReelId || shareReelId || menuReel || collectionsOpen || confirmDeleteOpen || editOpen || reportOpen || aboutOpen);
    const onKeyDown = (e: KeyboardEvent) => {
      if (busy) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
      if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); scrollToReel(activeIndex + 1); }
      else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); scrollToReel(activeIndex - 1); }
      else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); setPaused((p) => !p); }
      else if (e.key === 'm' || e.key === 'M') { e.preventDefault(); toggleMute(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, scrollToReel, toggleMute, commentsReelId, shareReelId, menuReel, collectionsOpen, confirmDeleteOpen, editOpen, reportOpen, aboutOpen]);

  const handleToggleLike = (reel: ReelSummary, onlyLike = false) => {
    if (isAnonymous) return;
    const prevLiked = likedById[reel.id] ?? Boolean(reel.isLikedByMe ?? reel.likedByMe);
    if (onlyLike && prevLiked) return;
    const prevCount = likeCounts[reel.id] ?? reel.likeCount ?? 0;
    const nextLiked = onlyLike ? true : !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));
    setLikedById((p) => ({ ...p, [reel.id]: nextLiked }));
    setLikeCounts((p) => ({ ...p, [reel.id]: nextCount }));
    emitPostSync({ type: 'like', postId: reel.id, liked: nextLiked, likeCount: nextCount });
    void (nextLiked ? socialApi.like(reel.id) : socialApi.unlike(reel.id)).catch((err) => {
      setLikedById((p) => ({ ...p, [reel.id]: prevLiked }));
      setLikeCounts((p) => ({ ...p, [reel.id]: prevCount }));
      addToast('error', formatApiError(err));
    });
  };

  const handleToggleSave = (reel: ReelSummary) => {
    if (isAnonymous) return;
    const prevSaved = savedById[reel.id] ?? Boolean(reel.isSavedByMe ?? reel.savedByMe);
    const nextSaved = !prevSaved;
    setSavedById((p) => ({ ...p, [reel.id]: nextSaved }));
    emitPostSync({ type: 'save', postId: reel.id, saved: nextSaved });
    void (nextSaved ? socialApi.savePost(reel.id) : socialApi.unsavePost(reel.id))
      .then(() => addToast('success', nextSaved ? tr('profileV2.savedToast') : tr('profileV2.unsavedToast')))
      .catch((err) => {
        setSavedById((p) => ({ ...p, [reel.id]: prevSaved }));
        addToast('error', formatApiError(err));
      });
  };

  const activeMenuOwner = Boolean(menuReel && user?.id && menuReel.authorId === user.id);

  return (
    <AppShell>
      <div className={s.pageShell}>
        <header className={s.topBar}>
          <h1 className={s.heading}>{tr('reels.title')}</h1>
          {!isAnonymous && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => window.dispatchEvent(new CustomEvent('genx:open-upload', { detail: { mode: 'REEL' } }))}
            >
              <Plus size={15} strokeWidth={2} />
              <span>{tr('reels.createReel')}</span>
            </Button>
          )}
        </header>

        {authStatus === 'unauthenticated' && !loading ? (
          <EmptyState icon={<Clapperboard size={26} strokeWidth={1.6} />} title={tr('reels.title')} description={tr('reels.signInPrompt')} secondaryAction={<Link href="/login"><Button size="sm">{tr('auth.signIn')}</Button></Link>} />
        ) : loading ? (
          <div className={s.deckWrap} aria-busy="true">
            <Skeleton width={360} height={640} radius={18} />
          </div>
        ) : error && reels.length === 0 ? (
          <EmptyState variant="error" title={tr('reels.title')} description={error} actionLabel={tr('reels.retry')} onAction={() => void loadReels()} />
        ) : reels.length === 0 ? (
          <EmptyState icon={<Clapperboard size={26} strokeWidth={1.6} />} title={tr('reels.emptyTitle')} description={tr('reels.emptyDesc')} />
        ) : (
          <div className={s.deckWrap}>
            <div ref={deckRef} className={s.snapDeck} aria-label={tr('reels.title')}>
              {reels.map((reel, idx) => (
                <ReelStageCard
                  key={reel.id}
                  reel={reel}
                  index={idx}
                  windowState={getReelWindowState(idx, activeIndex)}
                  muted={muted}
                  paused={paused}
                  isOwner={Boolean(user?.id && reel.authorId === user.id)}
                  isAnonymous={isAnonymous}
                  liked={likedById[reel.id] ?? Boolean(reel.isLikedByMe ?? reel.likedByMe)}
                  likeCount={likeCounts[reel.id] ?? reel.likeCount ?? 0}
                  saved={savedById[reel.id] ?? Boolean(reel.isSavedByMe ?? reel.savedByMe)}
                  commentCount={commentCounts[reel.id] ?? reel.commentCount ?? 0}
                  onRegisterSlot={(i, el) => { if (el) slotRefs.current.set(i, el); else slotRefs.current.delete(i); }}
                  onTogglePause={() => setPaused((p) => !p)}
                  onToggleMute={toggleMute}
                  onLike={(onlyLike) => handleToggleLike(reel, onlyLike)}
                  onToggleSave={() => handleToggleSave(reel)}
                  onOpenComments={() => setCommentsReelId(reel.id)}
                  onOpenShare={() => setShareReelId(reel.id)}
                  onOpenMore={() => setMenuReel(reel)}
                  onViewed={(id) => { if (!isAnonymous) void socialApi.viewReel(id, 3000).catch(() => undefined); }}
                />
              ))}
            </div>
            <div className={s.navControls}>
              <button type="button" className={s.navArrowBtn} aria-label={tr('reels.prevReel')} disabled={activeIndex <= 0} onClick={() => scrollToReel(activeIndex - 1)}><ChevronUp size={20} /></button>
              <button type="button" className={s.navArrowBtn} aria-label={tr('reels.nextReel')} disabled={activeIndex >= reels.length - 1} onClick={() => scrollToReel(activeIndex + 1)}><ChevronDown size={20} /></button>
            </div>
          </div>
        )}
      </div>

      <ReelCommentsSheet
        reelId={commentsReelId}
        onClose={() => setCommentsReelId(null)}
        onCommentCountChange={(id, count) => setCommentCounts((p) => ({ ...p, [id]: count }))}
      />
      <ShareModal open={Boolean(shareReelId)} postId={shareReelId ?? ''} onClose={() => setShareReelId(null)} />
      {menuReel && (
        <>
          <PostMenuModal
            menuOpen={Boolean(menuReel) && !collectionsOpen && !confirmDeleteOpen && !editOpen && !reportOpen && !aboutOpen}
            collectionsOpen={collectionsOpen}
            confirmDeleteOpen={confirmDeleteOpen}
            isOwnPost={activeMenuOwner}
            pinned={Boolean(menuReel.pinnedAt)}
            archived={menuReel.status === 'ARCHIVED'}
            profileHref={menuReel.author?.username ? `/u/${encodeURIComponent(menuReel.author.username)}` : null}
            postHref={`/p/${encodeURIComponent(menuReel.id)}`}
            hideLikeCount={Boolean(menuReel.hideLikeCount)}
            commentsDisabled={Boolean(menuReel.commentsDisabled)}
            isFollowingAuthor={menuReel.author?.followStatus === 'FOLLOWING'}
            collections={collections}
            busy={menuBusy}
            onCloseMenu={() => setMenuReel(null)}
            onCloseCollections={() => setCollectionsOpen(false)}
            onOpenCollections={() => setCollectionsOpen(true)}
            onCloseDeleteConfirm={() => setConfirmDeleteOpen(false)}
            onOpenDeleteConfirm={() => setConfirmDeleteOpen(true)}
            onTogglePin={() => {
              const target = menuReel;
              void (target.pinnedAt ? socialApi.unpin(target.id) : socialApi.pin(target.id)).then(() => addToast('success', tr('feed.pinnedBadge')));
            }}
            onToggleArchive={() => {
              const target = menuReel;
              void socialApi.archive(target.id).then(() => { setReels((p) => p.filter((r) => r.id !== target.id)); setMenuReel(null); addToast('success', tr('profileV2.archivedToast')); });
            }}
            onDeletePost={() => {
              const target = menuReel; setMenuBusy(true);
              void socialApi.deletePost(target.id).then(() => { setReels((p) => p.filter((r) => r.id !== target.id)); setConfirmDeleteOpen(false); setMenuReel(null); addToast('success', tr('profileV2.deletedToast')); }).finally(() => setMenuBusy(false));
            }}
            onCopyLink={() => {
              const url = `${window.location.origin}/p/${menuReel.id}`;
              navigator.clipboard?.writeText(url).catch(() => undefined);
              addToast('success', tr('feed.linkCopied'));
            }}
            onPickCollection={async (cid) => { await socialApi.addCollectionItem(cid, menuReel.id); addToast('success', tr('feed.savedToCollection')); setCollectionsOpen(false); }}
            onCreateCollection={async (name) => { const c = await socialApi.createCollection(name, true); setCollections((p) => [c, ...p]); return c; }}
            onEditPost={() => setEditOpen(true)}
            onHidePost={() => { setReels((p) => p.filter((r) => r.id !== menuReel.id)); setMenuReel(null); addToast('info', tr('feed.postHiddenToast')); }}
            onReportPost={() => setReportOpen(true)}
            onAboutAccount={() => setAboutOpen(true)}
          />
          <PostViewerDialogs
            editOpen={editOpen}
            reportOpen={reportOpen}
            aboutOpen={aboutOpen}
            author={normalizeFeedAuthor(menuReel.authorId, menuReel.author)}
            isPrivate={Boolean(menuReel.author?.isPrivate)}
            postCreatedAt={menuReel.createdAt}
            caption={menuReel.caption}
            location={menuReel.location}
            hideLikeCount={Boolean(menuReel.hideLikeCount)}
            commentsDisabled={Boolean(menuReel.commentsDisabled)}
            busy={menuBusy}
            onCloseEdit={() => setEditOpen(false)}
            onCloseReport={() => setReportOpen(false)}
            onCloseAbout={() => setAboutOpen(false)}
            onSubmitEdit={async (vals) => {
              setMenuBusy(true);
              try {
                await socialApi.updatePost(menuReel.id, vals);
                setReels((p) => p.map((r) => (r.id === menuReel.id ? { ...r, ...vals } : r)));
                setEditOpen(false);
                addToast('success', tr('feed.postUpdatedToast'));
              } finally { setMenuBusy(false); }
            }}
            onSubmitReport={async (category: SafetyReportCategory, details: string) => {
              setMenuBusy(true);
              try {
                await socialApi.reportContent({ targetType: 'POST', targetId: menuReel.id, category, details });
                setReportOpen(false); setMenuReel(null);
                addToast('success', tr('feed.postReportedToast'));
              } finally { setMenuBusy(false); }
            }}
          />
        </>
      )}
    </AppShell>
  );
}
