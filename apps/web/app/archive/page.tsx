'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button, Modal, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell, LockedFeatureNotice } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type ProfileGridPostItem } from '../../lib/social-api';
import styles from './archive.module.css';

export default function ArchivePage() {
  const { authStatus, user } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [items, setItems] = useState<ProfileGridPostItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ProfileGridPostItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (cursor?: string) => {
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

  useEffect(() => {
    void load();
  }, [load]);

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

          {loading ? (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <Spinner size="md" />
            </div>
          ) : error ? (
            <div className={styles.emptyCard}>
              <p>{error}</p>
              <Button type="button" size="sm" onClick={() => void load()}>
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <div className={styles.emptyCard}>
              <h2 style={{ margin: '0 0 8px' }}>{tr('archivePage.emptyTitle')}</h2>
              <p className={styles.subtitle}>{tr('archivePage.emptyDesc')}</p>
            </div>
          ) : (
            <>
              <div className={styles.grid}>
                {items.map((post) => {
                  const first = post.media[0];
                  return (
                    <article key={post.id} className={styles.card}>
                      <div className={styles.thumbWrap}>
                        {first?.url ? (
                          first.contentType.startsWith('video/') || post.kind === 'REEL' ? (
                            <video src={first.url} className={styles.thumb} muted playsInline />
                          ) : (
                            <img src={first.url} alt={first.altText ?? post.caption ?? 'Archived post'} className={styles.thumb} loading="lazy" />
                          )
                        ) : null}
                      </div>
                      <div className={styles.cardBody}>
                        <p className={styles.caption}>{post.caption || (post.kind === 'REEL' ? 'Reel' : 'Post')}</p>
                        <span className={styles.meta}>
                          {post.archivedAt ? new Date(post.archivedAt).toLocaleDateString() : new Date(post.createdAt).toLocaleDateString()}
                        </span>
                        <div className={styles.actions}>
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            loading={busyId === post.id}
                            onClick={() => void handleRestore(post)}
                          >
                            {tr('archivePage.restore')}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            disabled={busyId === post.id}
                            onClick={() => setDeleteTarget(post)}
                          >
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
                  <Button type="button" variant="secondary" onClick={() => void load(nextCursor)}>
                    Load more
                  </Button>
                </div>
              )}
            </>
          )}

          <Modal
            open={Boolean(deleteTarget)}
            onClose={() => setDeleteTarget(null)}
            title={tr('profileV2.deleteAction')}
            size="sm"
          >
            <p style={{ margin: '0 0 16px', color: 'var(--muted)' }}>{tr('profileV2.deletePostConfirm')}</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button type="button" variant="ghost" size="sm" onClick={() => setDeleteTarget(null)}>
                {tr('profileV2.cancel')}
              </Button>
              <Button type="button" variant="danger" size="sm" loading={Boolean(busyId)} onClick={() => void confirmDelete()}>
                {tr('archivePage.deleteBtn')}
              </Button>
            </div>
          </Modal>
        </div>
      )}
    </AppShell>
  );
}
