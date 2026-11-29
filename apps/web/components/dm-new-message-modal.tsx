'use client';

import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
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
  onStartGroupChat?: (users: SelectedDmUser[], groupName?: string) => Promise<void>;
};

export function DmNewMessageModal({
  open,
  myUserId,
  recentPeers,
  onClose,
  onStartChat,
  onStartGroupChat,
}: DmNewMessageModalProps) {
  const { tr } = useLocale();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SelectedDmUser[]>([]);
  const [suggestions, setSuggestions] = useState<SelectedDmUser[]>(recentPeers);
  const [selectedList, setSelectedList] = useState<SelectedDmUser[]>([]);
  const [groupName, setGroupName] = useState('');
  const [creating, setCreating] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setSelectedList([]);
      setGroupName('');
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
        // Fallback to recentPeers.
      }
      if (!cancelled) setSuggestions(Array.from(seen.values()));
    };
    void loadSuggestions();
    return () => { cancelled = true; };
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
          .map((u) => ({ id: u.id, username: u.username, name: u.name ?? u.username, avatarUrl: u.avatarUrl }));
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

  const toggleSelect = (user: SelectedDmUser) => {
    setSelectedList((prev) =>
      prev.some((x) => x.id === user.id) ? prev.filter((x) => x.id !== user.id) : [...prev, user],
    );
  };

  const handleSubmit = async () => {
    if (selectedList.length === 0 || creating) return;
    if (selectedList.length === 1) {
      onStartChat(selectedList[0]!);
      onClose();
      return;
    }
    if (!onStartGroupChat) return;
    setCreating(true);
    try {
      await onStartGroupChat(selectedList, groupName.trim() || undefined);
      onClose();
    } finally {
      setCreating(false);
    }
  };

  const showingSearch = query.trim().length >= 2;
  const rows = showingSearch ? results : suggestions;
  const isGroup = selectedList.length > 1;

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
          loading={creating}
          disabled={selectedList.length === 0}
          onClick={() => void handleSubmit()}
        >
          {isGroup
            ? tr('messages.createGroupBtn').replace('{count}', String(selectedList.length))
            : tr('messages.chatAction')}
        </Button>
      }
    >
      <div className={s.wrap}>
        {selectedList.length > 0 && (
          <div className={s.chipsRow}>
            {selectedList.map((u) => (
              <span key={u.id} className={s.chip}>
                <span>@{u.username}</span>
                <button type="button" className={s.chipRemove} aria-label="Remove" onClick={() => toggleSelect(u)}>
                  <X size={12} strokeWidth={2} />
                </button>
              </span>
            ))}
          </div>
        )}

        {isGroup && (
          <input
            type="text"
            className={s.groupInput}
            placeholder={tr('messages.groupNamePlaceholder')}
            aria-label={tr('messages.groupNamePlaceholder')}
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />
        )}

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

        <div className={s.list} role="listbox" aria-multiselectable="true" aria-label={tr('messages.newMessageTitle')}>
          {searching ? (
            <div className={s.empty}>…</div>
          ) : rows.length === 0 ? (
            <div className={s.empty}>{tr('messages.noPeopleFound')}</div>
          ) : (
            rows.map((u) => {
              const isSelected = selectedList.some((x) => x.id === u.id);
              return (
                <button
                  key={u.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${s.userRow} ${isSelected ? s.userRowSelected : ''}`}
                  onClick={() => toggleSelect(u)}
                >
                  <span className={s.userMeta}>
                    <Avatar {...(u.avatarUrl ? { src: u.avatarUrl } : {})} name={u.name || u.username} size="md" />
                    <span className={s.names}>
                      <span className={s.username}>@{u.username}</span>
                      {u.name && u.name !== u.username && <span className={s.sub}>{u.name}</span>}
                    </span>
                  </span>
                  <span className={`${s.radio} ${isSelected ? s.radioSelected : ''}`} aria-hidden="true">
                    {isSelected && <Check size={12} strokeWidth={2.5} />}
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
