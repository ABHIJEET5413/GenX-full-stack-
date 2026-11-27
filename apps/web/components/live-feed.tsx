'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError, isOfflineError } from '../lib/error-messages';
import { socialApi, type CollectionRecord, type FeedPost } from '../lib/social-api';
import { useAuth, useLocale } from './app-providers';
import { AppShell } from './app-shell';
import { PostCard } from './post-card';
import { CONTENT_PUBLISHED_EVENT } from './post-composer';
import { StoryTray } from './story-tray';
import styles from './live-feed.module.css';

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
    const onPublished = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string; scheduled?: boolean }>).detail;
      if (detail?.kind === 'POST' && !detail.scheduled) {
        void load();
      }
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, [authStatus, isAnonymous]);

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
        <StoryTray />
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
