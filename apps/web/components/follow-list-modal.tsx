'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { socialApi, type ProfileUserListItem } from '../lib/social-api';
import { useLocale } from './app-providers';
import { ProfileAvatarCircle } from './avatar-photo-sheet';
import styles from './follow-list-modal.module.css';

export function FollowListModal({
  open,
  onClose,
  mode,
  username,
  isOwnProfile,
  onCountDelta,
}: {
  open: boolean;
  onClose: () => void;
  mode: 'followers' | 'following';
  username: string;
  isOwnProfile: boolean;
  onCountDelta?: (kind: 'followers' | 'following', delta: number) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [items, setItems] = useState<ProfileUserListItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setDebouncedQuery('');
      setItems([]);
      setNextCursor(undefined);
      return;
    }
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query, open]);

  const loadPage = useCallback(
    async (cursor?: string) => {
      if (!open || !username) return;
      if (cursor) setLoadingMore(true);
      else setLoading(true);
      setError('');
      try {
        const res =
          mode === 'followers'
            ? await socialApi.profileFollowers(username, debouncedQuery || undefined, cursor, 20)
            : await socialApi.profileFollowing(username, debouncedQuery || undefined, cursor, 20);
        setItems((prev) => (cursor ? [...prev, ...res.items] : res.items));
        setNextCursor(res.nextCursor);
      } catch (err) {
        setError(formatApiError(err));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [open, username, mode, debouncedQuery],
  );

  useEffect(() => {
    if (open) void loadPage();
  }, [open, loadPage]);

  useEffect(() => {
    if (!open || !nextCursor || loading || loadingMore || !sentinelRef.current) return;
    const obs = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) void loadPage(nextCursor);
    });
    obs.observe(sentinelRef.current);
    return () => obs.disconnect();
  }, [open, nextCursor, loading, loadingMore, loadPage]);

  const toggleFollow = async (target: ProfileUserListItem) => {
    const prevStatus = target.followStatus;
    const isUnfollow = prevStatus === 'FOLLOWING' || prevStatus === 'PENDING';
    const nextOptimistic = isUnfollow ? 'NONE' : 'FOLLOWING';
    setItems((prev) => prev.map((it) => (it.userId === target.userId ? { ...it, followStatus: nextOptimistic } : it)));
    try {
      if (isUnfollow) {
        await socialApi.unfollow(target.userId);
        if (isOwnProfile && prevStatus === 'FOLLOWING') onCountDelta?.('following', -1);
      } else {
        const res = await socialApi.follow(target.userId);
        setItems((prev) => prev.map((it) => (it.userId === target.userId ? { ...it, followStatus: res.status } : it)));
        if (isOwnProfile && res.status === 'FOLLOWING') onCountDelta?.('following', 1);
      }
    } catch (err) {
      setItems((prev) => prev.map((it) => (it.userId === target.userId ? { ...it, followStatus: prevStatus } : it)));
      addToast('error', formatApiError(err));
    }
  };

  const handleRemoveFollower = async (target: ProfileUserListItem) => {
    setItems((prev) => prev.filter((it) => it.userId !== target.userId));
    onCountDelta?.('followers', -1);
    try {
      await socialApi.removeFollower(target.userId);
      addToast('success', tr('profileV2.removeFollowerDone'));
    } catch (err) {
      setItems((prev) => [target, ...prev]);
      onCountDelta?.('followers', 1);
      addToast('error', formatApiError(err));
    }
  };

  const emptyMessage = debouncedQuery
    ? tr('profileV2.noSearchMatches')
    : mode === 'followers'
      ? tr('profileV2.noFollowersYet')
      : tr('profileV2.noFollowingYet');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'followers' ? tr('profileV2.followersTitle') : tr('profileV2.followingTitle')}
      size="sm"
    >
      <div className={styles.searchBox}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tr('profileV2.searchUsersPlaceholder')}
          aria-label={tr('profileV2.searchUsersPlaceholder')}
          className={styles.searchInput}
        />
      </div>

      {loading && (
        <div className={styles.centerState}>
          <Spinner size="md" />
        </div>
      )}

      {!loading && error && (
        <div className={styles.centerState}>
          <p>{error}</p>
          <Button type="button" size="sm" variant="secondary" onClick={() => void loadPage()}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && items.length === 0 && <div className={styles.centerState}>{emptyMessage}</div>}

      {!loading && !error && items.length > 0 && (
        <div className={styles.list}>
          {items.map((item) => {
            const label =
              item.followStatus === 'FOLLOWING'
                ? tr('profileV2.following')
                : item.followStatus === 'PENDING'
                  ? tr('profileV2.requested')
                  : item.followsMe
                    ? tr('profileV2.followBack')
                    : tr('profileV2.follow');
            return (
              <div key={item.userId} className={styles.row}>
                <Link href={`/u/${item.username}`} className={styles.userLink} onClick={onClose}>
                  <ProfileAvatarCircle
                    avatarUrl={item.avatarSmallUrl ?? item.avatarUrl}
                    name={item.name}
                    username={item.username}
                    size={40}
                  />
                  <span className={styles.userMeta}>
                    <span className={styles.username}>{item.username}</span>
                    <span className={styles.name}>{item.name}</span>
                  </span>
                </Link>
                {!item.isOwnUser && (
                  <div className={styles.actions}>
                    <Button
                      type="button"
                      size="sm"
                      variant={item.followStatus === 'NONE' ? 'primary' : 'secondary'}
                      onClick={() => void toggleFollow(item)}
                    >
                      {label}
                    </Button>
                    {isOwnProfile && mode === 'followers' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        aria-label={`${tr('profileV2.removeFollower')} ${item.username}`}
                        onClick={() => void handleRemoveFollower(item)}
                      >
                        {tr('profileV2.removeFollower')}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {loadingMore && (
            <div className={styles.centerState}>
              <Spinner size="sm" />
            </div>
          )}
          <div ref={sentinelRef} />
        </div>
      )}
    </Modal>
  );
}
