'use client';

import Link from 'next/link';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Avatar, Button, Modal, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import { socialApi, type StoryAudience, type StoryDetail } from '../lib/social-api';
import styles from './story-tray.module.css';

export function StoryTray() {
  const { addToast } = useToast();
  const [stories, setStories] = useState<StoryDetail[]>([]);
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [audience, setAudience] = useState<StoryAudience>('FOLLOWERS');
  const [customIds, setCustomIds] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState('Yes,No');
  const [questionPrompt, setQuestionPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadStories = async () => {
    try {
      const page = await socialApi.storyFeed(undefined, 20);
      setStories(page.items);
    } catch {
      // Unauthenticated or empty stories degrade quietly inside the feed tray
    }
  };

  useEffect(() => {
    void loadStories();
  }, []);

  const submitStory = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) { addToast('error', 'Choose an image or video for your story.'); return; }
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

  return (
    <>
      <section className={styles.trayWrap} aria-label="Stories">
        <button type="button" className={styles.storyItem} onClick={() => setOpen(true)} aria-label="Add your story">
          <span className={styles.addBtn}>+</span>
          <small>Your story</small>
        </button>

        {stories.map((story) => (
          <Link key={story.id} href={`/stories/${story.id}`} className={styles.storyItem}>
            <Avatar size="md" name={story.authorId.slice(0, 2).toUpperCase()} storyRing />
            <small>@{story.authorId.slice(0, 8)}</small>
          </Link>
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
            <select className={styles.select} value={audience} onChange={(e) => setAudience(e.target.value as StoryAudience)}>
              <option value="PUBLIC">Public</option>
              <option value="FOLLOWERS">Followers</option>
              <option value="CLOSE_FRIENDS">Close Friends</option>
              <option value="CUSTOM">Custom User IDs</option>
            </select>
          </label>
          {audience === 'CUSTOM' && (
            <label className={styles.field}>
              <span>Allowed User IDs (comma-separated UUIDs)</span>
              <input className={styles.input} value={customIds} onChange={(e) => setCustomIds(e.target.value)} placeholder="uuid-1, uuid-2" />
            </label>
          )}
          <label className={styles.field}>
            <span>Optional Poll Sticker Question</span>
            <input className={styles.input} value={pollQuestion} onChange={(e) => setPollQuestion(e.target.value)} maxLength={140} placeholder="Which drop tonight?" />
          </label>
          {pollQuestion.trim() && (
            <label className={styles.field}>
              <span>Poll Options (comma-separated, 2–4)</span>
              <input className={styles.input} value={pollOptions} onChange={(e) => setPollOptions(e.target.value)} />
            </label>
          )}
          <label className={styles.field}>
            <span>Optional Q&amp;A Sticker Prompt</span>
            <input className={styles.input} value={questionPrompt} onChange={(e) => setQuestionPrompt(e.target.value)} maxLength={140} placeholder="Ask me anything…" />
          </label>
          <Button type="submit" loading={submitting}>Publish Story</Button>
        </form>
      </Modal>
    </>
  );
}
