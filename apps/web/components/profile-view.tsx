'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Modal } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { subscribeSharedSocket } from '../lib/dm-socket-bus';
import { socialApi, type ProfileGridPostItem, type ProfileV2View } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { AvatarPhotoSheet, ProfileAvatarCircle } from './avatar-photo-sheet';
import { FollowListModal } from './follow-list-modal';
import { ProfileBioBlock } from './profile-bio';
import { ProfileGridSection } from './profile-grid';
import { ProfileHeaderActions } from './profile-header-actions';
import { ProfilePostModal } from './profile-post-modal';
import { UploadModal } from './upload-modal';
import styles from './profile-view.module.css';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ProfileView({
  identifier,
  tab,
}: {
  identifier: string;
  tab: 'posts' | 'reels' | 'saved';
}) {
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
        const suffix = tab === 'reels' ? '/reels' : tab === 'saved' && data.isOwnProfile ? '/saved' : '';
        router.replace(`/u/${data.username}${suffix}`);
      } else if (tab === 'saved' && !data.isOwnProfile) {
        router.replace(`/u/${data.username}`);
        return;
      }
      setProfile(data);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'PROFILE_UNAVAILABLE' || code === 'PROFILE_NOT_FOUND') {
        setUnavailable(true);
      } else {
        setProfileError(formatApiError(err));
      }
      setProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  }, [authStatus, user?.accountType, identifier, tab, router]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL' || !profile?.userId) return;
    const targetId = profile.userId;
    return subscribeSharedSocket((sock) => {
      if (!sock) return;
      const onFollowAccepted = (payload?: { targetUserId?: string }) => {
        if (payload?.targetUserId === targetId) {
          void loadProfile();
        }
      };
      const onNotifNew = (payload?: { notification?: { type?: string; actor?: { id?: string } } }) => {
        if (payload?.notification?.type === 'FOLLOW_REQUEST_ACCEPTED' && payload.notification.actor?.id === targetId) {
          void loadProfile();
        }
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
        const res =
          tab === 'saved'
            ? await socialApi.savedPosts(cursor, 18)
            : tab === 'reels'
              ? await socialApi.userReels(profile.username, cursor, 18)
              : await socialApi.userPosts(profile.username, cursor, 18);
        setItems((prev) => (cursor ? [...prev, ...res.items] : res.items));
        setNextCursor(res.nextCursor);
      } catch (err) {
        setGridError(formatApiError(err));
      } finally {
        setLoadingGrid(false);
        setLoadingMore(false);
      }
    },
    [profile, tab],
  );

  useEffect(() => {
    setItems([]);
    setNextCursor(undefined);
    if (profile?.canViewPosts) {
      void loadGrid();
    }
  }, [profile?.username, profile?.canViewPosts, tab, loadGrid]);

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
    if (profile.isOwnProfile) {
      setPhotoSheetOpen(true);
      return;
    }
    if (profile.activeStoryId) {
      router.push(`/stories/${profile.activeStoryId}`);
      return;
    }
    if (profile.avatarUrl) {
      setLightboxOpen(true);
    }
  };

  return (
    <AppShell>
      <div className={styles.page}>
        {loadingProfile && (
          <div className={styles.grid} style={{ marginTop: 18 }}>
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className={styles.skeletonTile} />
            ))}
          </div>
        )}

        {!loadingProfile && unavailable && (
          <div className={styles.stateCard}>
            <h2>{tr('profileV2.unavailableTitle')}</h2>
            <p className={styles.countItem} style={{ color: 'var(--muted)' }}>
              {tr('profileV2.unavailableDesc')}
            </p>
            <Link href="/">
              <Button type="button">{tr('profileV2.goHome')}</Button>
            </Link>
          </div>
        )}

        {!loadingProfile && !unavailable && profileError && (
          <div className={styles.stateCard}>
            <p>{profileError}</p>
            <Button type="button" onClick={() => void loadProfile()}>
              Retry
            </Button>
          </div>
        )}

        {!loadingProfile && profile && (
          <>
            <header className={styles.header}>
              <div className={styles.avatarCol}>
                <div className={styles.avatarDesktop}>
                  <ProfileAvatarCircle
                    avatarUrl={profile.avatarUrl}
                    name={profile.name}
                    username={profile.username}
                    size={150}
                    storyRing={Boolean(profile.activeStoryId)}
                    onClick={profile.isOwnProfile || profile.activeStoryId || profile.avatarUrl ? handleAvatarClick : undefined}
                  />
                </div>
                <div className={styles.avatarMobile}>
                  <ProfileAvatarCircle
                    avatarUrl={profile.avatarSmallUrl ?? profile.avatarUrl}
                    name={profile.name}
                    username={profile.username}
                    size={77}
                    storyRing={Boolean(profile.activeStoryId)}
                    onClick={profile.isOwnProfile || profile.activeStoryId || profile.avatarUrl ? handleAvatarClick : undefined}
                  />
                </div>
              </div>

              <div className={styles.infoCol}>
                <div className={styles.topLine}>
                  <h1 className={styles.usernameHeading}>{profile.username}</h1>
                  {profile.isOwnProfile && (
                    <Link
                      href="/settings"
                      className={styles.iconBtn}
                      aria-label={tr('profileV2.settingsTitle')}
                      title={tr('profileV2.settingsTitle')}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                    </Link>
                  )}
                </div>

                <div className={styles.countsRow}>
                  <span className={styles.countItem}>
                    <strong>{profile.postsCount}</strong> {tr('profileV2.postsCountLabel')}
                  </span>
                  {profile.canViewPosts ? (
                    <button type="button" className={`${styles.countItem} ${styles.countBtn}`} onClick={() => setFollowModal('followers')}>
                      <strong>{profile.followersCount}</strong> {tr('profileV2.followersCountLabel')}
                    </button>
                  ) : (
                    <span className={styles.countItem}>
                      <strong>{profile.followersCount}</strong> {tr('profileV2.followersCountLabel')}
                    </span>
                  )}
                  {profile.canViewPosts ? (
                    <button type="button" className={`${styles.countItem} ${styles.countBtn}`} onClick={() => setFollowModal('following')}>
                      <strong>{profile.followingCount}</strong> {tr('profileV2.followingCountLabel')}
                    </button>
                  ) : (
                    <span className={styles.countItem}>
                      <strong>{profile.followingCount}</strong> {tr('profileV2.followingCountLabel')}
                    </span>
                  )}
                </div>

                <ProfileBioBlock name={profile.name} bio={profile.bio} website={profile.website} />

                <ProfileHeaderActions
                  profile={profile}
                  onProfileChange={(fn) => setProfile((prev) => (prev ? fn(prev) : prev))}
                  onBlocked={() => setUnavailable(true)}
                />
              </div>
            </header>

            <ProfileGridSection
              profile={profile}
              tab={tab}
              items={items}
              loadingGrid={loadingGrid}
              loadingMore={loadingMore}
              gridError={gridError}
              sentinelRef={sentinelRef}
              onRetry={() => void loadGrid()}
              onSelectPost={setActivePost}
              onOpenUpload={(mode) => setUploadMode(mode)}
            />

            <AvatarPhotoSheet
              open={photoSheetOpen}
              onClose={() => setPhotoSheetOpen(false)}
              hasCurrentPhoto={Boolean(profile.avatarUrl)}
              onUpdated={(large, small) => setProfile((prev) => (prev ? { ...prev, avatarUrl: large, avatarSmallUrl: small } : prev))}
            />

            <Modal open={lightboxOpen} onClose={() => setLightboxOpen(false)} title={profile.username} size="md">
              {profile.avatarUrl && <img src={profile.avatarUrl} alt={profile.username} className={styles.lightboxImg} />}
            </Modal>

            <FollowListModal
              open={followModal !== null}
              onClose={() => setFollowModal(null)}
              mode={followModal ?? 'followers'}
              username={profile.username}
              isOwnProfile={profile.isOwnProfile}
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

            <ProfilePostModal
              post={activePost}
              isOwnPost={profile.isOwnProfile}
              onClose={() => setActivePost(null)}
              onSavedChange={(postId, saved) => {
                setItems((prev) =>
                  tab === 'saved' && !saved
                    ? prev.filter((it) => it.id !== postId)
                    : prev.map((it) => (it.id === postId ? { ...it, isSavedByMe: saved } : it)),
                );
              }}
              onArchived={(postId) => {
                setItems((prev) => prev.filter((it) => it.id !== postId));
                setProfile((prev) => (prev ? { ...prev, postsCount: Math.max(0, prev.postsCount - 1) } : prev));
              }}
              onDeleted={(postId) => {
                setItems((prev) => prev.filter((it) => it.id !== postId));
                setProfile((prev) => (prev ? { ...prev, postsCount: Math.max(0, prev.postsCount - 1) } : prev));
              }}
            />

            <UploadModal
              open={uploadMode !== null}
              onClose={() => {
                setUploadMode(null);
                void loadProfile();
                void loadGrid();
              }}
              initialMode={uploadMode}
            />
          </>
        )}
      </div>
    </AppShell>
  );
}
