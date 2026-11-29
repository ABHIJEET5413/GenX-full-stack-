'use client';

import Link from 'next/link';
import { Hash, MapPin, Search as SearchIcon, UserRound, X } from 'lucide-react';
import { Button, Card, EmptyState } from '@genx/ui-kit';
import { useLocale } from './app-providers';
import type { RecentSearchEntry } from '../lib/recent-searches';
import styles from '../app/search/search.module.css';

interface SearchRecentsCardProps {
  recents: RecentSearchEntry[];
  onSelect: (entry: RecentSearchEntry) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function SearchRecentsCard({
  recents,
  onSelect,
  onRemove,
  onClearAll,
}: SearchRecentsCardProps) {
  const { tr } = useLocale();

  return (
    <Card variant="flat" padding={18} className={styles.recentCard}>
      <div className={styles.sectionHeader}>
        <h2>{tr('search.recentHeading')}</h2>
        {recents.length > 0 && (
          <Button type="button" size="sm" variant="ghost" onClick={onClearAll}>
            {tr('search.clearAll')}
          </Button>
        )}
      </div>
      {recents.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={24} strokeWidth={1.6} />}
          title={tr('search.noRecentSearches')}
          description={tr('search.emptyPrompt')}
        />
      ) : (
        <div className={styles.list}>
          {recents.map((item) => {
            const icon =
              item.kind === 'HASHTAG' ? <Hash size={16} />
                : item.kind === 'PLACE' ? <MapPin size={16} />
                : item.kind === 'USER' ? <UserRound size={16} />
                : <SearchIcon size={16} />;
            return (
              <div key={item.id} className={styles.recentRow}>
                <Link href={item.href} className={styles.recentLink} onClick={() => onSelect(item)}>
                  <span className={styles.recentIcon} aria-hidden="true">{icon}</span>
                  <span className={styles.metaCol}>
                    <strong>{item.label}</strong>
                    {item.subtitle && <span className={styles.subText}>{item.subtitle}</span>}
                  </span>
                </Link>
                <button
                  type="button"
                  className={styles.recentRemoveBtn}
                  aria-label={tr('search.removeRecent')}
                  onClick={() => onRemove(item.id)}
                >
                  <X size={15} strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
