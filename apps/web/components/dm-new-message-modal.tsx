'use client';

import { useEffect, useState } from 'react';
import { Avatar, Button, Modal } from '@genx/ui-kit';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import s from './dm-new-message-modal.module.css';

export type SelectedDmUser = {
  id: string;
  username: string;
  name: string;
  avatarUrl: string | null;
};

type DmNewMessageModalProps = {
  open: boolean;
  myUserId: string;
  recentPeers: SelectedDmUser[];
  onClose: () => void;
  onStartChat: (user: SelectedDmUser) => void;
};

export function DmNewMessageModal({
  open,
  myUserId,
  recentPeers,
  onClose,
  onStartChat,
}: DmNewMessageModalProps) {
  const { tr } = useLocale();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SelectedDmUser[]>([]);
  const [suggestions, setSuggestions] = useState<SelectedDmUser[]>(recentPeers);
  const [selected, setSelected] = useState<SelectedDmUser | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelected(null);
      return;
    }
    let cancelled = false;
    const loadSuggestions = async () => {
      const seen = new Map<string, SelectedDmUser>();
      for (const peer of recentPeers) {
        if (peer.id !== myUserId) seen.set(peer.id, peer);
      }
      try {
        const followingPage = await socialApi.following(undefined, 10);
        const missingIds = followingPage.items
          .map((edge) => edge.userId)
          .filter((id) => id !== myUserId && !seen.has(id))
          .slice(0, 6);
        const profiles = await Promise.all(
          missingIds.map((id) => socialApi.getProfile(id).catch(() => null)),
        );
        for (const prof of profiles) {
          if (prof && !seen.has(prof.userId)) {
            seen.set(prof.userId, {
              id: prof.userId,
              username: prof.displayName.toLowerCase().replace(/\s+/g, '') || 'user',
              name: prof.displayName,
              avatarUrl: null,
            });
          }
        }
      } catch {
        // Fallback to recentPeers if following lookup fails.
      }
      if (!cancelled) setSuggestions(Array.from(seen.values()));
    };
    void loadSuggestions();
    return () => {
      cancelled = true;
    };
  }, [open, myUserId, recentPeers]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await socialApi.search(trimmed, 'USERS', undefined, 15, { signal: controller.signal });
        if (controller.signal.aborted) return;
        const users: SelectedDmUser[] = res.users
          .filter((u) => u.id !== myUserId)
          .map((u) => ({
            id: u.id,
            username: u.username,
            name: u.name ?? u.username,
            avatarUrl: u.avatarUrl,
          }));
        setResults(users);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query, myUserId]);

  const showingSearch = query.trim().length >= 2;
  const rows = showingSearch ? results : suggestions;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tr('messages.newMessageTitle')}
      size="sm"
      footer={
        <Button
          type="button"
          style={{ width: '100%' }}
          disabled={!selected}
          onClick={() => {
            if (!selected) return;
            onStartChat(selected);
            onClose();
          }}
        >
          {tr('messages.chatAction')}
        </Button>
      }
    >
      <div className={s.wrap}>
        <div className={s.searchRow}>
          <span className={s.toLabel}>{tr('messages.toLabel')}</span>
          <input
            type="text"
            className={s.input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tr('messages.searchPeoplePlaceholder')}
            aria-label={tr('messages.searchPeoplePlaceholder')}
          />
        </div>

        {!showingSearch && <div className={s.sectionTitle}>{tr('messages.suggestedLabel')}</div>}

        <div className={s.list} role="radiogroup" aria-label={tr('messages.newMessageTitle')}>
          {searching ? (
            <div className={s.empty}>…</div>
          ) : rows.length === 0 ? (
            <div className={s.empty}>{tr('messages.noPeopleFound')}</div>
          ) : (
            rows.map((u) => {
              const isSelected = selected?.id === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${s.userRow} ${isSelected ? s.userRowSelected : ''}`}
                  onClick={() => setSelected(u)}
                >
                  <span className={s.userMeta}>
                    <Avatar {...(u.avatarUrl ? { src: u.avatarUrl } : {})} name={u.name || u.username} size="md" />
                    <span className={s.names}>
                      <span className={s.username}>@{u.username}</span>
                      {u.name && u.name !== u.username && <span className={s.sub}>{u.name}</span>}
                    </span>
                  </span>
                  <span className={`${s.radio} ${isSelected ? s.radioSelected : ''}`} aria-hidden="true">
                    {isSelected ? '✓' : ''}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
}
