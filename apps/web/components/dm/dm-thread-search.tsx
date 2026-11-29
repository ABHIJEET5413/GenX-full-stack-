'use client';

import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { DmMessageView } from '../../lib/dm-types';
import { socialApi } from '../../lib/social-api';
import { useLocale } from '../app-providers';
import s from './dm-sub.module.css';

interface DmThreadSearchProps {
  conversationId: string | null;
  messages: DmMessageView[];
  onJumpToMessage: (messageId: string) => void;
  onClose: () => void;
}

interface SearchHit {
  id: string;
  snippet: string;
  createdAt: string;
}

export function DmThreadSearch({
  conversationId,
  messages,
  onJumpToMessage,
  onClose,
}: DmThreadSearchProps) {
  const { tr } = useLocale();
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setHits([]);
      return;
    }

    const localMatches: SearchHit[] = messages
      .filter((m) => !m.unsentAt && (m.text ?? m.body ?? '').toLowerCase().includes(q.toLowerCase()))
      .slice(-8)
      .reverse()
      .map((m) => ({
        id: m.id,
        snippet: m.text ?? m.body ?? '',
        createdAt: m.createdAt,
      }));
    setHits(localMatches);

    if (!conversationId) return;
    const timer = window.setTimeout(() => {
      void socialApi
        .searchMessages(q, conversationId, undefined, 15)
        .then((res) => {
          if (!res.items || res.items.length === 0) return;
          const mapped = res.items.map((row) => ({
            id: row.id,
            snippet: row.body ?? '',
            createdAt: row.createdAt,
          }));
          setHits(mapped);
        })
        .catch(() => undefined);
    }, 260);

    return () => window.clearTimeout(timer);
  }, [query, conversationId, messages]);

  return (
    <div className={s.searchBarWrap}>
      <div className={s.searchRow}>
        <Search size={15} strokeWidth={1.9} style={{ color: 'var(--muted)' }} aria-hidden="true" />
        <input
          type="search"
          autoFocus
          className={s.searchInput}
          placeholder={tr('messages.searchInChatPlaceholder')}
          aria-label={tr('messages.searchInChat')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className={s.searchCloseBtn} aria-label="Close" onClick={onClose}>
          <X size={15} strokeWidth={2} />
        </button>
      </div>

      {query.trim().length >= 2 && (
        hits.length === 0 ? (
          <p className={s.searchEmpty}>{tr('messages.noSearchMatches')}</p>
        ) : (
          <div className={s.searchResults}>
            {hits.map((hit) => (
              <button
                key={hit.id}
                type="button"
                className={s.searchMatchBtn}
                onClick={() => onJumpToMessage(hit.id)}
              >
                <span className={s.searchMatchText}>{hit.snippet}</span>
                <span className={s.forwardSub}>
                  {new Date(hit.createdAt).toLocaleDateString()}
                </span>
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}
