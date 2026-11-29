'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { StoryTraySkeleton } from '@genx/ui-kit';
import { isRawIdLike } from '../lib/feed-format';
import {
  fetchCachedAuthorProfile,
  loadSeenStoryIds,
  recordSeenStoryId,
} from '../lib/feed-hydration';
import { socialApi } from '../lib/social-api';
import type { ProfileV2View, StoryDetail } from '../lib/social-types';
import { useAuth, useLocale } from './app-providers';
import { CONTENT_PUBLISHED_EVENT } from './post-composer-media';
import styles from './story-tray.module.css';

interface StoryAuthorGroup {
  authorId: string;
  latestStoryId: string;
  username: string;
  avatarUrl: string | null;
  initial: string;
  allSeen: boolean;
  isCloseFriends: boolean;
}

export function StoryTray() {
  const router = useRouter();
  const { user } = useAuth();
  const { tr } = useLocale();

  const [stories, setStories] = useState<StoryDetail[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileV2View | null>>({});
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSeenIds(loadSeenStoryIds(user?.id));
  }, [user?.id]);

  const loadStories = useCallback(async () => {
    setLoading(true);
    try {
      const page = await socialApi.storyFeed(undefined, 20);
      setStories(page.items);
      const uniqueAuthors = [...new Set(page.items.map((s) => s.authorId))];
      const fetched = await Promise.all(
        uniqueAuthors.map(async (id) => [id, await fetchCachedAuthorProfile(id)] as const),
      );
      const nextMap: Record<string, ProfileV2View | null> = {};
      for (const [id, prof] of fetched) nextMap[id] = prof;
      setProfiles(nextMap);
    } catch {
      // Unauthenticated or empty stories degrade cleanly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStories();
  }, [loadStories]);

  useEffect(() => {
    const onPublished = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string }>).detail;
      if (detail?.kind === 'STORY') {
        void loadStories();
      }
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, [loadStories]);

  const openCreateStory = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('genx:open-upload', { detail: { mode: 'STORY' } }));
    }
  };

  const { myStories, peerGroups } = useMemo(() => {
    const mine: StoryDetail[] = [];
    const grouped = new Map<string, StoryDetail[]>();
    for (const st of stories) {
      if (user?.id && st.authorId === user.id) {
        mine.push(st);
      } else {
        const list = grouped.get(st.authorId);
        if (list) list.push(st);
        else grouped.set(st.authorId, [st]);
      }
    }
    const peers: StoryAuthorGroup[] = [];
    for (const [authorId, authorStories] of grouped.entries()) {
      const prof = profiles[authorId];
      const rawUser = prof?.username && !isRawIdLike(prof.username) ? prof.username : '';
      const rawName = prof?.name && !isRawIdLike(prof.name) ? prof.name : '';
      const username = rawUser || rawName || 'GenX user';
      const unseenList = authorStories.filter((s) => !seenIds.has(s.id));
      const latestStory = unseenList[0] ?? authorStories[0];
      if (!latestStory) continue;
      const isCloseFriends = (unseenList.length > 0 ? unseenList : authorStories).some(
        (s) => s.audience === 'CLOSE_FRIENDS',
      );
      peers.push({
        authorId,
        latestStoryId: latestStory.id,
        username,
        avatarUrl: prof?.avatarSmallUrl ?? prof?.avatarUrl ?? null,
        initial: (username[0] || 'G').toUpperCase(),
        allSeen: unseenList.length === 0,
        isCloseFriends,
      });
    }
    return { myStories: mine, peerGroups: peers };
  }, [stories, profiles, seenIds, user?.id]);

  const openStory = (storyId: string) => {
    recordSeenStoryId(user?.id, storyId);
    setSeenIds((prev) => new Set([...prev, storyId]));
    router.push(`/stories/${encodeURIComponent(storyId)}`);
  };

  const myAvatar = user?.avatarSmallUrl ?? user?.avatarUrl ?? null;
  const myInitial = ((user?.username || user?.name || 'Y')[0] || 'Y').toUpperCase();
  const hasMyStory = myStories.length > 0;
  const myFirstStory = myStories[0];
  const myAllSeen = hasMyStory && myStories.every((s) => seenIds.has(s.id));
  const myCloseFriends = myStories.some((s) => s.audience === 'CLOSE_FRIENDS');

  return (
    <section className={styles.tray} aria-label="Stories">
      <div className={styles.storyCell}>
        <div className={styles.storyAvatarBtn}>
          <button
            type="button"
            className={`${styles.ring} ${
              hasMyStory
                ? myAllSeen
                  ? styles.ringSeen
                  : myCloseFriends
                    ? styles.ringCloseFriends
                    : styles.ringUnseen
                : styles.ringNone
            }`}
            aria-label={hasMyStory ? tr('feed.yourStory') : tr('home.shareToStory')}
            onClick={() => {
              if (myFirstStory) openStory(myFirstStory.id);
              else openCreateStory();
            }}
            style={{ border: 0, cursor: 'pointer' }}
          >
            <span className={styles.innerGap}>
              {myAvatar ? (
                <img
                  src={myAvatar}
                  alt={tr('feed.yourStory')}
                  width={56}
                  height={56}
                  className={styles.avatarImg}
                />
              ) : (
                <span className={styles.avatarFallback} aria-hidden="true">
                  {myInitial}
                </span>
              )}
            </span>
          </button>
          <button
            type="button"
            className={styles.plusBadge}
            aria-label={tr('home.shareToStory')}
            onClick={openCreateStory}
          >
            <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
        <span className={styles.storyName}>{tr('feed.yourStory')}</span>
      </div>

      {loading && peerGroups.length === 0 && <StoryTraySkeleton count={5} />}

      {peerGroups.map((group) => {
        const ringClass = group.allSeen
          ? styles.ringSeen
          : group.isCloseFriends
            ? styles.ringCloseFriends
            : styles.ringUnseen;
        return (
          <div key={group.authorId} className={styles.storyCell}>
            <button
              type="button"
              className={styles.storyAvatarBtn}
              aria-label={`${group.username} story`}
              onClick={() => openStory(group.latestStoryId)}
            >
              <span className={`${styles.ring} ${ringClass}`}>
                <span className={styles.innerGap}>
                  {group.avatarUrl ? (
                    <img
                      src={group.avatarUrl}
                      alt={group.username}
                      width={56}
                      height={56}
                      className={styles.avatarImg}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className={styles.avatarFallback} aria-hidden="true">
                      {group.initial}
                    </span>
                  )}
                </span>
              </span>
            </button>
            <span className={`${styles.storyName} ${group.allSeen ? styles.storyNameMuted : ''}`}>
              {group.username}
            </span>
          </div>
        );
      })}
    </section>
  );
}
