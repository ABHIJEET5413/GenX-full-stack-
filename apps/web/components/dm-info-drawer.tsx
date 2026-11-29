'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Archive, Ban, Bell, BellOff, Flag, Ghost, Pin, Search, ShieldAlert, Trash2, X } from 'lucide-react';
import { Avatar, Switch, useToast } from '@genx/ui-kit';
import type { DmConversationDetail, DmSharedMediaEntry } from '../lib/dm-types';
import { formatApiError } from '../lib/error-messages';
import { socialApi } from '../lib/social-api';
import { useLocale } from './app-providers';
import s from './dm-info-drawer.module.css';

export function DmInfoDrawer({
  detail,
  pinned,
  vanishMode,
  onClose,
  onTogglePin,
  onToggleVanish,
  onOpenSearch,
  onToggleMute,
  onToggleArchive,
  onDeleteChat,
  onRestrict,
  onBlock,
  onOpenReport,
  onOpenImage,
}: {
  detail: DmConversationDetail;
  pinned: boolean;
  vanishMode: boolean;
  onClose: () => void;
  onTogglePin: () => void;
  onToggleVanish: (next: boolean) => void;
  onOpenSearch: () => void;
  onToggleMute: () => void;
  onToggleArchive: () => void;
  onDeleteChat: () => void;
  onRestrict: () => void;
  onBlock: () => void;
  onOpenReport: () => void;
  onOpenImage: (url: string) => void;
}) {
  const { tr } = useLocale();
  const { addToast } = useToast();
  const [media, setMedia] = useState<DmSharedMediaEntry[]>([]);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showActivityStatus, setShowActivityStatus] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    setConfirmDelete(false);
    void socialApi.dmSharedMedia(detail.id, undefined, 24).then((res) => {
      if (!cancelled) setMedia(res.items);
    }).catch(() => {
      if (!cancelled) setMedia([]);
    });
    void socialApi.getActivityStatus().then((res) => {
      if (!cancelled) setShowActivityStatus(res.showActivityStatus);
    }).catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [detail.id]);

  const peer = detail.peer;
  const displayName = peer.name || peer.username;

  const handleToggleActivity = async (next: boolean) => {
    setShowActivityStatus(next);
    try {
      await socialApi.setActivityStatus(next);
      addToast('success', tr('safety.activityStatusSaved'));
    } catch (err) {
      setShowActivityStatus(!next);
      addToast('error', formatApiError(err));
    }
  };

  return (
    <aside className={s.drawer} aria-label={tr('messages.chatInfo')}>
      <div className={s.topRow}>
        <h2 className={s.title}>{tr('messages.chatInfo')}</h2>
        <button type="button" className={s.closeBtn} onClick={onClose} aria-label="Close">
          <X size={18} strokeWidth={1.9} />
        </button>
      </div>

      <div className={s.profileCard}>
        <Avatar {...(peer.avatarUrl ? { src: peer.avatarUrl } : {})} name={displayName} size="xl" />
        <strong>{displayName}</strong>
        <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>@{peer.username}</span>
        <Link href={`/u/${peer.username || peer.id}`} className={s.profileLink}>
          {tr('messages.viewProfile')}
        </Link>
      </div>

      <div className={s.actionsList}>
        <button type="button" className={s.actionBtn} onClick={onOpenSearch}>
          <Search size={15} strokeWidth={1.9} />
          <span>{tr('messages.searchInChat')}</span>
        </button>
        <button type="button" className={s.actionBtn} onClick={onTogglePin}>
          <Pin size={15} strokeWidth={1.9} />
          <span>{pinned ? tr('messages.unpinChat') : tr('messages.pinChat')}</span>
        </button>
        <div className={s.switchRow}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Ghost size={15} strokeWidth={1.9} />
            <span>{tr('messages.vanishMode')}</span>
          </span>
          <Switch checked={vanishMode} onChange={onToggleVanish} aria-label={tr('messages.vanishMode')} />
        </div>
        {showActivityStatus !== null && (
          <div className={s.switchRow}>
            <span>{tr('messages.activityStatusToggle')}</span>
            <Switch checked={showActivityStatus} onChange={(next) => void handleToggleActivity(next)} aria-label={tr('messages.activityStatusToggle')} />
          </div>
        )}
        <button type="button" className={s.actionBtn} onClick={onToggleMute}>
          {detail.mutedAt ? <Bell size={15} strokeWidth={1.9} /> : <BellOff size={15} strokeWidth={1.9} />}
          <span>{detail.mutedAt ? tr('messages.unmute') : tr('messages.mute')}</span>
        </button>
        <button type="button" className={s.actionBtn} onClick={onToggleArchive}>
          <Archive size={15} strokeWidth={1.9} />
          <span>{detail.archivedAt ? tr('messages.unarchiveChat') : tr('messages.archiveChat')}</span>
        </button>
        <button type="button" className={s.actionBtn} onClick={onRestrict}>
          <ShieldAlert size={15} strokeWidth={1.9} />
          <span>{tr('messages.restrictUser')}</span>
        </button>
        <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={onOpenReport}>
          <Flag size={15} strokeWidth={1.9} />
          <span>{tr('messages.reportUser')}</span>
        </button>
        <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={onBlock}>
          <Ban size={15} strokeWidth={1.9} />
          <span>{tr('messages.blockUser')}</span>
        </button>
        {confirmDelete ? (
          <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={onDeleteChat}>
            <Trash2 size={15} strokeWidth={1.9} />
            <span>Confirm {tr('messages.deleteChat')}</span>
          </button>
        ) : (
          <button type="button" className={`${s.actionBtn} ${s.actionDanger}`} onClick={() => setConfirmDelete(true)}>
            <Trash2 size={15} strokeWidth={1.9} />
            <span>{tr('messages.deleteChat')}</span>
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
                <button key={`${entry.messageId}-${idx}`} type="button" className={s.mediaTile} onClick={() => onOpenImage(entry.attachment.url!)}>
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
