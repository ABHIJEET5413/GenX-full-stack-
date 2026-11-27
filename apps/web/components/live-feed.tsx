'use client';

import Link from 'next/link';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError, isOfflineError } from '../lib/error-messages';
import { socialApi, type CollectionRecord, type FeedPost } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { PostCard } from './post-card';
import { StoryTray } from './story-tray';
import styles from './live-feed.module.css';

interface DraftMedia {
  id: string;
  file: File;
  previewUrl: string;
  altText: string;
}

type FeedStatus = 'loading' | 'ready' | 'empty' | 'error' | 'offline';

export function LiveFeed() {
  const { tr } = useLocale();
  const { user, authStatus } = useAuth();
  const { addToast } = useToast();
  const isAnonymous = user?.accountType === 'ANONYMOUS';
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [collections, setCollections] = useState<CollectionRecord[]>([]);
  const [status, setStatus] = useState<FeedStatus>('loading');
  const [message, setMessage] = useState('');
  const [draftMedia, setDraftMedia] = useState<DraftMedia[]>([]);
  const [caption, setCaption] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [actionError, setActionError] = useState('');

  const load = async (): Promise<void> => {
    if (authStatus !== 'authenticated') return;
    setStatus('loading');
    setMessage('');
    try {
      const [page, colPage] = await Promise.all([
        socialApi.feed(),
        isAnonymous ? Promise.resolve({ items: [] as CollectionRecord[] }) : socialApi.listCollections().catch(() => ({ items: [] as CollectionRecord[] })),
      ]);
      setPosts(page.items);
      setCollections(colPage.items);
      setStatus(page.items.length ? 'ready' : 'empty');
    } catch (error) {
      setStatus(isOfflineError(error) ? 'offline' : 'error');
      setMessage(formatApiError(error));
    }
  };

  useEffect(() => {
    void load();
  }, [authStatus, isAnonymous]);

  useEffect(() => {
    return () => {
      draftMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [draftMedia]);

  const onFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []).slice(0, 10);
    draftMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setDraftMedia(
      selected.map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        altText: '',
      })),
    );
  };

  const updateAltText = (id: string, altText: string) => {
    setDraftMedia((prev) => prev.map((item) => (item.id === id ? { ...item, altText } : item)));
  };

  const removeMedia = (id: string) => {
    setDraftMedia((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.id !== id);
    });
  };

  const publish = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (draftMedia.length === 0) {
      setActionError('Choose at least one image or video to publish.');
      return;
    }
    const scheduledIso = scheduledAt ? new Date(scheduledAt).toISOString() : undefined;
    if (scheduledIso && new Date(scheduledIso) <= new Date()) {
      setActionError('Scheduled time must be in the future.');
      return;
    }

    setPublishing(true);
    setActionError('');
    try {
      await socialApi.uploadAndPublish(
        draftMedia.map((item) => ({ file: item.file, ...(item.altText.trim() ? { altText: item.altText } : {}) })),
        caption,
        scheduledIso ? { scheduledAt: scheduledIso } : undefined,
      );
      draftMedia.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setDraftMedia([]);
      setCaption('');
      setScheduledAt('');
      addToast('success', scheduledIso ? 'Post scheduled.' : 'Post published.');
      await load();
    } catch (error) {
      const detail = formatApiError(error);
      setActionError(detail);
      addToast('error', detail);
    } finally {
      setPublishing(false);
    }
  };

  const handleAction = async (operation: () => Promise<void>, successMessage?: string): Promise<boolean> => {
    setActionError('');
    try {
      await operation();
      if (successMessage) addToast('success', successMessage);
      return true;
    } catch (error) {
      const detail = formatApiError(error);
      setActionError(detail);
      addToast('error', detail);
      return false;
    }
  };

  const handleCreateCollection = async (name: string): Promise<CollectionRecord | null> => {
    try {
      const created = await socialApi.createCollection(name, true);
      setCollections((prev) => [created, ...prev]);
      addToast('success', `Collection "${created.name}" created.`);
      return created;
    } catch (error) {
      const detail = formatApiError(error);
      addToast('error', detail);
      return null;
    }
  };

  return (
    <AppShell>
      <section className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>YOUR PEOPLE, YOUR SPACE</p>
          <h1>
            Find your <em>people.</em>
          </h1>
        </div>
        <Button type="button" variant="secondary" onClick={() => void load()} disabled={status === 'loading'}>
          {tr('feed.refresh')}
        </Button>
      </section>

      {!isAnonymous ? (
        <>
          <StoryTray />

          <Card variant="glass" padding={22} className={styles.compose} aria-labelledby="publish-heading">
            <h2 id="publish-heading">Share something real</h2>
            <form onSubmit={publish} className={styles.composeForm}>
              <label className={styles.fieldGroup}>
                <span>Media (up to 10 images or MP4 videos)</span>
                <input
                  className={styles.fileInput}
                  onChange={onFilesChange}
                  accept="image/jpeg,image/png,image/webp,video/mp4"
                  type="file"
                  multiple
                />
              </label>

              {draftMedia.length > 0 && (
                <ul className={styles.draftGrid} aria-label="Selected media">
                  {draftMedia.map((item, idx) => (
                    <li key={item.id} className={styles.draftItem}>
                      {item.file.type.startsWith('video/') ? (
                        <video className={styles.draftThumb} src={item.previewUrl} muted />
                      ) : (
                        <img className={styles.draftThumb} src={item.previewUrl} alt={`Selected slide ${idx + 1}`} />
                      )}
                      <div className={styles.draftControls}>
                        <small>{item.file.name}</small>
                        <input
                          aria-label={`Alt text for ${item.file.name}`}
                          className={styles.input}
                          value={item.altText}
                          onChange={(event) => updateAltText(item.id, event.target.value)}
                          maxLength={1000}
                          placeholder="Describe this media (alt text)"
                        />
                      </div>
                      <Button type="button" variant="ghost" size="sm" onClick={() => removeMedia(item.id)}>
                        Remove
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              <label className={styles.fieldGroup}>
                <span>Caption</span>
                <textarea
                  className={styles.textarea}
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  maxLength={2200}
                  placeholder={tr('feed.captionPlaceholder')}
                />
              </label>

              <label className={styles.fieldGroup}>
                <span>{tr('feed.schedule')} (optional)</span>
                <input
                  aria-label="Schedule publish time"
                  className={styles.input}
                  type="datetime-local"
                  value={scheduledAt}
                  onChange={(event) => setScheduledAt(event.target.value)}
                />
              </label>

              <Button loading={publishing} type="submit">
                {scheduledAt ? tr('feed.schedule') : tr('feed.publish')}
              </Button>
            </form>
          </Card>
        </>
      ) : (
        <Card variant="flat" padding={16} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span>🔒 {tr('guest.lockedPrompt')} — posting, stories, likes, and comments require a full account.</span>
          <Link href="/complete-account" style={{ textDecoration: 'none' }}>
            <Button size="sm">{tr('guest.completeButton')}</Button>
          </Link>
        </Card>
      )}

      {actionError && (
        <p className={styles.error} role="alert">
          {actionError}
        </p>
      )}

      <section className={styles.feed} aria-live="polite" aria-busy={status === 'loading'}>
        {status === 'loading' && (
          <Card variant="flat" padding={28} className={styles.state} role="status">
            <Spinner size="md" />
            <p>Loading your feed…</p>
          </Card>
        )}

        {(status === 'error' || status === 'offline') && (
          <Card variant="flat" padding={28} className={styles.state} role="alert">
            <p>{status === 'offline' ? tr('feed.offline') : message}</p>
            <div className={styles.stateActions}>
              <Button type="button" onClick={() => void load()}>
                Try again
              </Button>
              {message.includes('Sign in') && (
                <Link href="/login" className={styles.signInLink}>
                  {tr('auth.signIn')}
                </Link>
              )}
            </div>
          </Card>
        )}

        {status === 'empty' && (
          <Card variant="flat" padding={28} className={styles.state}>
            <p>{tr('feed.empty')}. Follow people or publish your first post.</p>
          </Card>
        )}

        {status === 'ready' &&
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              collections={collections}
              onCreateCollection={handleCreateCollection}
              onAction={handleAction}
            />
          ))}
      </section>
    </AppShell>
  );
}
