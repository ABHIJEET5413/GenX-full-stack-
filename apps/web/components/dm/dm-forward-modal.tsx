'use client';

import { useEffect, useState } from 'react';
import { Avatar, Button, Modal, useToast } from '@genx/ui-kit';
import type { DmConversationListItem, DmMessageView } from '../../lib/dm-types';
import { formatApiError } from '../../lib/error-messages';
import { socialApi } from '../../lib/social-api';
import { useLocale } from '../app-providers';
import s from './dm-sub.module.css';

interface DmForwardModalProps {
  message: DmMessageView | null;
  conversations: DmConversationListItem[];
  onClose: () => void;
}

export function DmForwardModal({
  message,
  conversations,
  onClose,
}: DmForwardModalProps) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [query, setQuery] = useState('');
  const [sendingId, setSendingId] = useState<string | null>(null);

  useEffect(() => {
    if (!message) setQuery('');
  }, [message]);

  const trimmed = query.trim().toLowerCase();
  const rows = conversations.filter(
    (c) =>
      !trimmed ||
      c.peer.username.toLowerCase().includes(trimmed) ||
      c.peer.name.toLowerCase().includes(trimmed),
  );

  const handleSend = async (targetConversationId: string) => {
    if (!message || sendingId) return;
    setSendingId(targetConversationId);
    try {
      await socialApi.forwardMessage(message.id, targetConversationId);
      addToast('success', tr('messages.forwardSentToast'));
      onClose();
    } catch (err) {
      addToast('error', formatApiError(err));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <Modal open={Boolean(message)} onClose={onClose} title={tr('messages.forwardTitle')} size="sm">
      <div className={s.forwardWrap}>
        <input
          type="search"
          className={s.searchInput}
          placeholder={tr('messages.searchPeoplePlaceholder')}
          aria-label={tr('messages.searchPeoplePlaceholder')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className={s.forwardList}>
          {rows.length === 0 ? (
            <p className={s.searchEmpty}>{tr('messages.noPeopleFound')}</p>
          ) : (
            rows.map((conv) => (
              <div key={conv.id} className={s.forwardRow}>
                <div className={s.forwardMeta}>
                  <Avatar
                    size="sm"
                    name={conv.peer.name || conv.peer.username}
                    {...(conv.peer.avatarUrl ? { src: conv.peer.avatarUrl } : {})}
                  />
                  <div className={s.forwardNames}>
                    <strong>@{conv.peer.username}</strong>
                    {conv.peer.name && <span className={s.forwardSub}>{conv.peer.name}</span>}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  loading={sendingId === conv.id}
                  onClick={() => void handleSend(conv.id)}
                >
                  {tr('messages.send')}
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </Modal>
  );
}
