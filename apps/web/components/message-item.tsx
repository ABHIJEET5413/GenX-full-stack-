'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';
import { Badge, Button, Card } from '@genx/ui-kit';
import { shortUserId } from '../lib/error-messages';
import type { ConversationMessageRecord } from '../lib/social-api';
import { useLocale } from './app-providers';
import styles from '../app/messages/[conversationId]/thread.module.css';

interface MessageItemProps {
  message: ConversationMessageRecord;
  isOwn: boolean;
  onReply: (message: ConversationMessageRecord) => void;
  onEdit: (messageId: string, body: string) => Promise<void>;
  onUnsend: (messageId: string) => Promise<void>;
  onReact: (messageId: string, emoji: string, hasReacted: boolean) => Promise<void>;
  onPin: (messageId: string, pinned: boolean) => Promise<void>;
  onStar: (messageId: string, starred: boolean) => Promise<void>;
  onForward: (message: ConversationMessageRecord) => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '🔥'] as const;

export function MessageItem({
  message,
  isOwn,
  onReply,
  onEdit,
  onUnsend,
  onReact,
  onPin,
  onStar,
  onForward,
}: MessageItemProps) {
  const { tr } = useLocale();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.body ?? '');

  const submitEdit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    await onEdit(message.id, draft.trim());
    setEditing(false);
  };

  return (
    <Card
      variant={isOwn ? 'glass' : 'flat'}
      padding={14}
      className={`${styles.msgCard} ${isOwn ? styles.msgOwn : ''}`}
    >
      <div className={styles.msgHeader}>
        <Link href={`/u/${message.senderId}`} className={styles.link}>
          {shortUserId(message.senderId)}
        </Link>
        <div className={styles.badges}>
          {message.pinned && <Badge variant="accent">Pinned</Badge>}
          {message.starred && <Badge variant="warning">★ Starred</Badge>}
          {message.forwardedFromMessageId && <Badge variant="default">Forwarded</Badge>}
          {message.editedAt && <Badge variant="default">Edited</Badge>}
        </div>
        <small className={styles.time}>{new Date(message.createdAt).toLocaleTimeString()}</small>
      </div>

      {message.replyToMessageId && (
        <p className={styles.replyTag}>Replying to #{message.replyToMessageId.slice(0, 8)}</p>
      )}

      {message.unsentAt ? (
        <p className={styles.unsent}>Message unsent</p>
      ) : editing ? (
        <form onSubmit={submitEdit} className={styles.editRow}>
          <input
            aria-label="Edit message text"
            className={styles.input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={4000}
            required
          />
          <Button type="submit" size="sm">Save</Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
        </form>
      ) : (
        message.body && <p className={styles.msgBody}>{message.body}</p>
      )}

      {!message.unsentAt && message.attachmentMediaId && (
        <div className={styles.attachmentBox}>
          <Badge variant="accent">{message.attachmentType || 'FILE'}</Badge>
          <small>Media ID: {message.attachmentMediaId.slice(0, 12)}…</small>
        </div>
      )}

      {!message.unsentAt && message.linkPreviewUrl && (
        <a
          href={message.linkPreviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.linkCard}
        >
          <strong>{message.linkPreviewTitle || message.linkPreviewUrl}</strong>
          {message.linkPreviewDescription && <small>{message.linkPreviewDescription}</small>}
        </a>
      )}

      {message.reactions.length > 0 && (
        <div className={styles.reactions}>
          {message.reactions.map((r, idx) => (
            <Badge key={`${r.userId}-${r.emoji}-${idx}`} variant="default">{r.emoji}</Badge>
          ))}
        </div>
      )}

      {!message.unsentAt && (
        <div className={styles.msgActions}>
          {QUICK_EMOJIS.map((emoji) => {
            const active = message.reactions.some((r) => r.emoji === emoji);
            return (
              <button
                key={emoji}
                type="button"
                className={styles.emojiBtn}
                onClick={() => void onReact(message.id, emoji, active)}
                aria-label={`React ${emoji}`}
              >
                {emoji}
              </button>
            );
          })}
          <Button type="button" size="sm" variant="ghost" onClick={() => onReply(message)}>
            {tr('messages.reply')}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => void onPin(message.id, !message.pinned)}>
            {message.pinned ? 'Unpin' : tr('messages.pin')}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => void onStar(message.id, !message.starred)}>
            {message.starred ? 'Unstar' : tr('messages.star')}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => onForward(message)}>
            {tr('messages.forward')}
          </Button>
          {isOwn && (
            <>
              <Button type="button" size="sm" variant="ghost" onClick={() => { setDraft(message.body ?? ''); setEditing(true); }}>
                {tr('messages.edit')}
              </Button>
              <Button type="button" size="sm" variant="danger" onClick={() => void onUnsend(message.id)}>
                {tr('messages.unsend')}
              </Button>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
