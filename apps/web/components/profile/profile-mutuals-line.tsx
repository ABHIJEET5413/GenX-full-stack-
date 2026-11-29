'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { socialApi } from '../../lib/social-api';
import type { ProfileUserListItem } from '../../lib/social-types';
import { useLocale } from '../app-providers';
import s from './profile-ext.module.css';

interface ProfileMutualsLineProps {
  username: string;
  isOwnProfile: boolean;
  canViewPosts: boolean;
}

export function ProfileMutualsLine({ username, isOwnProfile, canViewPosts }: ProfileMutualsLineProps) {
  const { tr } = useLocale();
  const [mutuals, setMutuals] = useState<ProfileUserListItem[]>([]);

  useEffect(() => {
    if (isOwnProfile || !canViewPosts || !username) {
      setMutuals([]);
      return;
    }
    let active = true;
    void socialApi
      .profileFollowers(username, undefined, undefined, 25)
      .then((res) => {
        if (!active) return;
        setMutuals(res.items.filter((u) => !u.isOwnUser && u.followStatus === 'FOLLOWING').slice(0, 8));
      })
      .catch(() => {
        if (active) setMutuals([]);
      });
    return () => {
      active = false;
    };
  }, [username, isOwnProfile, canViewPosts]);

  const first = mutuals[0];
  const second = mutuals[1];
  if (!first) return null;

  const restCount = mutuals.length - 2;
  const label =
    restCount > 0 && second
      ? tr('profileV2.followedByMany', { user1: first.username, user2: second.username, rest: restCount })
      : second
        ? tr('profileV2.followedByTwo', { user1: first.username, user2: second.username })
        : tr('profileV2.followedByOne', { user1: first.username });

  return (
    <p className={s.mutualsLine} data-testid="profile-mutuals-line">
      <Link href={`/u/${encodeURIComponent(first.username)}`} className={s.mutualsLink}>
        {label}
      </Link>
    </p>
  );
}
