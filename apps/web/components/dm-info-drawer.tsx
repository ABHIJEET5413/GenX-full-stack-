'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@genx/ui-kit';
import type { DmConversationDetail, DmSharedMediaEntry } from '../lib/dm-types';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import s from './dm-info-drawer.module.css';

export function DmInfoDrawer({
  detail,
  onClose,
  onToggleMute,
  onToggleArchive,
  onDeleteChat,
  onBlock,
  onOpenReport,
  onOpenImage,
}: {
  detail: DmConversationDetail;
  onClose: () => void;
  onToggleMute: () => void;
  onToggleArchive: () => void;
  onDeleteChat: () => void;
  onBlock: () => void;
  onOpenReport: () => void;
  onOpenImage: (url: string) => void;
}) {
  const { tr } = useLocale();
  const [media, setMedia] = useState<DmSharedMediaEntry[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setConfirmDelete(false);
    void socialApi.dmSharedMedia(detail.id, undefined, 24).then((res) => {
      if (!cancelled) setMedia(res.items);
    }).catch(() => {
      if (!cancelled) setMedia([]);
    });
    return () => {
      cancelled = true;
    };
  }, [detail.id]);

  const peer = detail.peer;
  const displayName = peer.name || peer.username;

  return (
    <aside className={s.drawer} aria-label={tr('messages.chatInfo')}>
      <div className={s.topRow}>
        <h2 className={s.title}>{tr('messages.chatInfo')}</h2>
        <button type="button" className={s.closeBtn} onClick={onClose} aria-label="Close">✕</button>
      </div>

      <div className={s.profileCard}>
        <Avatar {...(peer.avatarUrl ? { src: peer.avatarUrl } : {})} name={displayName} size="xl" />
        <strong>{displayName}</strong>
        <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>@{peer.username}</span>
        <Link href={`/u/${peer.id}`} className={s.profileLink}>
          {tr('messages.viewProfile')}
        </Link>
      </div>

      <div className={s.actionsList}>
        <button type="button" className={s.actionBtn} onClick={onToggleMute}>
          {detail.mutedAt ? tr('messages.unmute') : tr('messages.mute')}
        </button>
        <button type="button" className={s.actionBtn} onClick={onToggleArchive}>
          {detail.archivedAt ? tr('messages.unarchiveChat') : tr('messages.archiveChat')}
        </button>
        <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={onOpenReport}>
          {tr('messages.reportUser')}
        </button>
        <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={onBlock}>
          {tr('messages.blockUser')}
        </button>
        {confirmDelete ? (
          <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={onDeleteChat}>
            Confirm {tr('messages.deleteChat')}
          </button>
        ) : (
          <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={() => setConfirmDelete(true)}>
            {tr('messages.deleteChat')}
          </button>
        )}
      </div>

      <div>
        <h3 className={s.mediaTitle}>{tr('messages.sharedMedia')}</h3>
        {media.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.84rem' }}>{tr('messages.noSharedMedia')}</p>
        ) : (
          <div className={s.mediaGrid}>
            {media.map((entry, idx) =>
              entry.attachment.url ? (
                <button
                  key={`${entry.messageId}-${idx}`}
                  type="button"
                  className={s.mediaTile}
                  onClick={() => onOpenImage(entry.attachment.url!)}
                >
                  {entry.attachment.contentType.startsWith('video/') ? (
                    <video src={entry.attachment.url} className={s.mediaThumb} muted />
                  ) : (
                    <img src={entry.attachment.url} alt="Shared media" className={s.mediaThumb} loading="lazy" />
                  )}
                </button>
              ) : null,
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
