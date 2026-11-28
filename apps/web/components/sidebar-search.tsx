'use client';

import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useLocale } from './app-providers';
import { socialApi, type SearchHashtagResult, type SearchUserResult } from '../lib/social-api';
import styles from './app-shell.module.css';

type DropdownItem =
  | { kind: 'USER'; key: string; href: string; user: SearchUserResult }
  | { kind: 'HASHTAG'; key: string; href: string; hashtag: SearchHashtagResult };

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
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const formRef = useRef<HTMLFormElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isAuthenticated = authStatus === 'authenticated' && user !== null;
  const isAnonymous = user?.accountType === 'ANONYMOUS';

  const items = useMemo<DropdownItem[]>(() => {
    const list: DropdownItem[] = [];
    for (const u of users.slice(0, 5)) {
      list.push({ kind: 'USER', key: `u-${u.id}`, href: `/u/${u.username || u.id}`, user: u });
    }
    for (const h of hashtags.slice(0, 3)) {
      list.push({
        kind: 'HASHTAG',
        key: `h-${h.tag}`,
        href: `/search?q=${encodeURIComponent(`#${h.tag}`)}&type=posts`,
        hashtag: h,
      });
    }
    return list;
  }, [users, hashtags]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isAuthenticated || effectiveTermLength(trimmed) < 2) {
      abortRef.current?.abort();
      setUsers([]);
      setHashtags([]);
      setOpen(false);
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
          const nextUsers = isAnonymous ? [] : (res.users ?? []).slice(0, 5);
          const nextTags = (res.hashtags ?? []).slice(0, 3);
          setUsers(nextUsers);
          setHashtags(nextTags);
          setOpen(nextUsers.length > 0 || nextTags.length > 0);
          setActiveIndex(-1);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setUsers([]);
          setHashtags([]);
          setOpen(false);
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, isAuthenticated, isAnonymous]);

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

  const navigateTo = (href: string) => {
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
        navigateTo(target.href);
      }
    }
  };

  const userItems = items.filter((item): item is Extract<DropdownItem, { kind: 'USER' }> => item.kind === 'USER');
  const tagItems = items.filter((item): item is Extract<DropdownItem, { kind: 'HASHTAG' }> => item.kind === 'HASHTAG');

  return (
    <form
      ref={formRef}
      className={styles.searchForm}
      onSubmit={(e) => {
        e.preventDefault();
        if (!query.trim()) return;
        navigateTo(`/search?q=${encodeURIComponent(query.trim())}`);
      }}
    >
      <input
        role="combobox"
        aria-label={tr('search.placeholder')}
        aria-expanded={open && items.length > 0}
        aria-controls="sidebar-search-listbox"
        aria-activedescendant={activeIndex >= 0 && items[activeIndex] ? `sb-opt-${items[activeIndex].key}` : undefined}
        className={styles.searchInput}
        placeholder={tr('search.sidebarPlaceholder')}
        value={query}
        onFocus={() => { if (items.length > 0) setOpen(true); }}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
      />
      {open && items.length > 0 && (
        <ul id="sidebar-search-listbox" className={styles.searchDropdown} role="listbox" aria-label={tr('search.subtitle')}>
          {userItems.length > 0 && (
            <li className={styles.searchSectionLabel} role="presentation">
              {tr('search.suggestionsUsers')}
            </li>
          )}
          {userItems.map((item) => {
            const flatIdx = items.indexOf(item);
            const selected = flatIdx === activeIndex;
            return (
              <li
                key={item.key}
                id={`sb-opt-${item.key}`}
                role="option"
                aria-selected={selected}
              >
                <a
                  href={item.href}
                  className={selected ? styles.searchOptionActive : undefined}
                  onMouseEnter={() => setActiveIndex(flatIdx)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.href);
                  }}
                >
                  <span className={styles.searchOptText}>
                    <strong>@{item.user.username}</strong>
                    {item.user.name && <span className={styles.searchOptSub}>{item.user.name}</span>}
                  </span>
                  <small>USER</small>
                </a>
              </li>
            );
          })}
          {tagItems.length > 0 && (
            <li className={styles.searchSectionLabel} role="presentation">
              {tr('search.suggestionsHashtags')}
            </li>
          )}
          {tagItems.map((item) => {
            const flatIdx = items.indexOf(item);
            const selected = flatIdx === activeIndex;
            const countLabel = (
              item.hashtag.postCount === 1
                ? tr('search.postsCountSingle')
                : tr('search.postsCountPlural')
            ).replace('{count}', String(item.hashtag.postCount));
            return (
              <li
                key={item.key}
                id={`sb-opt-${item.key}`}
                role="option"
                aria-selected={selected}
              >
                <a
                  href={item.href}
                  className={selected ? styles.searchOptionActive : undefined}
                  onMouseEnter={() => setActiveIndex(flatIdx)}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.href);
                  }}
                >
                  <span className={styles.searchOptText}>
                    <strong>#{item.hashtag.tag}</strong>
                  </span>
                  <small>{countLabel}</small>
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </form>
  );
}
