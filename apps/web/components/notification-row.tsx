'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { Clapperboard, Image as ImageIcon, Sparkles, X } from 'lucide-react';
import { Avatar, Button } from '@genx/ui-kit';
import { formatNotificationActionText, formatRelativeNotifTime, notificationHref } from '../lib/notif-format';
import type { NotificationViewDto } from '../lib/social-types';
import { useLocale } from './app-providers';
import { FollowButton, type FollowUiState } from './follow-button';
import s from '../app/notifications/notifications.module.css';

interface NotificationRowProps {
  item: NotificationViewDto;
  busyFollowId?: string | null;
  busyReqId: string | null;
  onMarkRead: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFollow?: (item: NotificationViewDto) => void;
  onFollowStateChange?: (actorId: string, next: FollowUiState) => void;
  onConfirmRequest: (item: NotificationViewDto) => void;
  onDeclineRequest: (item: NotificationViewDto) => void;
  onCallBack: (item: NotificationViewDto) => void;
}

export function NotificationRow({
  item,
  busyReqId,
  onMarkRead,
  onDelete,
  onFollowStateChange,
  onConfirmRequest,
  onDeclineRequest,
  onCallBack,
}: NotificationRowProps) {
  const router = useRouter();
  const { tr } = useLocale();
  const touchStartX = useRef<number | null>(null);
  const [swiped, setSwiped] = useState(false);

  const targetUrl = notificationHref(item);
  const actionText = formatNotificationActionText(item, tr);
  const relTime = formatRelativeNotifTime(item.createdAt);
  const showTimestampInline = item.type !== 'MISSED_CALL' && item.type !== 'CALL';
  const isStoryType = item.type === 'STORY_MENTION' || item.type === 'STORY_REPLY' || item.type === 'STORY_REACTION';

  const renderRightControl = () => {
    if (item.type === 'FOLLOW_REQUEST') {
      const busy = busyReqId === (item.followRequestId ?? item.id);
      return (
        <>
          <Button type="button" size="sm" disabled={busy} onClick={() => onConfirmRequest(item)}>
            {tr('notifications.confirm')}
          </Button>
          <Button type="button" size="sm" variant="secondary" disabled={busy} onClick={() => onDeclineRequest(item)}>
            {tr('notifications.delete')}
          </Button>
        </>
      );
    }

    if (item.type === 'FOLLOW' || item.type === 'FOLLOW_REQUEST_ACCEPTED') {
      const state: FollowUiState = item.followState ?? 'NONE';
      return (
        <FollowButton
          targetUserId={item.actor.id}
          targetUsername={item.actor.username}
          initialState={state}
          followsMe={item.followsMe ?? item.type === 'FOLLOW'}
          targetIsPrivate={Boolean(item.targetIsPrivate)}
          size="sm"
          onStateChange={(next) => { onFollowStateChange?.(item.actor.id, next.followStatus); }}
        />
      );
    }

    if (item.type === 'MISSED_CALL' || item.type === 'CALL') {
      return (
        <Button type="button" size="sm" variant="secondary" onClick={() => onCallBack(item)}>
          {tr('notifications.callBack')}
        </Button>
      );
    }

    if (item.type === 'WATCH_INVITE' && targetUrl) {
      const status = typeof item.metadata?.status === 'string' ? item.metadata.status : 'PENDING';
      const inactive = status === 'EXPIRED' || status === 'ROOM_ENDED' || status === 'IGNORED';
      return (
        <Button
          type="button"
          size="sm"
          disabled={inactive}
          onClick={() => {
            if (!item.isRead) onMarkRead(item.id);
            router.push(targetUrl);
          }}
        >
          {status === 'ACCEPTED'
            ? tr('watch.inviteStatusJoined')
            : status === 'IGNORED'
              ? tr('watch.inviteStatusIgnored')
              : status === 'ROOM_ENDED'
                ? tr('watch.inviteStatusEnded')
                : status === 'EXPIRED'
                  ? tr('watch.inviteStatusExpired')
                  : tr('notifications.watchInviteJoin')}
        </Button>
      );
    }

    if (
      item.target &&
      (item.target.kind === 'POST' || item.target.kind === 'REEL' || item.target.kind === 'COMMENT' || isStoryType) &&
      targetUrl
    ) {
      return (
        <Link href={targetUrl} className={s.thumbLink} onClick={() => !item.isRead && onMarkRead(item.id)}>
          {item.target.thumbnailUrl ? (
            <img src={item.target.thumbnailUrl} alt="" className={s.thumbImg} />
          ) : isStoryType ? (
            <Sparkles size={16} strokeWidth={1.8} aria-hidden="true" />
          ) : item.target.kind === 'REEL' ? (
            <Clapperboard size={16} strokeWidth={1.8} aria-hidden="true" />
          ) : (
            <ImageIcon size={16} strokeWidth={1.8} aria-hidden="true" />
          )}
        </Link>
      );
    }

    return null;
  };

  return (
    <li
      className={`${s.rowWrap} ${!item.isRead ? s.rowUnread : ''}`}
      data-testid={`notif-row-${item.id}`}
      onTouchStart={(e) => { touchStartX.current = e.touches[0]?.clientX ?? null; }}
      onTouchMove={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.touches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        if (delta < -50) setSwiped(true);
        else if (delta > 30) setSwiped(false);
      }}
      onTouchEnd={() => { touchStartX.current = null; }}
    >
      <Link
        href={`/u/${item.actor.username && item.actor.username !== 'user' ? item.actor.username : item.actor.id}`}
        className={s.avatarLink}
        onClick={() => { if (!item.isRead) onMarkRead(item.id); }}
      >
        <Avatar
          size="md"
          name={item.actor.name || item.actor.username}
          {...(item.actor.avatarUrl ? { src: item.actor.avatarUrl } : {})}
        />
      </Link>

      <div
        className={s.body}
        onClick={() => {
          if (!item.isRead) onMarkRead(item.id);
          if (targetUrl) router.push(targetUrl);
        }}
      >
        {item.type !== 'SYSTEM' && item.type !== 'MISSED_CALL' && item.type !== 'CALL' && (
          <Link
            href={`/u/${item.actor.username && item.actor.username !== 'user' ? item.actor.username : item.actor.id}`}
            className={s.username}
            onClick={(e) => { e.stopPropagation(); if (!item.isRead) onMarkRead(item.id); }}
          >
            {item.actor.username}
          </Link>
        )}
        {targetUrl ? (
          <Link
            href={targetUrl}
            style={{ color: 'inherit', textDecoration: 'none' }}
            onClick={(e) => { e.stopPropagation(); if (!item.isRead) onMarkRead(item.id); }}
          >
            <span>{actionText}</span>
            {showTimestampInline && <span className={s.timeMuted}>{relTime}</span>}
          </Link>
        ) : (
          <>
            <span>{actionText}</span>
            {showTimestampInline && <span className={s.timeMuted}>{relTime}</span>}
          </>
        )}
      </div>

      <div className={s.rightSlot}>
        {renderRightControl()}
        {!item.isRead && <span className={s.unreadDot} aria-label="Unread" />}
        {swiped ? (
          <Button type="button" size="sm" variant="secondary" onClick={() => onDelete(item.id)}>
            {tr('notifications.delete')}
          </Button>
        ) : (
          <button
            type="button"
            className={s.menuBtn}
            aria-label={tr('notifications.remove')}
            title={tr('notifications.remove')}
            onClick={() => onDelete(item.id)}
          >
            <X size={14} strokeWidth={2} />
          </button>
        )}
      </div>
    </li>
  );
}
