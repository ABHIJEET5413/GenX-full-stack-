'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button, EmptyState, Modal, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell, LockedFeatureNotice } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type ProfileGridPostItem, type StoryDetail } from '../../lib/social-api';
import styles from './archive.module.css';

export default function ArchivePage() {
  const { authStatus, user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [tab, setTab] = useState<'posts' | 'stories'>('posts');
  const [items, setItems] = useState<ProfileGridPostItem[]>([]);
  const [stories, setStories] = useState<StoryDetail[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProfileGridPostItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadPosts = useCallback(async (cursor?: string) => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL') return;
    if (!cursor) setLoading(true);
    setError('');
    try {
      const page = await socialApi.archivedPosts(cursor, 18);
      setItems((prev) => (cursor ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [authStatus, user?.accountType]);

  const loadStories = useCallback(async () => {
    if (authStatus !== 'authenticated' || user?.accountType !== 'NORMAL' || !user?.id) return;
    setLoading(true);
    setError('');
    try {
      const feed = await socialApi.storyFeed(undefined, 30);
      setStories(feed.items.filter((st) => st.authorId === user.id));
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [authStatus, user?.accountType, user?.id]);

  useEffect(() => {
    if (tab === 'posts') void loadPosts();
    else void loadStories();
  }, [tab, loadPosts, loadStories]);

  const handleRestore = async (post: ProfileGridPostItem) => {
    setBusyId(post.id);
    try {
      await socialApi.unarchive(post.id);
      setItems((prev) => prev.filter((p) => p.id !== post.id));
      addToast('success', tr('archivePage.restoredToast'));
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await socialApi.deletePost(deleteTarget.id);
      setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
      addToast('success', tr('profileV2.deletedToast'));
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  const quickHighlight = async (story: StoryDetail) => {
    setBusyId(story.id);
    try {
      await socialApi.createHighlight('Archive Highlight', [story.id], story.media[0]?.mediaId);
      addToast('success', 'Saved to highlight.');
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AppShell>
      {user?.accountType === 'ANONYMOUS' ? (
        <LockedFeatureNotice feature={tr('archivePage.title')} />
      ) : (
        <div className={styles.wrap}>
          <div className={styles.topBar}>
            <div className={styles.titleGroup}>
              <h1>{tr('archivePage.title')}</h1>
              <p className={styles.subtitle}>{tr('archivePage.subtitle')}</p>
            </div>
            {user?.username && (
              <Link href={`/u/${user.username}`}>
                <Button type="button" variant="secondary" size="sm">
                  ← {tr('archivePage.backToProfile')}
                </Button>
              </Link>
            )}
          </div>

          <div role="tablist" aria-label={tr('archivePage.title')} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <Button type="button" size="sm" role="tab" aria-selected={tab === 'posts'} variant={tab === 'posts' ? 'primary' : 'secondary'} onClick={() => setTab('posts')}>
              {tr('profileV2.archivePostsTab')}
            </Button>
            <Button type="button" size="sm" role="tab" aria-selected={tab === 'stories'} variant={tab === 'stories' ? 'primary' : 'secondary'} onClick={() => setTab('stories')}>
              {tr('profileV2.archiveStoriesTab')}
            </Button>
          </div>

          {loading ? (
            <div style={{ padding: 48, textAlign: 'center' }}><Spinner size="md" /></div>
          ) : error ? (
            <EmptyState variant="error" title={error} actionLabel={tr('feed.retry')} onAction={() => void (tab === 'posts' ? loadPosts() : loadStories())} />
          ) : tab === 'stories' ? (
            stories.length === 0 ? (
              <EmptyState variant="empty" title={tr('profileV2.emptyStoriesArchive')} />
            ) : (
              <div className={styles.grid}>
                {stories.map((st) => {
                  const first = st.media[0];
                  return (
                    <article key={st.id} className={styles.card}>
                      <div className={styles.thumbWrap}>
                        {first?.url && (
                          first.contentType.startsWith('video/')
                            ? <video src={first.url} className={styles.thumb} muted playsInline />
                            : <img src={first.url} alt="Story" className={styles.thumb} loading="lazy" />
                        )}
                      </div>
                      <div className={styles.cardBody}>
                        <span className={styles.meta}>
                          {new Date(st.createdAt).toLocaleDateString()} · {st.viewCount} views
                        </span>
                        <div className={styles.actions}>
                          <Link href={`/stories/${encodeURIComponent(st.id)}`}>
                            <Button type="button" size="sm" variant="secondary">View</Button>
                          </Link>
                          <Button type="button" size="sm" variant="ghost" loading={busyId === st.id} onClick={() => void quickHighlight(st)}>
                            {tr('home.addToHighlight')}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )
          ) : items.length === 0 ? (
            <EmptyState variant="empty" title={tr('archivePage.emptyTitle')} description={tr('archivePage.emptyDesc')} />
          ) : (
            <>
              <div className={styles.grid}>
                {items.map((post) => {
                  const first = post.media[0];
                  return (
                    <article key={post.id} className={styles.card}>
                      <div className={styles.thumbWrap}>
                        {first?.url && (
                          first.contentType.startsWith('video/') || post.kind === 'REEL'
                            ? <video src={first.url} className={styles.thumb} muted playsInline />
                            : <img src={first.url} alt={first.altText ?? post.caption ?? 'Archived post'} className={styles.thumb} loading="lazy" />
                        )}
                      </div>
                      <div className={styles.cardBody}>
                        <p className={styles.caption}>{post.caption || (post.kind === 'REEL' ? 'Reel' : 'Post')}</p>
                        <span className={styles.meta}>{post.archivedAt ? new Date(post.archivedAt).toLocaleDateString() : new Date(post.createdAt).toLocaleDateString()}</span>
                        <div className={styles.actions}>
                          <Button type="button" size="sm" variant="secondary" loading={busyId === post.id} onClick={() => void handleRestore(post)}>
                            {tr('archivePage.restore')}
                          </Button>
                          <Button type="button" size="sm" variant="danger" disabled={busyId === post.id} onClick={() => setDeleteTarget(post)}>
                            {tr('archivePage.deleteBtn')}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              {nextCursor && (
                <div style={{ textAlign: 'center', marginTop: 20 }}>
                  <Button type="button" variant="secondary" onClick={() => void loadPosts(nextCursor)}>Load more</Button>
                </div>
              )}
            </>
          )}

          <Modal open={Boolean(deleteTarget)} onClose={() => setDeleteTarget(null)} title={tr('profileV2.deleteAction')} size="sm">
            <p style={{ margin: '0 0 16px', color: 'var(--muted)' }}>{tr('profileV2.deletePostConfirm')}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>{tr('profileV2.cancel')}</Button>
              <Button type="button" variant="danger" size="sm" loading={Boolean(busyId)} onClick={() => void confirmDelete()}>{tr('archivePage.deleteBtn')}</Button>
            </div>
          </Modal>
        </div>
      )}
    </AppShell>
  );
}
