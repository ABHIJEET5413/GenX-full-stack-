'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BadgeCheck, Users } from 'lucide-react';
import { Avatar, Button, EmptyState, Skeleton } from '@genx/ui-kit';
import { useAuth, useLocale } from '../../../components/app-providers';
import { AppShell } from '../../../components/app-shell';
import { FollowButton } from '../../../components/follow-button';
import { socialApi, type NearbyUserItem, type SearchUserResult } from '../../../lib/social-api';
import styles from '../../../components/explore/explore-subpages.module.css';

interface SuggestedPerson {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
  verifiedBadge: boolean;
  isFollowing: boolean;
  followStatus: 'NONE' | 'PENDING' | 'FOLLOWING';
  followsMe: boolean;
  isPrivate: boolean;
  subtitle: string;
}

function mapNearby(item: NearbyUserItem, subtitle: string): SuggestedPerson {
  return {
    id: item.id,
    username: item.username,
    name: item.name,
    avatarUrl: item.avatarUrl,
    verifiedBadge: item.verifiedBadge,
    isFollowing: item.isFollowing,
    followStatus: item.followStatus ?? (item.isFollowing ? 'FOLLOWING' : 'NONE'),
    followsMe: Boolean(item.followsMe),
    isPrivate: Boolean(item.targetIsPrivate ?? item.isPrivate),
    subtitle,
  };
}

function mapUser(item: SearchUserResult, fallback: string): SuggestedPerson {
  return {
    id: item.id,
    username: item.username,
    name: item.name || item.username,
    avatarUrl: item.avatarUrl,
    verifiedBadge: item.verifiedBadge,
    isFollowing: item.isFollowing,
    followStatus: item.followStatus ?? (item.isFollowing ? 'FOLLOWING' : 'NONE'),
    followsMe: Boolean(item.followsMe),
    isPrivate: Boolean(item.targetIsPrivate ?? item.isPrivate),
    subtitle: item.name || fallback,
  };
}

export default function SuggestedPeoplePage() {
  const { user, authStatus } = useAuth();
  const { tr } = useLocale();
  const [people, setPeople] = useState<SuggestedPerson[]>([]);
  const [filterText, setFilterText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authStatus === 'loading') return;
    if (authStatus === 'unauthenticated' || user?.accountType === 'ANONYMOUS') {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const [autoRes, nearbyRes] = await Promise.allSettled([
        socialApi.autocomplete('a', 'USERS', 20),
        socialApi.exploreNearby(30),
      ]);
      if (cancelled) return;

      const byId = new Map<string, SuggestedPerson>();
      if (nearbyRes.status === 'fulfilled' && nearbyRes.value.items) {
        for (const item of nearbyRes.value.items) {
          if (item.id !== user?.id) {
            const sub =
              item.mutualCount > 0
                ? item.mutualCount === 1
                  ? tr('explore.nearbyMutualsSingle', { count: 1 })
                  : tr('explore.nearbyMutualsPlural', { count: item.mutualCount })
                : item.name || `@${item.username}`;
            byId.set(item.id, mapNearby(item, sub));
          }
        }
      }
      if (autoRes.status === 'fulfilled' && autoRes.value.users) {
        for (const item of autoRes.value.users) {
          if (item.id !== user?.id && !byId.has(item.id)) {
            byId.set(item.id, mapUser(item, tr('home.suggestedForYou')));
          }
        }
      }
      setPeople(Array.from(byId.values()));
      setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [authStatus, user, tr]);

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return people;
    return people.filter(
      (p) => p.username.toLowerCase().includes(q) || p.name.toLowerCase().includes(q),
    );
  }, [people, filterText]);

  return (
    <AppShell>
      <div className={styles.container}>
        <Link href="/explore" className={styles.backLink}>
          <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
          <span>{tr('explore.backToExplore')}</span>
        </Link>

        <header className={styles.hero}>
          <span className={styles.emblem} aria-hidden="true">
            <Users size={26} strokeWidth={1.8} />
          </span>
          <div className={styles.heroMeta}>
            <h1 className={styles.heroTitle}>{tr('explore.suggestedPeopleTitle')}</h1>
            <p className={styles.heroSub}>{tr('explore.suggestedPeopleSubtitle')}</p>
          </div>
        </header>

        <div className={styles.filterRow}>
          <input
            type="search"
            aria-label={tr('search.placeholder')}
            placeholder={tr('search.placeholder')}
            className={styles.filterInput}
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
        </div>

        {authStatus === 'unauthenticated' && !loading ? (
          <EmptyState
            title={tr('explore.suggestedPeopleTitle')}
            description={tr('explore.signInPrompt')}
            secondaryAction={<Link href="/login"><Button size="sm">{tr('auth.signIn')}</Button></Link>}
          />
        ) : loading ? (
          <div className={styles.peopleList} aria-busy="true">
            {Array.from({ length: 6 }, (_, idx) => (
              <Skeleton key={idx} height={66} radius={14} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Users size={26} strokeWidth={1.6} />}
            title={tr('explore.suggestedPeopleTitle')}
            description={tr('explore.nearbyEmpty')}
          />
        ) : (
          <div className={styles.peopleList}>
            {filtered.map((person) => (
              <div key={person.id} className={styles.personCard}>
                <Link href={`/u/${encodeURIComponent(person.username)}`} className={styles.personLink}>
                  <Avatar
                    size="md"
                    name={person.name}
                    {...(person.avatarUrl ? { src: person.avatarUrl } : {})}
                  />
                  <div className={styles.personMeta}>
                    <span className={styles.personNameRow}>
                      @{person.username}
                      {person.verifiedBadge && <BadgeCheck size={14} style={{ color: 'var(--accent)' }} />}
                    </span>
                    <span className={styles.personSub}>{person.subtitle}</span>
                  </div>
                </Link>
                <FollowButton
                  targetUserId={person.id}
                  targetUsername={person.username}
                  initialState={person.followStatus}
                  followsMe={person.followsMe}
                  targetIsPrivate={person.isPrivate}
                  size="sm"
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
