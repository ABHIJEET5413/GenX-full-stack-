'use client';

import Link from 'next/link';
import { FormEvent, Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MapPin, X } from 'lucide-react';
import { Badge, Button, Card, Spinner } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../components/app-providers';
import { AppShell } from '../../components/app-shell';
import { SearchRecentsCard } from '../../components/search-recents-card';
import { HashtagResultCard, PostResultCard, UserResultCard } from '../../components/search-results';
import { formatApiError } from '../../lib/error-messages';
import { addRecentSearch, clearRecentSearches, loadRecentSearches, removeRecentSearch, type RecentSearchEntry } from '../../lib/recent-searches';
import { socialApi, type SearchHashtagResult, type SearchPostResult, type SearchType, type SearchUserResult } from '../../lib/social-api';
import styles from './search.module.css';

const TAB_DEFS: ReadonlyArray<{ type: SearchType; labelKey: 'search.tabAll' | 'search.tabUsers' | 'search.tabHashtags' | 'search.tabPosts' }> = [
  { type: 'ALL', labelKey: 'search.tabAll' },
  { type: 'USERS', labelKey: 'search.tabUsers' },
  { type: 'HASHTAGS', labelKey: 'search.tabHashtags' },
  { type: 'POSTS', labelKey: 'search.tabPosts' },
];

const parseSearchTypeParam = (raw: string | null): SearchType => {
  const upper = raw?.trim().toUpperCase();
  return upper === 'USERS' || upper === 'HASHTAGS' || upper === 'POSTS' ? upper : 'ALL';
};

const effectiveLength = (raw: string): number => {
  const trimmed = raw.trim();
  return (trimmed.startsWith('@') || trimmed.startsWith('#') ? trimmed.slice(1).trim() : trimmed).length;
};

const buildSearchUrl = (q: string, t: SearchType): string => {
  const p = new URLSearchParams();
  if (q.trim()) p.set('q', q.trim());
  if (t !== 'ALL') p.set('type', t.toLowerCase());
  const qs = p.toString();
  return qs ? `/search?${qs}` : '/search';
};

function SearchContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();

  const urlQ = params.get('q') ?? '';
  const urlType = parseSearchTypeParam(params.get('type'));
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  const [inputQuery, setInputQuery] = useState(urlQ);
  const [recents, setRecents] = useState<RecentSearchEntry[]>([]);
  const [users, setUsers] = useState<SearchUserResult[]>([]);
  const [hashtags, setHashtags] = useState<SearchHashtagResult[]>([]);
  const [posts, setPosts] = useState<SearchPostResult[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [guestMessage, setGuestMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [hasFetched, setHasFetched] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setRecents(loadRecentSearches());
  }, []);

  useEffect(() => {
    setInputQuery(urlQ);
  }, [urlQ]);

  const executeSearch = async (q: string, activeType: SearchType, cursor?: string) => {
    const trimmed = q.trim();
    if (!trimmed || effectiveLength(trimmed) < 2) {
      abortRef.current?.abort();
      setUsers([]);
      setHashtags([]);
      setPosts([]);
      setNextCursor(null);
      setGuestMessage('');
      setError('');
      setLoading(false);
      setHasFetched(false);
      return;
    }

    if (!cursor) abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (cursor) setLoadingMore(true);
    else setLoading(true);
    setError('');

    try {
      const res = await socialApi.search(trimmed, activeType, cursor, 20, { signal: controller.signal });
      if (controller.signal.aborted) return;

      if (cursor) {
        setUsers((prev) => [...prev, ...(res.users ?? [])]);
        setHashtags((prev) => [...prev, ...(res.hashtags ?? [])]);
        setPosts((prev) => [...prev, ...(res.posts ?? [])]);
      } else {
        setUsers(res.users ?? []);
        setHashtags(res.hashtags ?? []);
        setPosts(res.posts ?? []);
      }
      setNextCursor(res.nextCursor ?? null);
      setGuestMessage(res.message ?? '');
      setHasFetched(true);
    } catch (err) {
      if ((err instanceof Error && err.name === 'AbortError') || controller.signal.aborted) return;
      setError(formatApiError(err));
      setHasFetched(true);
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    if (authStatus !== 'authenticated') return;
    void executeSearch(urlQ, urlType);
    return () => { abortRef.current?.abort(); };
  }, [urlQ, urlType, authStatus]);

  useEffect(() => {
    const trimmed = inputQuery.trim();
    if (trimmed === urlQ.trim()) return;
    const timer = setTimeout(() => {
      router.replace(buildSearchUrl(trimmed, urlType), { scroll: false });
    }, 300);
    return () => clearTimeout(timer);
  }, [inputQuery, urlQ, urlType, router]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = inputQuery.trim();
    if (trimmed.length >= 2) {
      setRecents(addRecentSearch({ id: `q:${trimmed.toLowerCase()}`, kind: 'QUERY', label: trimmed, href: buildSearchUrl(trimmed, urlType) }));
    }
    const targetUrl = buildSearchUrl(inputQuery, urlType);
    const currentUrl = buildSearchUrl(urlQ, urlType);
    if (targetUrl !== currentUrl) {
      router.replace(targetUrl, { scroll: false });
    } else {
      void executeSearch(inputQuery, urlType);
    }
  };

  const switchTab = (nextType: SearchType) => {
    if (nextType === urlType) return;
    router.replace(buildSearchUrl(inputQuery, nextType), { scroll: false });
  };

  const selectHashtag = (tag: string) => {
    const normalized = tag.replace(/^#/, '').toLowerCase();
    const href = `/explore/tags/${encodeURIComponent(normalized)}`;
    setRecents(addRecentSearch({ id: `tag:${normalized}`, kind: 'HASHTAG', label: `#${tag}`, href }));
    router.push(href);
  };

  const activeTrimmed = urlQ.trim();
  const shortQuery = inputQuery.trim().length > 0 && effectiveLength(inputQuery) < 2;
  const totalCount = users.length + hashtags.length + posts.length;
  const showGuestUsersLock = isAnonymous && urlType === 'USERS';
  const showPlaceSuggestion = Boolean(activeTrimmed) && effectiveLength(activeTrimmed) >= 2 && urlType === 'ALL' && !activeTrimmed.startsWith('@') && !activeTrimmed.startsWith('#');

  return (
    <div className={styles.wrap}>
      <div>
        <Badge variant="accent">{tr('search.subtitle')}</Badge>
        <h1 style={{ margin: '6px 0 0' }}>{tr('search.title')}</h1>
      </div>

      <form className={styles.bar} onSubmit={onSubmit}>
        <input
          aria-label={tr('search.placeholder')}
          className={styles.input}
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder={tr('search.placeholder')}
        />
        {inputQuery && (
          <Button type="button" variant="ghost" onClick={() => setInputQuery('')}>
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        )}
        <Button type="submit" loading={loading}>{tr('search.button')}</Button>
      </form>

      <div className={styles.tabs} role="tablist" aria-label="Search categories">
        {TAB_DEFS.map((tab) => (
          <button
            key={tab.type}
            type="button"
            role="tab"
            aria-selected={urlType === tab.type}
            className={`${styles.tab} ${urlType === tab.type ? styles.tabActive : ''}`}
            onClick={() => switchTab(tab.type)}
          >
            {tr(tab.labelKey)}
          </button>
        ))}
      </div>

      {showGuestUsersLock && (
        <Card variant="flat" padding={20} className={styles.stateCard}>
          <p style={{ margin: 0 }}>{guestMessage || tr('search.guestUsersBlocked')}</p>
          <Link href="/complete-account" className={styles.guestLink}>
            {tr('guest.completeButton')} →
          </Link>
        </Card>
      )}

      {!showGuestUsersLock && shortQuery && (
        <Card variant="flat" padding={18}>
          <p className={styles.subText} style={{ margin: 0 }}>{tr('search.minCharsHint')}</p>
        </Card>
      )}

      {!showGuestUsersLock && !shortQuery && !activeTrimmed && (
        <SearchRecentsCard
          recents={recents}
          onSelect={(entry) => setRecents(addRecentSearch(entry))}
          onRemove={(id) => setRecents(removeRecentSearch(id))}
          onClearAll={() => { clearRecentSearches(); setRecents([]); }}
        />
      )}

      {loading && (
        <div className={styles.list} aria-busy="true" aria-label="Loading search results">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Spinner size="sm" />
            <span className={styles.subText}>Searching…</span>
          </div>
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
        </div>
      )}

      {!loading && error && (
        <Card variant="flat" padding={20} className={styles.stateCard}>
          <p role="alert" style={{ margin: 0, color: 'var(--error)' }}>{error}</p>
          <Button type="button" size="sm" onClick={() => void executeSearch(activeTrimmed, urlType)}>
            {tr('search.retry')}
          </Button>
        </Card>
      )}

      {!loading && showPlaceSuggestion && (
        <Link
          href={`/explore/locations/${encodeURIComponent(activeTrimmed)}`}
          className={styles.placeBanner}
          onClick={() =>
            setRecents(
              addRecentSearch({
                id: `place:${activeTrimmed.toLowerCase()}`,
                kind: 'PLACE',
                label: activeTrimmed,
                subtitle: tr('search.suggestionsPlaces'),
                href: `/explore/locations/${encodeURIComponent(activeTrimmed)}`,
              }),
            )
          }
        >
          <span className={styles.recentIcon} aria-hidden="true"><MapPin size={16} /></span>
          <span className={styles.metaCol}>
            <strong>{activeTrimmed}</strong>
            <span className={styles.subText}>{tr('search.placeSubtitle')}</span>
          </span>
          <span className={styles.openArrow} aria-hidden="true">→</span>
        </Link>
      )}

      {!loading && !error && !showGuestUsersLock && !shortQuery && activeTrimmed && hasFetched && totalCount === 0 && (
        <Card variant="flat" padding={22} className={styles.stateCard}>
          <p style={{ margin: 0 }}>{tr('search.noResults').replace('{query}', activeTrimmed)}</p>
        </Card>
      )}

      {!loading && totalCount > 0 && (
        <div className={styles.sections}>
          {users.length > 0 && !isAnonymous && (urlType === 'ALL' || urlType === 'USERS') && (
            <section className={styles.section} aria-label={tr('search.usersSection')}>
              <div className={styles.sectionHeader}>
                <h2>{tr('search.usersSection')}</h2>
                {urlType === 'ALL' && (
                  <Button type="button" size="sm" variant="ghost" onClick={() => switchTab('USERS')}>
                    View all →
                  </Button>
                )}
              </div>
              <div className={styles.list}>
                {users.map((u) => (
                  <UserResultCard
                    key={u.id}
                    user={u}
                    query={activeTrimmed}
                    canFollow={!isAnonymous && u.id !== user?.id}
                    similarLabel={tr('search.similarMatch')}
                    onFollowStateChange={(userId, nextStatus) =>
                      setUsers((prev) =>
                        prev.map((row) =>
                          row.id === userId ? { ...row, isFollowing: nextStatus === 'FOLLOWING', followStatus: nextStatus } : row,
                        ),
                      )
                    }
                  />
                ))}
              </div>
            </section>
          )}

          {hashtags.length > 0 && (urlType === 'ALL' || urlType === 'HASHTAGS') && (
            <section className={styles.section} aria-label={tr('search.hashtagsSection')}>
              <div className={styles.sectionHeader}>
                <h2>{tr('search.hashtagsSection')}</h2>
                {urlType === 'ALL' && (
                  <Button type="button" size="sm" variant="ghost" onClick={() => switchTab('HASHTAGS')}>
                    View all →
                  </Button>
                )}
              </div>
              <div className={styles.list}>
                {hashtags.map((h) => {
                  const countText = (
                    h.postCount === 1 ? tr('search.postsCountSingle') : tr('search.postsCountPlural')
                  ).replace('{count}', String(h.postCount));
                  return (
                    <HashtagResultCard
                      key={h.tag}
                      hashtag={h}
                      query={activeTrimmed}
                      countText={countText}
                      similarLabel={tr('search.similarMatch')}
                      onSelect={selectHashtag}
                    />
                  );
                })}
              </div>
            </section>
          )}

          {posts.length > 0 && (urlType === 'ALL' || urlType === 'POSTS') && (
            <section className={styles.section} aria-label={tr('search.postsSection')}>
              <div className={styles.sectionHeader}>
                <h2>{tr('search.postsSection')}</h2>
                {urlType === 'ALL' && (
                  <Button type="button" size="sm" variant="ghost" onClick={() => switchTab('POSTS')}>
                    View all →
                  </Button>
                )}
              </div>
              <div className={styles.list}>
                {posts.map((p) => (
                  <PostResultCard
                    key={p.id}
                    post={p}
                    query={activeTrimmed}
                    similarLabel={tr('search.similarMatch')}
                    noCaptionLabel={tr('search.noCaption')}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {!loading && nextCursor && (
        <Button type="button" variant="secondary" loading={loadingMore} onClick={() => void executeSearch(activeTrimmed, urlType, nextCursor)}>
          {tr('search.loadMore')}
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
