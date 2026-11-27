'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Badge, Button, Card, Spinner, useToast } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type FeedPost, type Profile, type TrendingHashtag } from '../../lib/social-api';
import styles from './explore.module.css';

function ExploreContent() {
  const params = useSearchParams();
  const initialTopic = params.get('topic') ?? undefined;
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const { addToast } = useToast();
  const isAnonymous = user?.accountType === 'ANONYMOUS';
  const [topic, setTopic] = useState<string | undefined>(initialTopic);
  const [tags, setTags] = useState<TrendingHashtag[]>([]);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [creators, setCreators] = useState<Profile[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (activeTopic?: string, cursor?: string) => {
    if (authStatus !== 'authenticated') return;
    if (!cursor) setLoading(true);
    setError('');
    try {
      const [explorePage, trendRes, sugRes] = await Promise.all([
        socialApi.explore(activeTopic, cursor, 18),
        cursor ? Promise.resolve({ items: tags }) : socialApi.trendingHashtags().catch(() => ({ items: [] })),
        cursor || isAnonymous ? Promise.resolve({ items: creators }) : socialApi.suggestions().catch(() => ({ items: [] })),
      ]);
      setPosts((prev) => (cursor ? [...prev, ...explorePage.items] : explorePage.items));
      setNextCursor(explorePage.nextCursor);
      if (!cursor) {
        setTags(trendRes.items);
        setCreators(isAnonymous ? [] : sugRes.items);
      }
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(topic);
  }, [topic, authStatus, isAnonymous]);

  const markAllSeen = async () => {
    if (posts.length === 0) return;
    try {
      await socialApi.markExploreSeen(posts.map((p) => p.id));
      addToast('success', 'Marked visible posts as seen — refreshing discovery.');
      await load(topic);
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div>
          <Badge variant="accent">Discovery &amp; Bloom Suppression</Badge>
          <h1 style={{ margin: '6px 0 0' }}>Explore</h1>
        </div>
        {!isAnonymous && (
          <div style={{ display: 'flex', gap: 8 }}>
            <Link href="/search" style={{ alignSelf: 'center', color: 'var(--accent)', fontWeight: 600 }}>
              Full Search →
            </Link>
            <Button type="button" variant="secondary" onClick={() => void markAllSeen()} disabled={posts.length === 0}>
              Hide seen &amp; refresh
            </Button>
          </div>
        )}
      </div>

      <div className={styles.chips} role="tablist" aria-label="Trending hashtags">
        <button type="button" className={`${styles.chip} ${!topic ? styles.chipActive : ''}`} onClick={() => setTopic(undefined)}>
          All trending
        </button>
        {tags.map((item) => (
          <button
            key={item.tag}
            type="button"
            className={`${styles.chip} ${topic === item.tag ? styles.chipActive : ''}`}
            onClick={() => setTopic(item.tag)}
          >
            #{item.tag} ({item.score})
          </button>
        ))}
      </div>

      {loading && (
        <Card variant="flat" padding={28}>
          <Spinner size="md" />
        </Card>
      )}

      {error && (
        <Card variant="flat" padding={28}>
          <p role="alert">{error}</p>
        </Card>
      )}

      {!loading && !error && posts.length === 0 && (
        <Card variant="flat" padding={28}>
          <p>Nothing new to explore for {topic ? `#${topic}` : 'this topic'} right now.</p>
        </Card>
      )}

      <section className={styles.grid} aria-label="Explore posts">
        {posts.map((post) => {
          const media = post.media[0];
          return (
            <Card key={post.id} variant="glass" padding={12} className={styles.tile}>
              {media?.url ? (
                media.contentType.startsWith('video/') ? (
                  <video className={styles.thumb} src={media.url} muted />
                ) : (
                  <img className={styles.thumb} src={media.url} alt={media.altText ?? 'Explore post'} />
                )
              ) : (
                <div className={styles.thumb} style={{ display: 'grid', placeItems: 'center' }}>GENX</div>
              )}
              <p style={{ margin: 0, fontSize: '0.88rem' }}>{post.caption || 'Media post'}</p>
              <small style={{ color: 'var(--muted)' }}>
                {isAnonymous || !post.authorId ? (post.author?.name ?? tr('guest.anonymousAuthor')) : `@${post.authorId.slice(0, 8)}`}
              </small>
              <Link href={`/post/${post.id}`} style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>
                Open post →
              </Link>
            </Card>
          );
        })}
      </section>

      {nextCursor && (
        <Button type="button" variant="secondary" onClick={() => void load(topic, nextCursor)}>
          Load more
        </Button>
      )}

      {creators.length > 0 && (
        <section>
          <h2>Suggested creators</h2>
          <div className={styles.creators}>
            {creators.map((c) => (
              <Card key={c.userId} variant="flat" padding={14}>
                <strong>{c.displayName} {c.verifiedBadge && <Badge variant="accent">✓</Badge>}</strong>
                <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{c.bio || 'GenX creator'}</p>
                <Link href={`/u/${c.userId}`} style={{ color: 'var(--accent)', fontSize: '0.82rem' }}>
                  View profile →
                </Link>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AppShell>
      <Suspense fallback={<Spinner size="md" />}>
        <ExploreContent />
      </Suspense>
    </AppShell>
  );
}
