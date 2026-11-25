'use client';

import Link from 'next/link';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Badge, Button, Card, Spinner } from '@genx/ui-kit';
import { AppShell } from '../../components/app-shell';
import { formatApiError } from '../../lib/error-messages';
import { socialApi, type SearchDoc, type SearchType } from '../../lib/social-api';
import styles from './search.module.css';

const TYPES: readonly SearchType[] = ['ALL', 'USERS', 'HASHTAGS', 'POSTS'];

function SearchContent() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [type, setType] = useState<SearchType>('ALL');
  const [autoItems, setAutoItems] = useState<SearchDoc[]>([]);
  const [results, setResults] = useState<SearchDoc[]>([]);
  const [nextCursor, setNextCursor] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const runSearch = async (q: string, activeType: SearchType, cursor?: string) => {
    if (!q.trim()) { setResults([]); return; }
    if (!cursor) setLoading(true);
    setError('');
    try {
      const page = await socialApi.search(q.trim(), activeType, cursor, 20);
      setResults((prev) => (cursor ? [...prev, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = params.get('q');
    if (initial) {
      setQuery(initial);
      void runSearch(initial, type);
    }
  }, [params, type]);

  useEffect(() => {
    const q = query.trim();
    if (!q) { setAutoItems([]); return; }
    const timer = setTimeout(() => {
      void socialApi.autocomplete(q, type, 6).then((r) => setAutoItems(r.items)).catch(() => setAutoItems([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [query, type]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runSearch(query, type);
  };

  const linkFor = (doc: SearchDoc): string => {
    if (doc.type === 'USER') return `/u/${doc.entityId}`;
    if (doc.type === 'HASHTAG') return `/explore?topic=${encodeURIComponent(doc.entityId)}`;
    return `/post/${doc.entityId}`;
  };

  return (
    <div className={styles.wrap}>
      <div>
        <Badge variant="accent">Autocomplete &amp; Full-Text Search</Badge>
        <h1 style={{ margin: '6px 0 0' }}>Search GenX</h1>
      </div>

      <form className={styles.bar} onSubmit={onSubmit}>
        <input
          aria-label="Search query"
          className={styles.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people, #hashtags, posts, reels…"
        />
        <Button type="submit" loading={loading}>Search</Button>
      </form>

      <div className={styles.tabs} role="tablist" aria-label="Search categories">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            className={`${styles.tab} ${type === t ? styles.tabActive : ''}`}
            onClick={() => { setType(t); if (query.trim()) void runSearch(query, t); }}
          >
            {t}
          </button>
        ))}
      </div>

      {autoItems.length > 0 && (
        <Card variant="glass" padding={14}>
          <small style={{ color: 'var(--muted)' }}>Instant suggestions</small>
          <div className={styles.list} style={{ marginTop: 8 }}>
            {autoItems.map((doc) => (
              <Link key={doc.id} href={linkFor(doc)} className={styles.row} style={{ color: 'var(--ink)', textDecoration: 'none' }}>
                <span>{doc.title}</span>
                <Badge variant="default">{doc.type}</Badge>
              </Link>
            ))}
          </div>
        </Card>
      )}

      {error && (
        <Card variant="flat" padding={20}>
          <p role="alert">{error}</p>
        </Card>
      )}

      <div className={styles.list}>
        {results.map((doc) => (
          <Card key={doc.id} variant="flat" padding={16} className={styles.row}>
            <div>
              <strong>{doc.title}</strong>
              {doc.subtitle && <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--muted)' }}>{doc.subtitle}</p>}
            </div>
            <Link href={linkFor(doc)} style={{ color: 'var(--accent)', fontWeight: 600 }}>Open →</Link>
          </Card>
        ))}
      </div>

      {nextCursor && (
        <Button type="button" variant="secondary" onClick={() => void runSearch(query, type, nextCursor)}>
          Load more results
        </Button>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppShell>
      <Suspense fallback={<Spinner size="md" />}>
        <SearchContent />
      </Suspense>
    </AppShell>
  );
}
