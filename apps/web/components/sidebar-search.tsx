'use client';

import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import { useAuth, useLocale } from './app-providers';
import {
  addRecentSearch,
  clearRecentSearches,
  loadRecentSearches,
  removeRecentSearch,
  type RecentSearchEntry,
} from '../lib/recent-searches';
import { socialApi, type SearchHashtagResult, type SearchUserResult } from '../lib/social-api';
import { SidebarSearchDropdown, type SidebarDropdownItem } from './sidebar-search-dropdown';
import styles from './app-shell.module.css';

const effectiveTermLength = (value: string): number => {
  const trimmed = value.trim();
  const stripped = trimmed.startsWith('@') || trimmed.startsWith('#') ? trimmed.slice(1).trim() : trimmed;
  return stripped.length;
};

export function SidebarSearch() {
  const router = useRouter();
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<SearchUserResult[]>([]);
  const [hashtags, setHashtags] = useState<SearchHashtagResult[]>([]);
  const [recents, setRecents] = useState<RecentSearchEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const formRef = useRef<HTMLFormElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isAuthenticated = authStatus === 'authenticated' && user !== null;
  const isAnonymous = user?.accountType === 'ANONYMOUS';
  const trimmed = query.trim();
  const isSearchMode = effectiveTermLength(trimmed) >= 2;

  useEffect(() => {
    setRecents(loadRecentSearches());
  }, []);

  const placeCandidate =
    isSearchMode && !trimmed.startsWith('@') && !trimmed.startsWith('#') ? trimmed : null;

  const items = useMemo<SidebarDropdownItem[]>(() => {
    if (!isSearchMode) {
      return recents.map((entry) => ({
        kind: 'RECENT',
        key: `r-${entry.id}`,
        href: entry.href,
        recent: entry,
      }));
    }
    const list: SidebarDropdownItem[] = [];
    for (const u of users.slice(0, 5)) {
      list.push({
        kind: 'USER',
        key: `u-${u.id}`,
        href: `/u/${encodeURIComponent(u.username || u.id)}`,
        user: u,
      });
    }
    for (const h of hashtags.slice(0, 3)) {
      list.push({
        kind: 'HASHTAG',
        key: `h-${h.tag}`,
        href: `/explore/tags/${encodeURIComponent(h.tag)}`,
        hashtag: h,
      });
    }
    if (placeCandidate) {
      list.push({
        kind: 'PLACE',
        key: `p-${placeCandidate.toLowerCase()}`,
        href: `/explore/locations/${encodeURIComponent(placeCandidate)}`,
        placeName: placeCandidate,
      });
    }
    return list;
  }, [isSearchMode, recents, users, hashtags, placeCandidate]);

  useEffect(() => {
    if (!isAuthenticated || !isSearchMode) {
      abortRef.current?.abort();
      setUsers([]);
      setHashtags([]);
      setActiveIndex(-1);
      return;
    }

    const timer = setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      void socialApi
        .autocomplete(trimmed, 'ALL', 8, { signal: controller.signal })
        .then((res) => {
          if (controller.signal.aborted) return;
          setUsers(isAnonymous ? [] : (res.users ?? []).slice(0, 5));
          setHashtags((res.hashtags ?? []).slice(0, 3));
          setOpen(true);
          setActiveIndex(-1);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setUsers([]);
          setHashtags([]);
          setOpen(Boolean(placeCandidate));
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [trimmed, isSearchMode, isAuthenticated, isAnonymous, placeCandidate]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const recordAndNavigate = (item: SidebarDropdownItem) => {
    if (item.kind === 'USER') {
      setRecents(
        addRecentSearch({
          id: `user:${item.user.username || item.user.id}`,
          kind: 'USER',
          label: `@${item.user.username}`,
          href: item.href,
          ...(item.user.name ? { subtitle: item.user.name } : {}),
          ...(item.user.avatarUrl ? { avatarUrl: item.user.avatarUrl } : {}),
        }),
      );
    } else if (item.kind === 'HASHTAG') {
      setRecents(
        addRecentSearch({
          id: `tag:${item.hashtag.tag.toLowerCase()}`,
          kind: 'HASHTAG',
          label: `#${item.hashtag.tag}`,
          href: item.href,
        }),
      );
    } else if (item.kind === 'PLACE') {
      setRecents(
        addRecentSearch({
          id: `place:${item.placeName.toLowerCase()}`,
          kind: 'PLACE',
          label: item.placeName,
          subtitle: tr('search.suggestionsPlaces'),
          href: item.href,
        }),
      );
    } else {
      setRecents(addRecentSearch(item.recent));
    }
    setOpen(false);
    setActiveIndex(-1);
    router.push(item.href);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) return;
    const href = `/search?q=${encodeURIComponent(trimmed)}`;
    setRecents(addRecentSearch({ id: `q:${trimmed.toLowerCase()}`, kind: 'QUERY', label: trimmed, href }));
    setOpen(false);
    setActiveIndex(-1);
    router.push(href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (!open || items.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1 < items.length ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : items.length - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      const target = items[activeIndex];
      if (target) {
        event.preventDefault();
        recordAndNavigate(target);
      }
    }
  };

  return (
    <form ref={formRef} className={styles.searchForm} onSubmit={onSubmit}>
      <div className={styles.searchInputWrap}>
        <input
          role="combobox"
          aria-label={tr('search.placeholder')}
          aria-expanded={open}
          aria-controls="sidebar-search-listbox"
          aria-activedescendant={activeIndex >= 0 && items[activeIndex] ? `sb-opt-${items[activeIndex].key}` : undefined}
          className={styles.searchInput}
          placeholder={tr('search.sidebarPlaceholder')}
          value={query}
          onFocus={() => {
            setRecents(loadRecentSearches());
            setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        {query.length > 0 && (
          <button
            type="button"
            className={styles.searchInputClear}
            aria-label={tr('search.clearAll')}
            onClick={() => {
              setQuery('');
              setUsers([]);
              setHashtags([]);
              setRecents(loadRecentSearches());
              setOpen(true);
            }}
          >
            <X size={13} strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>

      {open && (
        <SidebarSearchDropdown
          isSearchMode={isSearchMode}
          items={items}
          activeIndex={activeIndex}
          onHoverIndex={setActiveIndex}
          onSelect={recordAndNavigate}
          onRemoveRecent={(id) => setRecents(removeRecentSearch(id))}
          onClearAllRecents={() => {
            clearRecentSearches();
            setRecents([]);
          }}
        />
      )}
    </form>
  );
}
