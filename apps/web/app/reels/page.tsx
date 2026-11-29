'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Badge, Button, Card, Modal, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { CONTENT_PUBLISHED_EVENT, PostComposer } from '../../components/post-composer';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type ReelSummary } from '../../lib/social-api';
import styles from './reels.module.css';

export default function ReelsPage() {
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const isAnonymous = user?.accountType === 'ANONYMOUS';
  const [reels, setReels] = useState<ReelSummary[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const load = async (cursor?: string) => {
    if (authStatus !== 'authenticated') return;
    if (!cursor) setLoading(true);
    setError('');
    try {
      const page = await socialApi.listReels(cursor, 10);
      setReels((prev) => (cursor ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [authStatus]);

  useEffect(() => {
    const onPublished = (event: Event) => {
      const detail = (event as CustomEvent<{ kind?: string; scheduled?: boolean }>).detail;
      if (detail?.kind === 'REEL' && !detail.scheduled) {
        void load();
      }
    };
    window.addEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
    return () => window.removeEventListener(CONTENT_PUBLISHED_EVENT, onPublished);
  }, [authStatus]);

  return (
    <AppShell>
      <div className={styles.wrap}>
        <div className={styles.topBar}>
          <div>
            <Badge variant="accent">Vertical Video</Badge>
            <h1 style={{ margin: '6px 0 0' }}>Reels</h1>
          </div>
          {!isAnonymous && <Button type="button" onClick={() => setOpen(true)}>+ Post Reel</Button>}
        </div>

        {loading && (
          <Card variant="flat" padding={28}>
            <Spinner size="md" />
          </Card>
        )}

        {error && (
          <Card variant="flat" padding={28}>
            <p role="alert">{error}</p>
            <Button type="button" onClick={() => void load()}>Retry</Button>
          </Card>
        )}

        {!loading && !error && reels.length === 0 && (
          <Card variant="flat" padding={28}>
            <p>No Reels yet. Be the first to drop a Reel!</p>
          </Card>
        )}

        <div className={styles.snapDeck} aria-label="Vertical reels feed">
          {reels.map((reel) => {
            const media = reel.media[0];
            return (
              <article key={reel.id} className={styles.reelCard}>
                <div className={styles.videoFrame}>
                  {media?.url ? (
                    <video
                      className={styles.video}
                      src={media.url}
                      controls
                      playsInline
                      loop
                      onPlay={() => {
                        if (!isAnonymous) void socialApi.viewReel(reel.id, 3000).catch(() => undefined);
                      }}
                    />
                  ) : (
                    <span>Video ready on object storage</span>
                  )}
                </div>
                <div className={styles.sideInfo}>
                  {reel.authorId && !isAnonymous ? (
                    <Link href={`/u/${reel.authorId}`}>@{reel.authorId.slice(0, 8)}</Link>
                  ) : (
                    <strong>{reel.author?.name ?? tr('guest.anonymousAuthor')}</strong>
                  )}
                  <p>{reel.caption || 'GenX Reel'}</p>
                  {reel.audioTrack && <Badge variant="default">♪ {reel.audioTrack}</Badge>}
                  <small>{new Date(reel.createdAt).toLocaleString()}</small>
                  {isAnonymous ? (
                    <Link href="/complete-account" style={{ fontSize: '0.82rem', color: 'var(--accent)' }}>
                      🔒 {tr('guest.lockedPrompt')}
                    </Link>
                  ) : (
                    <div className={styles.actions}>
                      <Button type="button" size="sm" variant="secondary" onClick={() => void socialApi.like(reel.id).then(() => addToast('success', 'Liked Reel'))}>
                        ♥ Like
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={(savedIds[reel.id] ?? reel.isSavedByMe) ? 'primary' : 'secondary'}
                        onClick={() => {
                          const currentlySaved = Boolean(savedIds[reel.id] ?? reel.isSavedByMe);
                          const next = !currentlySaved;
                          setSavedIds((prev) => ({ ...prev, [reel.id]: next }));
                          void (next ? socialApi.savePost(reel.id) : socialApi.unsavePost(reel.id))
                            .then(() => addToast('success', next ? 'Saved Reel' : 'Removed from saved'))
                            .catch((err) => {
                              setSavedIds((prev) => ({ ...prev, [reel.id]: currentlySaved }));
                              addToast('error', formatApiError(err));
                            });
                        }}
                      >
                        {(savedIds[reel.id] ?? reel.isSavedByMe) ? '🔖 Saved' : '▱ Save'}
                      </Button>
                      <Link href={`/p/${reel.id}`} scroll={false} style={{ alignSelf: 'center', fontSize: '0.85rem' }}>
                        Comments →
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {nextCursor && (
          <Button type="button" variant="secondary" onClick={() => void load(nextCursor)}>
            Load more Reels
          </Button>
        )}

        <Modal open={open} onClose={() => setOpen(false)} title={tr('upload.reelTitle')} variant="sheet">
          <PostComposer
            mode="REEL"
            onPublished={({ scheduled }) => {
              addToast('success', scheduled ? tr('upload.scheduledSuccess') : tr('upload.reelSuccess'));
              setOpen(false);
            }}
          />
        </Modal>
      </div>
    </AppShell>
  );
}
