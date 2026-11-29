'use client';

import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import { Avatar } from '@genx/ui-kit';
import type { SearchUserResult } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import { FollowButton } from '../follow-button';
import styles from '../live-feed.module.css';

interface InlineSuggestionsCardProps {
  suggestions: SearchUserResult[];
  isAnonymous: boolean;
}

export function InlineSuggestionsCard({ suggestions, isAnonymous }: InlineSuggestionsCardProps) {
  const { tr } = useLocale();
  if (suggestions.length === 0) return null;

  return (
    <section className={styles.inlineSuggestWrap} aria-label={tr('home.suggestedForYou')}>
      <div className={styles.railHeader}>
        <span className={styles.railHeading}>{tr('home.suggestedForYou')}</span>
        <Link href="/explore" className={styles.railSeeAll}>
          {tr('home.seeAll')}
        </Link>
      </div>
      <div className={styles.inlineSuggestStrip}>
        {suggestions.slice(0, 8).map((item) => (
          <div key={item.id} className={styles.inlineSuggestCard}>
            <Link href={`/u/${encodeURIComponent(item.username)}`} className={styles.inlineSuggestProfile}>
              <Avatar
                size="lg"
                name={item.name || item.username}
                {...(item.avatarUrl ? { src: item.avatarUrl } : {})}
              />
              <span className={styles.inlineSuggestHandle}>
                {item.username}
                {item.verifiedBadge && (
                  <BadgeCheck size={12} style={{ color: 'var(--accent)', marginLeft: 3, verticalAlign: '-1px' }} />
                )}
              </span>
              <span className={styles.inlineSuggestName}>{item.name || tr('home.suggestedForYou')}</span>
            </Link>
            {!isAnonymous && (
              <FollowButton
                targetUserId={item.id}
                targetUsername={item.username}
                initialState={item.followStatus ?? (item.isFollowing ? 'FOLLOWING' : 'NONE')}
                followsMe={Boolean(item.followsMe)}
                targetIsPrivate={Boolean(item.isPrivate)}
                size="sm"
              />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
