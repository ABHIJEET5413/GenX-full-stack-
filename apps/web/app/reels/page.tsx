'use client';

import Link from 'next/link';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { Badge, Button, Card, Modal, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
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
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const [audioTrack, setAudioTrack] = useState('');
  const [uploading, setUploading] = useState(false);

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

  const uploadReel = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) { addToast('error', 'Choose an MP4 video for your Reel.'); return; }
    setUploading(true);
    try {
      const { mediaId } = await socialApi.uploadMedia(file);
      await socialApi.createReel({
        mediaId,
        durationMs: 15_000,
        ...(caption.trim() ? { caption: caption.trim() } : {}),
        ...(audioTrack.trim() ? { audioTrack: audioTrack.trim() } : {}),
      });
      addToast('success', 'Reel published.');
      setOpen(false);
      setFile(null);
      setCaption('');
      setAudioTrack('');
      await load();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setUploading(false);
    }
  };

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
                      <Button type="button" size="sm" variant="secondary" onClick={() => void socialApi.save(reel.id).then(() => addToast('success', 'Saved Reel'))}>
                        ▱ Save
                      </Button>
                      <Link href={`/post/${reel.id}`} style={{ alignSelf: 'center', fontSize: '0.85rem' }}>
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

        <Modal open={open} onClose={() => setOpen(false)} title="Upload a Reel">
          <form className={styles.form} onSubmit={uploadReel}>
            <label>
              <span>Video (MP4)</span>
              <input type="file" accept="video/mp4" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} />
            </label>
            <input className={styles.input} value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={2200} placeholder="Caption with #hashtags…" />
            <input className={styles.input} value={audioTrack} onChange={(e) => setAudioTrack(e.target.value)} maxLength={120} placeholder="Audio track (optional)" />
            <Button type="submit" loading={uploading}>Publish Reel</Button>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
