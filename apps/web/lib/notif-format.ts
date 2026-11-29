import type { TranslationKey } from '@genx/i18n';
import type { NotificationViewDto } from './social-types';

type TrFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

export type TimeSectionKey = 'today' | 'yesterday' | 'thisWeek' | 'thisMonth' | 'earlier';

export const formatRelativeNotifTime = (iso: string): string => {
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d`;
  try {
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return `${diffDay}d`;
  }
};

export const timeSectionOf = (iso: string): TimeSectionKey => {
  const date = new Date(iso);
  if (Number.isNaN(date.valueOf())) return 'earlier';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).valueOf();
  const startTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).valueOf();
  const days = Math.round((startToday - startTarget) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return 'thisWeek';
  if (days < 30) return 'thisMonth';
  return 'earlier';
};

export const groupNotificationsBySection = (
  items: NotificationViewDto[],
): Array<{ section: TimeSectionKey; items: NotificationViewDto[] }> => {
  const order: TimeSectionKey[] = ['today', 'yesterday', 'thisWeek', 'thisMonth', 'earlier'];
  const buckets = new Map<TimeSectionKey, NotificationViewDto[]>();
  for (const item of items) {
    const key = timeSectionOf(item.createdAt);
    const list = buckets.get(key);
    if (list) list.push(item);
    else buckets.set(key, [item]);
  }
  return order.flatMap((section) => {
    const list = buckets.get(section);
    return list && list.length > 0 ? [{ section, items: list }] : [];
  });
};

export const formatNotificationActionText = (item: NotificationViewDto, tr: TrFn): string => {
  const other = item.otherActorsCount;
  const preview = item.previewText ?? '';
  switch (item.type) {
    case 'LIKE_POST':
      return other > 0 ? tr('notifications.likedPostGrouped', { count: other }) : tr('notifications.likedPostSingle');
    case 'LIKE_REEL':
      return other > 0 ? tr('notifications.likedReelGrouped', { count: other }) : tr('notifications.likedReelSingle');
    case 'LIKE_COMMENT':
      return other > 0 ? tr('notifications.likedCommentGrouped', { count: other }) : tr('notifications.likedCommentSingle');
    case 'COMMENT':
      return tr('notifications.commented', { preview });
    case 'REPLY':
      return tr('notifications.replied', { preview });
    case 'MENTION':
      return tr('notifications.mentioned', { preview });
    case 'FOLLOW':
      return tr('notifications.followedYou');
    case 'FOLLOW_REQUEST':
      return tr('notifications.requestedFollow');
    case 'FOLLOW_REQUEST_ACCEPTED':
      return tr('notifications.requestAccepted');
    case 'MESSAGE':
    case 'MESSAGE_RECEIVED':
      return item.count > 1 ? tr('notifications.sentMessagePlural', { count: item.count }) : tr('notifications.sentMessageSingle');
    case 'MISSED_CALL':
    case 'CALL': {
      const time = formatRelativeNotifTime(item.createdAt);
      const isVideo = item.target?.mode === 'VIDEO' || item.metadata?.mode === 'VIDEO';
      return tr(isVideo ? 'notifications.missedVideoCall' : 'notifications.missedVoiceCall', {
        name: item.actor.name || item.actor.username,
        time,
      });
    }
    case 'SYSTEM':
      return tr('notifications.systemNotice', { preview });
    default:
      return preview || tr('notifications.followedYou');
  }
};

export const notificationHref = (item: NotificationViewDto): string | null => {
  if (!item.target) return `/u/${item.actor.id}`;
  switch (item.target.kind) {
    case 'POST':
    case 'COMMENT':
      return `/p/${item.target.id}${item.target.commentId ? `?comment=${encodeURIComponent(item.target.commentId)}` : ''}`;
    case 'REEL':
      return `/p/${item.target.id}${item.target.commentId ? `?comment=${encodeURIComponent(item.target.commentId)}` : ''}`;
    case 'CONVERSATION':
    case 'CALL':
      return item.target.conversationId ? `/messages/${item.target.conversationId}` : `/u/${item.actor.id}`;
    case 'USER':
      return `/u/${item.actor.id}`;
    case 'SYSTEM':
      return null;
    default:
      return `/u/${item.actor.id}`;
  }
};
