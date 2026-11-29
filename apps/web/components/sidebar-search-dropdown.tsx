'use client';

import { Hash, MapPin, Search, UserRound, X } from 'lucide-react';
import type { RecentSearchEntry } from '../lib/recent-searches';
import type { SearchHashtagResult, SearchUserResult } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from './app-shell.module.css';

export type SidebarDropdownItem =
  | { kind: 'RECENT'; key: string; href: string; recent: RecentSearchEntry }
  | { kind: 'USER'; key: string; href: string; user: SearchUserResult }
  | { kind: 'HASHTAG'; key: string; href: string; hashtag: SearchHashtagResult }
  | { kind: 'PLACE'; key: string; href: string; placeName: string };

interface SidebarSearchDropdownProps {
  isSearchMode: boolean;
  items: SidebarDropdownItem[];
  activeIndex: number;
  onHoverIndex: (idx: number) => void;
  onSelect: (item: SidebarDropdownItem) => void;
  onRemoveRecent: (id: string) => void;
  onClearAllRecents: () => void;
}

export function SidebarSearchDropdown({
  isSearchMode,
  items,
  activeIndex,
  onHoverIndex,
  onSelect,
  onRemoveRecent,
  onClearAllRecents,
}: SidebarSearchDropdownProps) {
  const { tr } = useLocale();
  const userItems = items.filter((item): item is Extract<SidebarDropdownItem, { kind: 'USER' }> => item.kind === 'USER');
  const tagItems = items.filter((item): item is Extract<SidebarDropdownItem, { kind: 'HASHTAG' }> => item.kind === 'HASHTAG');
  const placeItems = items.filter((item): item is Extract<SidebarDropdownItem, { kind: 'PLACE' }> => item.kind === 'PLACE');
  const recentItems = items.filter((item): item is Extract<SidebarDropdownItem, { kind: 'RECENT' }> => item.kind === 'RECENT');

  return (
    <ul id="sidebar-search-listbox" className={styles.searchDropdown} role="listbox" aria-label={tr('search.subtitle')}>
      {!isSearchMode && (
        <>
          <li className={styles.searchRecentHeader} role="presentation">
            <span>{tr('search.recentHeading')}</span>
            {recentItems.length > 0 && (
              <button type="button" className={styles.searchClearAllBtn} onClick={onClearAllRecents}>
                {tr('search.clearAll')}
              </button>
            )}
          </li>
          {recentItems.length === 0 ? (
            <li className={styles.searchEmptyRecent} role="presentation">
              {tr('search.noRecentSearches')}
            </li>
          ) : (
            recentItems.map((item) => {
              const flatIdx = items.indexOf(item);
              const selected = flatIdx === activeIndex;
              const icon =
                item.recent.kind === 'HASHTAG' ? <Hash size={13} strokeWidth={2} />
                  : item.recent.kind === 'PLACE' ? <MapPin size={13} strokeWidth={2} />
                  : item.recent.kind === 'USER' ? <UserRound size={13} strokeWidth={2} />
                  : <Search size={13} strokeWidth={2} />;
              return (
                <li key={item.key} id={`sb-opt-${item.key}`} role="option" aria-selected={selected} className={styles.searchOptionRow}>
                  <a
                    href={item.href}
                    className={`${styles.searchRowLink} ${selected ? styles.searchOptionActive : ''}`}
                    onMouseEnter={() => onHoverIndex(flatIdx)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelect(item);
                    }}
                  >
                    <span className={styles.searchIconBadge} aria-hidden="true">{icon}</span>
                    <span className={styles.searchOptText}>
                      <strong>{item.recent.label}</strong>
                      {item.recent.subtitle && <span className={styles.searchOptSub}>{item.recent.subtitle}</span>}
                    </span>
                  </a>
                  <button
                    type="button"
                    className={styles.searchRemoveBtn}
                    aria-label={tr('search.removeRecent')}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveRecent(item.recent.id);
                    }}
                  >
                    <X size={13} strokeWidth={1.8} aria-hidden="true" />
                  </button>
                </li>
              );
            })
          )}
        </>
      )}

      {isSearchMode && userItems.length > 0 && (
        <li className={styles.searchSectionLabel} role="presentation">{tr('search.suggestionsUsers')}</li>
      )}
      {userItems.map((item) => {
        const flatIdx = items.indexOf(item);
        const selected = flatIdx === activeIndex;
        return (
          <li key={item.key} id={`sb-opt-${item.key}`} role="option" aria-selected={selected}>
            <a
              href={item.href}
              className={selected ? styles.searchOptionActive : undefined}
              onMouseEnter={() => onHoverIndex(flatIdx)}
              onClick={(e) => {
                e.preventDefault();
                onSelect(item);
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

      {isSearchMode && tagItems.length > 0 && (
        <li className={styles.searchSectionLabel} role="presentation">{tr('search.suggestionsHashtags')}</li>
      )}
      {tagItems.map((item) => {
        const flatIdx = items.indexOf(item);
        const selected = flatIdx === activeIndex;
        const countLabel = (
          item.hashtag.postCount === 1 ? tr('search.postsCountSingle') : tr('search.postsCountPlural')
        ).replace('{count}', String(item.hashtag.postCount));
        return (
          <li key={item.key} id={`sb-opt-${item.key}`} role="option" aria-selected={selected}>
            <a
              href={item.href}
              className={selected ? styles.searchOptionActive : undefined}
              onMouseEnter={() => onHoverIndex(flatIdx)}
              onClick={(e) => {
                e.preventDefault();
                onSelect(item);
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

      {isSearchMode && placeItems.length > 0 && (
        <li className={styles.searchSectionLabel} role="presentation">{tr('search.suggestionsPlaces')}</li>
      )}
      {placeItems.map((item) => {
        const flatIdx = items.indexOf(item);
        const selected = flatIdx === activeIndex;
        return (
          <li key={item.key} id={`sb-opt-${item.key}`} role="option" aria-selected={selected}>
            <a
              href={item.href}
              className={selected ? styles.searchOptionActive : undefined}
              onMouseEnter={() => onHoverIndex(flatIdx)}
              onClick={(e) => {
                e.preventDefault();
                onSelect(item);
              }}
            >
              <span className={styles.searchOptText}>
                <strong>{item.placeName}</strong>
                <span className={styles.searchOptSub}>{tr('search.placeSubtitle')}</span>
              </span>
              <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
