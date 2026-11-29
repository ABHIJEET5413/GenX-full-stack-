'use client';

import { useRouter } from 'next/navigation';
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button, Modal, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { isRawIdLike } from '../lib/feed-format';
import {
  fetchCachedAuthorProfile,
  loadSeenStoryIds,
  recordSeenStoryId,
} from '../lib/feed-hydration';
import { socialApi } from '../lib/social-api';
import type { ProfileV2View, StoryAudience, StoryDetail } from '../lib/social-types';
import { useAuth, useLocale } from './app-providers';
import styles from './story-tray.module.css';

interface StoryAuthorGroup {
  authorId: string;
  latestStoryId: string;
  username: string;
  avatarUrl: string | null;
  initial: string;
  allSeen: boolean;
}

export function StoryTray() {
  const router = useRouter();
  const { user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();

  const [stories, setStories] = useState<StoryDetail[]>([]);
  const [profiles, setProfiles] = useState<Record<string, ProfileV2View | null>>({});
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [audience, setAudience] = useState<StoryAudience>('FOLLOWERS');
  const [customIds, setCustomIds] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState('Yes,No');
  const [questionPrompt, setQuestionPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSeenIds(loadSeenStoryIds(user?.id));
  }, [user?.id]);

  const loadStories = async () => {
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
  };

  useEffect(() => {
    void loadStories();
  }, []);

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
      const unseenFirst = authorStories.find((s) => !seenIds.has(s.id));
      const latestStory = unseenFirst ?? authorStories[0];
      if (!latestStory) continue;
      peers.push({
        authorId,
        latestStoryId: latestStory.id,
        username,
        avatarUrl: prof?.avatarSmallUrl ?? prof?.avatarUrl ?? null,
        initial: (username[0] || 'G').toUpperCase(),
        allSeen: !unseenFirst,
      });
    }
    return { myStories: mine, peerGroups: peers };
  }, [stories, profiles, seenIds, user?.id]);

  const openStory = (storyId: string) => {
    recordSeenStoryId(user?.id, storyId);
    setSeenIds((prev) => new Set([...prev, storyId]));
    router.push(`/stories/${encodeURIComponent(storyId)}`);
  };

  const submitStory = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      addToast('error', 'Choose an image or video for your story.');
      return;
    }
    setSubmitting(true);
    try {
      const { mediaId } = await socialApi.uploadMedia(file);
      const customList = customIds.split(',').map((s) => s.trim()).filter(Boolean);
      const created = await socialApi.createStory([mediaId], audience, customList);
      if (pollQuestion.trim()) {
        const opts = pollOptions.split(',').map((o) => o.trim()).filter(Boolean).slice(0, 4);
        if (opts.length >= 2) await socialApi.createStoryPoll(created.id, pollQuestion.trim(), opts);
      }
      if (questionPrompt.trim()) await socialApi.createStoryQuestion(created.id, questionPrompt.trim());
      addToast('success', 'Story shared for 24h.');
      setOpen(false);
      setFile(null);
      setPollQuestion('');
      setQuestionPrompt('');
      await loadStories();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const myAvatar = user?.avatarSmallUrl ?? user?.avatarUrl ?? null;
  const myInitial = ((user?.username || user?.name || 'Y')[0] || 'Y').toUpperCase();
  const hasMyStory = myStories.length > 0;
  const myFirstStory = myStories[0];
  const myAllSeen = hasMyStory && myStories.every((s) => seenIds.has(s.id));

  return (
    <>
      <section className={styles.tray} aria-label="Stories">
        <div className={styles.storyCell}>
          <div className={styles.storyAvatarBtn}>
            <button
              type="button"
              className={`${styles.ring} ${
                hasMyStory
                  ? myAllSeen
                    ? styles.ringSeen
                    : styles.ringUnseen
                  : styles.ringNone
              }`}
              aria-label={hasMyStory ? tr('feed.yourStory') : 'Add your story'}
              onClick={() => {
                if (myFirstStory) openStory(myFirstStory.id);
                else setOpen(true);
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
              aria-label="Add your story"
              onClick={() => setOpen(true)}
            >
              <Plus size={13} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>
          <span className={styles.storyName}>{tr('feed.yourStory')}</span>
        </div>

        {loading &&
          peerGroups.length === 0 &&
          [0, 1, 2, 3].map((idx) => (
            <div key={idx} className={styles.storyCell} aria-hidden="true">
              <div className={styles.skeletonCircle} />
              <div className={styles.skeletonLabel} />
            </div>
          ))}

        {peerGroups.map((group) => (
          <div key={group.authorId} className={styles.storyCell}>
            <button
              type="button"
              className={styles.storyAvatarBtn}
              aria-label={`${group.username} story`}
              onClick={() => openStory(group.latestStoryId)}
            >
              <span className={`${styles.ring} ${group.allSeen ? styles.ringSeen : styles.ringUnseen}`}>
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
        ))}
      </section>

      <Modal open={open} onClose={() => setOpen(false)} title="Share a 24h Story">
        <form className={styles.formGrid} onSubmit={submitStory}>
          <label className={styles.field}>
            <span>Media (Image or MP4)</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4"
              onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <label className={styles.field}>
            <span>Audience</span>
            <select
              className={styles.select}
              value={audience}
              onChange={(e) => setAudience(e.target.value as StoryAudience)}
            >
              <option value="PUBLIC">Public</option>
              <option value="FOLLOWERS">Followers</option>
              <option value="CLOSE_FRIENDS">Close Friends</option>
              <option value="CUSTOM">Custom User IDs</option>
            </select>
          </label>
          {audience === 'CUSTOM' && (
            <label className={styles.field}>
              <span>Allowed User IDs (comma-separated UUIDs)</span>
              <input
                className={styles.input}
                value={customIds}
                onChange={(e) => setCustomIds(e.target.value)}
                placeholder="uuid-1, uuid-2"
              />
            </label>
          )}
          <label className={styles.field}>
            <span>Optional Poll Sticker Question</span>
            <input
              className={styles.input}
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              maxLength={140}
              placeholder="Which drop tonight?"
            />
          </label>
          {pollQuestion.trim() && (
            <label className={styles.field}>
              <span>Poll Options (comma-separated, 2–4)</span>
              <input
                className={styles.input}
                value={pollOptions}
                onChange={(e) => setPollOptions(e.target.value)}
              />
            </label>
          )}
          <label className={styles.field}>
            <span>Optional Q&amp;A Sticker Prompt</span>
            <input
              className={styles.input}
              value={questionPrompt}
              onChange={(e) => setQuestionPrompt(e.target.value)}
              maxLength={140}
              placeholder="Ask me anything…"
            />
          </label>
          <Button type="submit" loading={submitting}>
            Publish Story
          </Button>
        </form>
      </Modal>
    </>
  );
}
