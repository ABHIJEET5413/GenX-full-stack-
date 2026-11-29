'use client';

import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import { Avatar } from '@genx/ui-kit';
import type { SearchUserResult } from '../../lib/social-types';
import { useAuth, useLocale } from '../app-providers';
import { FollowButton } from '../follow-button';
import styles from '../live-feed.module.css';

interface HomeRightRailProps {
  suggestions: SearchUserResult[];
  isAnonymous: boolean;
}

export function HomeRightRail({ suggestions, isAnonymous }: HomeRightRailProps) {
  const { user } = useAuth();
  const { tr } = useLocale();
  const avatarSrc = user?.avatarSmallUrl ?? user?.avatarUrl ?? undefined;
  const profileHref = user?.username ? `/u/${encodeURIComponent(user.username)}` : '/profile';

  return (
    <aside className={styles.rightRail} aria-label="Account and suggestions">
      {user && !isAnonymous && (
        <div className={styles.railMeRow}>
          <Link href={profileHref} className={styles.railUserLink}>
            <Avatar
              size="md"
              name={user.name || user.username || 'GenX'}
              {...(avatarSrc ? { src: avatarSrc } : {})}
            />
            <div className={styles.railUserMeta}>
              <span className={styles.railUsername}>{user.username || 'you'}</span>
              {user.name && <span className={styles.railSub}>{user.name}</span>}
            </div>
          </Link>
          <Link href="/settings" className={styles.railActionLink}>
            {tr('home.switchAccount')}
          </Link>
        </div>
      )}

      {suggestions.length > 0 && (
        <section className={styles.railSuggestions} aria-label={tr('home.suggestedForYou')}>
          <div className={styles.railHeader}>
            <span className={styles.railHeading}>{tr('home.suggestedForYou')}</span>
            <Link href="/explore/people" className={styles.railSeeAll}>
              {tr('home.seeAll')}
            </Link>
          </div>
          <ul className={styles.railList}>
            {suggestions.slice(0, 5).map((item) => (
              <li key={item.id} className={styles.railSuggestionRow}>
                <Link href={`/u/${encodeURIComponent(item.username)}`} className={styles.railUserLink}>
                  <Avatar
                    size="sm"
                    name={item.name || item.username}
                    {...(item.avatarUrl ? { src: item.avatarUrl } : {})}
                  />
                  <div className={styles.railUserMeta}>
                    <span className={styles.railUsername}>
                      {item.username}
                      {item.verifiedBadge && (
                        <BadgeCheck size={12} style={{ color: 'var(--accent)', marginLeft: 4, verticalAlign: '-1px' }} />
                      )}
                    </span>
                    <span className={styles.railSub}>{item.name || tr('home.suggestedForYou')}</span>
                  </div>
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
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className={styles.railFooter}>
        <nav aria-label="Footer links" className={styles.railFooterLinks}>
          <Link href="/design-system">{tr('home.footerAbout')}</Link>
          <span>·</span>
          <Link href="/privacy">{tr('home.footerPrivacy')}</Link>
          <span>·</span>
          <Link href="/settings">{tr('home.footerTerms')}</Link>
        </nav>
        <p className={styles.railCopy}>© {new Date().getFullYear()} GENX · DROP THE VIBE</p>
      </footer>
    </aside>
  );
}
