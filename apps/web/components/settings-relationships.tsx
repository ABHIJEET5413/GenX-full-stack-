'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Button, Spinner, useToast } from '@genx/ui-kit';
import { formatApiError } from '../lib/error-messages';
import type { DmBlockedUserItem } from '../lib/dm-types';
import {
  socialApi,
  type PreferenceEdge,
  type ProfileV2View,
  type RelationshipPreference,
  type SearchUserResult,
} from '../lib/social-api';
import { useLocale } from './app-providers';
import { ProfileAvatarCircle } from './avatar-photo-sheet';
import styles from '../app/settings/settings.module.css';

type RelTab = RelationshipPreference | 'BLOCKED';

type HydratedRelUser = {
  userId: string;
  username: string;
  name: string;
  avatarUrl: string | null;
};

export function SettingsRelationships() {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [tab, setTab] = useState<RelTab>('CLOSE_FRIEND');
  const [relUsers, setRelUsers] = useState<HydratedRelUser[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<DmBlockedUserItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchUserResult[]>([]);

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === 'BLOCKED') {
        const page = await socialApi.dmBlockedUsers(undefined, 25);
        setBlockedUsers(page.items);
      } else {
        const page = await socialApi.preferences(tab, undefined, 25);
        const profiles = await Promise.all(
          page.items.map((edge: PreferenceEdge) =>
            socialApi.profileByUsername(edge.userId).catch(() => null),
          ),
        );
        setRelUsers(
          page.items.map((edge, idx) => {
            const prof: ProfileV2View | null = profiles[idx] ?? null;
            return {
              userId: edge.userId,
              username: prof?.username ?? edge.userId.slice(0, 8),
              name: prof?.name ?? edge.userId.slice(0, 8),
              avatarUrl: prof?.avatarSmallUrl ?? prof?.avatarUrl ?? null,
            };
          }),
        );
      }
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setLoading(false);
    }
  }, [tab, addToast]);

  useEffect(() => {
    void loadList();
  }, [loadList]);

  useEffect(() => {
    if (tab === 'BLOCKED' || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void socialApi
        .autocomplete(query.trim(), 'USERS', 6, { signal: controller.signal })
        .then((res) => {
          if (!controller.signal.aborted) setResults(res.users ?? []);
        })
        .catch(() => undefined);
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, tab]);

  const addUser = async (candidate: SearchUserResult) => {
    if (tab === 'BLOCKED') return;
    try {
      await socialApi.setPreference(candidate.id, tab);
      setRelUsers((prev) =>
        prev.some((u) => u.userId === candidate.id)
          ? prev
          : [{ userId: candidate.id, username: candidate.username, name: candidate.name || candidate.username, avatarUrl: candidate.avatarUrl }, ...prev],
      );
      setQuery('');
      setResults([]);
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const removeUser = async (userId: string) => {
    if (tab === 'BLOCKED') {
      try {
        await socialApi.dmUnblockUser(userId);
        setBlockedUsers((prev) => prev.filter((b) => b.id !== userId));
        addToast('success', tr('settingsPage.privacySaved'));
      } catch (err) {
        addToast('error', formatApiError(err));
      }
      return;
    }
    try {
      await socialApi.removePreference(userId, tab);
      setRelUsers((prev) => prev.filter((u) => u.userId !== userId));
      addToast('success', tr('settingsPage.privacySaved'));
    } catch (err) {
      addToast('error', formatApiError(err));
    }
  };

  const tabs: Array<{ id: RelTab; label: string }> = [
    { id: 'CLOSE_FRIEND', label: 'Close Friends' },
    { id: 'MUTE', label: 'Muted' },
    { id: 'RESTRICT', label: 'Restricted' },
    { id: 'BLOCKED', label: 'Blocked' },
  ];

  return (
    <div className={styles.sectionCard}>
      <h2>{tr('settingsPage.sectionRelationships')}</h2>
      <div className={styles.tabBar}>
        {tabs.map((t) => (
          <Button
            key={t.id}
            type="button"
            size="sm"
            variant={tab === t.id ? 'primary' : 'secondary'}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab !== 'BLOCKED' && (
        <div>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('settingsPage.addUserSearch')}
            aria-label={tr('settingsPage.addUserSearch')}
            className={styles.searchInput}
          />
          {results.length > 0 && (
            <div style={{ marginTop: 8 }}>
              {results.map((u) => (
                <div key={u.id} className={styles.userRow}>
                  <span className={styles.userMain}>
                    <ProfileAvatarCircle avatarUrl={u.avatarUrl} name={u.name || u.username} username={u.username} size={32} />
                    <span>@{u.username}</span>
                  </span>
                  <Button type="button" size="sm" variant="secondary" onClick={() => void addUser(u)}>
                    {tr('settingsPage.addUserBtn')}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <Spinner size="sm" />
      ) : tab === 'BLOCKED' ? (
        blockedUsers.length === 0 ? (
          <p className={styles.desc}>{tr('settingsPage.emptyRelList')}</p>
        ) : (
          <div>
            {blockedUsers.map((b) => (
              <div key={b.id} className={styles.userRow}>
                <span className={styles.userMain}>
                  <ProfileAvatarCircle avatarUrl={b.avatarUrl} name={b.name} username={b.username} size={34} />
                  <span>@{b.username}</span>
                </span>
                <Button type="button" size="sm" variant="secondary" onClick={() => void removeUser(b.id)}>
                  {tr('profileV2.unblockUser')}
                </Button>
              </div>
            ))}
          </div>
        )
      ) : relUsers.length === 0 ? (
        <p className={styles.desc}>{tr('settingsPage.emptyRelList')}</p>
      ) : (
        <div>
          {relUsers.map((u) => (
            <div key={u.userId} className={styles.userRow}>
              <Link href={`/u/${u.username}`} className={styles.userMain}>
                <ProfileAvatarCircle avatarUrl={u.avatarUrl} name={u.name} username={u.username} size={34} />
                <span>@{u.username}</span>
              </Link>
              <Button type="button" size="sm" variant="ghost" onClick={() => void removeUser(u.userId)}>
                {tr('settingsPage.removeBtn')}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
