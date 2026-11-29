'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
import { Button, Modal } from '@genx/ui-kit';
import { subscribeSharedSocket } from '../lib/dm-socket-bus';
import { formatApiError } from '../lib/error-messages';
import { subscribePostSync } from '../lib/post-sync-bus';
import { socialApi, type ProfileGridPostItem, type ProfileV2View } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { AvatarPhotoSheet, ProfileAvatarCircle } from './avatar-photo-sheet';
import { FollowListModal } from './follow-list-modal';
import { PostModalView } from './post-modal/post-modal-view';
import { ProfileBioBlock } from './profile-bio';
import { ProfileGridSection, type ProfileTabKind } from './profile-grid';
import { ProfileHeaderActions } from './profile-header-actions';
import { ProfileHighlightsRow } from './profile/profile-highlights-row';
import { ProfileMutualsLine } from './profile/profile-mutuals-line';
import { ProfileSavedCollections } from './profile/profile-saved-collections';
import { UploadModal } from './upload-modal';
import styles from './profile-view.module.css';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ProfileView({ identifier, tab }: { identifier: string; tab: ProfileTabKind }) {
  const router = useRouter();
  const { authStatus, user } = useAuth();
  const { tr } = useLocale();

  const [profile, setProfile] = useState<ProfileV2View | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState('');

  const [items, setItems] = useState<ProfileGridPostItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loadingGrid, setLoadingGrid] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [gridError, setGridError] = useState('');
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);

  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [followModal, setFollowModal] = useState<'followers' | 'following' | null>(null);
  const [activePost, setActivePost] = useState<ProfileGridPostItem | null>(null);
  const [uploadMode, setUploadMode] = useState<'POST' | 'REEL' | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadProfile = useCallback(async () => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL' || !identifier) return;
    setLoadingProfile(true);
    setUnavailable(false);
    setProfileError('');
    try {
      const data = await socialApi.profileByUsername(identifier);
      if (UUID_RE.test(identifier) && data.username) {
        const suffix = tab === 'posts' ? '' : `/${tab}`;
        router.replace(`/u/${data.username}${suffix}`);
      } else if (tab === 'saved' && !data.isOwnProfile) {
        router.replace(`/u/${data.username}`);
        return;
      }
      setProfile(data);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'PROFILE_UNAVAILABLE' || code === 'PROFILE_NOT_FOUND') setUnavailable(true);
      else setProfileError(formatApiError(err));
      setProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  }, [authStatus, user?.accountType, identifier, tab, router]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    return subscribePostSync((ev) => {
      if (ev.type === 'post-deleted') {
        setItems((prev) => prev.filter((it) => it.id !== ev.postId));
        setActivePost((curr) => (curr?.id === ev.postId ? null : curr));
        setProfile((prev) => (prev ? { ...prev, postsCount: Math.max(0, prev.postsCount - 1) } : prev));
      } else if (ev.type === 'save') {
        setItems((prev) =>
          tab === 'saved' && !ev.saved
            ? prev.filter((it) => it.id !== ev.postId)
            : prev.map((it) => (it.id === ev.postId ? { ...it, isSavedByMe: ev.saved } : it)),
        );
      } else if (ev.type === 'like') {
        setItems((prev) =>
          prev.map((it) => (it.id === ev.postId ? { ...it, isLikedByMe: ev.liked, likeCount: ev.likeCount } : it)),
        );
      }
    });
  }, [tab]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL' || !profile?.userId) return;
    const targetId = profile.userId;
    return subscribeSharedSocket((sock) => {
      if (!sock) return;
      const onFollowAccepted = (p?: { targetUserId?: string }) => { if (p?.targetUserId === targetId) void loadProfile(); };
      const onNotifNew = (p?: { notification?: { type?: string; actor?: { id?: string } } }) => {
        if (p?.notification?.type === 'FOLLOW_REQUEST_ACCEPTED' && p.notification.actor?.id === targetId) void loadProfile();
      };
      sock.on('follow:accepted', onFollowAccepted);
      sock.on('notification:new', onNotifNew);
      return () => {
        sock.off('follow:accepted', onFollowAccepted);
        sock.off('notification:new', onNotifNew);
      };
    });
  }, [authStatus, user?.accountType, profile?.userId, loadProfile]);

  const loadGrid = useCallback(
    async (cursor?: string) => {
      if (!profile || !profile.canViewPosts) return;
      if (tab === 'saved' && !profile.isOwnProfile) return;
      if (cursor) setLoadingMore(true);
      else setLoadingGrid(true);
      setGridError('');
      try {
        if (tab === 'saved' && activeCollectionId) {
          const colRes = await socialApi.listCollectionItems(activeCollectionId, cursor, 18);
          const mapped: ProfileGridPostItem[] = colRes.items.map((p) => ({
            id: p.id,
            authorId: p.authorId ?? profile.userId,
            kind: p.kind === 'REEL' ? 'REEL' : 'POST',
            caption: p.caption,
            location: p.location,
            mediaCount: p.media.length,
            isCarousel: p.media.length > 1,
            likeCount: p.likeCount ?? 0,
            commentCount: p.commentCount ?? 0,
            isLikedByMe: Boolean(p.isLikedByMe),
            isSavedByMe: true,
            status: p.status ?? 'PUBLISHED',
            pinnedAt: p.pinnedAt ?? null,
            archivedAt: null,
            createdAt: p.createdAt,
            media: p.media.map((m) => ({ contentType: m.contentType, altText: m.altText, ...(m.url ? { url: m.url } : {}) })),
          }));
          setItems((prev) => (cursor ? [...prev, ...mapped] : mapped));
          setNextCursor(colRes.nextCursor);
        } else if (tab === 'tagged') {
          const searchRes = await socialApi.search(`@${profile.username}`, 'POSTS', cursor, 18);
          const mapped: ProfileGridPostItem[] = searchRes.posts.map((p) => ({
            id: p.id,
            authorId: p.author?.id ?? profile.userId,
            kind: p.kind,
            caption: p.caption,
            location: null,
            mediaCount: 1,
            isCarousel: false,
            likeCount: 0,
            commentCount: 0,
            isLikedByMe: false,
            isSavedByMe: false,
            status: 'PUBLISHED',
            pinnedAt: null,
            archivedAt: null,
            createdAt: p.createdAt,
            media: p.thumbnailUrl ? [{ url: p.thumbnailUrl, contentType: p.thumbnailType ?? 'image/jpeg', altText: p.caption }] : [],
          }));
          setItems((prev) => (cursor ? [...prev, ...mapped] : mapped));
          setNextCursor(searchRes.nextCursor ?? undefined);
        } else {
          const res =
            tab === 'saved'
              ? await socialApi.savedPosts(cursor, 18)
              : tab === 'reels'
                ? await socialApi.userReels(profile.username, cursor, 18)
                : await socialApi.userPosts(profile.username, cursor, 18);
          setItems((prev) => (cursor ? [...prev, ...res.items] : res.items));
          setNextCursor(res.nextCursor);
        }
      } catch (err) {
        setGridError(formatApiError(err));
      } finally {
        setLoadingGrid(false);
        setLoadingMore(false);
      }
    },
    [profile, tab, activeCollectionId],
  );

  useEffect(() => {
    setItems([]);
    setNextCursor(undefined);
    if (profile?.canViewPosts) void loadGrid();
  }, [profile?.username, profile?.canViewPosts, tab, activeCollectionId, loadGrid]);

  useEffect(() => {
    if (!nextCursor || loadingGrid || loadingMore || !sentinelRef.current) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void loadGrid(nextCursor);
    });
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [nextCursor, loadingGrid, loadingMore, loadGrid]);

  if (authStatus === 'authenticated' && user?.accountType === 'ANONYMOUS') {
    return (
      <AppShell>
        <div className={styles.stateCard}>
          <h2>{tr('profileV2.guestLocked')}</h2>
          <Link href="/complete-account">
            <Button type="button">{tr('guest.completeButton')}</Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const handleAvatarClick = () => {
    if (!profile) return;
    if (profile.isOwnProfile) return setPhotoSheetOpen(true);
    if (profile.activeStoryId) return router.push(`/stories/${profile.activeStoryId}`);
    if (profile.avatarUrl) setLightboxOpen(true);
  };

  const activeIdx = activePost ? items.findIndex((it) => it.id === activePost.id) : -1;

  return (
    <AppShell>
      <div className={styles.page}>
        {loadingProfile && (
          <div className={styles.grid} style={{ marginTop: 18 }}>
            {Array.from({ length: 6 }).map((_, idx) => <div key={idx} className={styles.skeletonTile} />)}
          </div>
        )}

        {!loadingProfile && unavailable && (
          <div className={styles.stateCard}>
            <h2>{tr('profileV2.unavailableTitle')}</h2>
            <p className={styles.countItem} style={{ color: 'var(--muted)' }}>{tr('profileV2.unavailableDesc')}</p>
            <Link href="/"><Button type="button">{tr('profileV2.goHome')}</Button></Link>
          </div>
        )}

        {!loadingProfile && !unavailable && profileError && (
          <div className={styles.stateCard}>
            <p>{profileError}</p>
            <Button type="button" onClick={() => void loadProfile()}>Retry</Button>
          </div>
        )}

        {!loadingProfile && profile && (
          <>
            <header className={styles.header}>
              <div className={styles.avatarCol}>
                <div className={styles.avatarDesktop}>
                  <ProfileAvatarCircle
                    avatarUrl={profile.avatarUrl} name={profile.name} username={profile.username} size={150}
                    storyRing={Boolean(profile.activeStoryId)}
                    onClick={profile.isOwnProfile || profile.activeStoryId || profile.avatarUrl ? handleAvatarClick : undefined}
                  />
                </div>
                <div className={styles.avatarMobile}>
                  <ProfileAvatarCircle
                    avatarUrl={profile.avatarSmallUrl ?? profile.avatarUrl} name={profile.name} username={profile.username} size={77}
                    storyRing={Boolean(profile.activeStoryId)}
                    onClick={profile.isOwnProfile || profile.activeStoryId || profile.avatarUrl ? handleAvatarClick : undefined}
                  />
                </div>
              </div>

              <div className={styles.infoCol}>
                <div className={styles.topLine}>
                  <h1 className={styles.usernameHeading}>{profile.username}</h1>
                  {profile.isOwnProfile && (
                    <Link href="/settings" className={styles.iconBtn} aria-label={tr('profileV2.settingsTitle')} title={tr('profileV2.settingsTitle')}>
                      <Settings size={18} strokeWidth={2} aria-hidden="true" />
                    </Link>
                  )}
                </div>

                <div className={styles.countsRow}>
                  <span className={styles.countItem}><strong>{profile.postsCount}</strong> {tr('profileV2.postsCountLabel')}</span>
                  {profile.canViewPosts ? (
                    <button type="button" className={`${styles.countItem} ${styles.countBtn}`} onClick={() => setFollowModal('followers')}>
                      <strong>{profile.followersCount}</strong> {tr('profileV2.followersCountLabel')}
                    </button>
                  ) : (
                    <span className={styles.countItem}><strong>{profile.followersCount}</strong> {tr('profileV2.followersCountLabel')}</span>
                  )}
                  {profile.canViewPosts ? (
                    <button type="button" className={`${styles.countItem} ${styles.countBtn}`} onClick={() => setFollowModal('following')}>
                      <strong>{profile.followingCount}</strong> {tr('profileV2.followingCountLabel')}
                    </button>
                  ) : (
                    <span className={styles.countItem}><strong>{profile.followingCount}</strong> {tr('profileV2.followingCountLabel')}</span>
                  )}
                </div>

                <ProfileBioBlock name={profile.name} bio={profile.bio} website={profile.website} />
                <ProfileMutualsLine username={profile.username} isOwnProfile={profile.isOwnProfile} canViewPosts={profile.canViewPosts} />
                <ProfileHeaderActions
                  profile={profile}
                  onProfileChange={(fn) => setProfile((prev) => (prev ? fn(prev) : prev))}
                  onBlocked={() => setUnavailable(true)}
                />
              </div>
            </header>

            {profile.canViewPosts && <ProfileHighlightsRow userId={profile.userId} isOwnProfile={profile.isOwnProfile} />}

            {tab === 'saved' && profile.isOwnProfile && (
              <ProfileSavedCollections activeCollectionId={activeCollectionId} onSelectCollection={setActiveCollectionId} />
            )}

            <ProfileGridSection
              profile={profile} tab={tab} items={items} loadingGrid={loadingGrid} loadingMore={loadingMore}
              gridError={gridError} sentinelRef={sentinelRef} onRetry={() => void loadGrid()}
              onSelectPost={setActivePost} onOpenUpload={(mode) => setUploadMode(mode)}
            />

            <AvatarPhotoSheet
              open={photoSheetOpen} onClose={() => setPhotoSheetOpen(false)} hasCurrentPhoto={Boolean(profile.avatarUrl)}
              onUpdated={(large, small) => setProfile((prev) => (prev ? { ...prev, avatarUrl: large, avatarSmallUrl: small } : prev))}
            />

            <Modal open={lightboxOpen} onClose={() => setLightboxOpen(false)} title={profile.username} size="md">
              {profile.avatarUrl && <img src={profile.avatarUrl} alt={profile.username} className={styles.lightboxImg} />}
            </Modal>

            <FollowListModal
              open={followModal !== null} onClose={() => setFollowModal(null)} mode={followModal ?? 'followers'}
              username={profile.username} isOwnProfile={profile.isOwnProfile}
              onCountDelta={(kind, delta) =>
                setProfile((prev) =>
                  prev
                    ? {
                        ...prev,
                        followersCount: kind === 'followers' ? Math.max(0, prev.followersCount + delta) : prev.followersCount,
                        followingCount: kind === 'following' ? Math.max(0, prev.followingCount + delta) : prev.followingCount,
                      }
                    : prev,
                )
              }
            />

            {activePost && (
              <PostModalView
                postId={activePost.id}
                isModal
                showMobileMedia
                onClose={() => setActivePost(null)}
                {...(activeIdx > 0 ? { onPrevPost: () => { const prev = items[activeIdx - 1]; if (prev) setActivePost(prev); } } : {})}
                {...(activeIdx >= 0 && activeIdx < items.length - 1 ? { onNextPost: () => { const next = items[activeIdx + 1]; if (next) setActivePost(next); } } : {})}
              />
            )}

            <UploadModal
              open={uploadMode !== null}
              onClose={() => { setUploadMode(null); void loadProfile(); void loadGrid(); }}
              initialMode={uploadMode}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
