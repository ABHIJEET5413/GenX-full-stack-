import type { TranslationKey } from '@genx/i18n';
import type { NotificationViewDto } from './social-types';

type TrFn = (key: TranslationKey, params?: Record<string, string | number>) => string;

export type TimeSectionKey = 'new' | 'today' | 'yesterday' | 'thisWeek' | 'thisMonth' | 'earlier';
export type NotificationFilterTab = 'all' | 'likes' | 'comments' | 'follows' | 'mentions';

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

export const timeSectionOf = (iso: string, nowMs: number = Date.now()): Exclude<TimeSectionKey, 'new'> => {
  const date = new Date(iso);
  if (Number.isNaN(date.valueOf())) return 'earlier';
  const now = new Date(nowMs);
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).valueOf();
  const startTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).valueOf();
  const days = Math.round((startToday - startTarget) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return 'thisWeek';
  if (days < 30) return 'thisMonth';
  return 'earlier';
};

export const filterNotificationsByTab = (
  items: NotificationViewDto[],
  tab: NotificationFilterTab,
): NotificationViewDto[] => {
  if (tab === 'all') return items;
  return items.filter((item) => {
    const t = item.type;
    if (tab === 'likes') return t === 'LIKE_POST' || t === 'LIKE_REEL' || t === 'LIKE_COMMENT' || t === 'STORY_REACTION';
    if (tab === 'comments') return t === 'COMMENT' || t === 'REPLY' || t === 'STORY_REPLY';
    if (tab === 'follows') return t === 'FOLLOW' || t === 'FOLLOW_REQUEST' || t === 'FOLLOW_REQUEST_ACCEPTED';
    if (tab === 'mentions') return t === 'MENTION' || t === 'TAG' || t === 'STORY_MENTION';
    return true;
  });
};

export const groupNotificationsBySection = (
  items: NotificationViewDto[],
  nowMs: number = Date.now(),
): Array<{ section: TimeSectionKey; items: NotificationViewDto[] }> => {
  const order: TimeSectionKey[] = ['new', 'today', 'yesterday', 'thisWeek', 'thisMonth', 'earlier'];
  const buckets = new Map<TimeSectionKey, NotificationViewDto[]>();
  for (const item of items) {
    const key: TimeSectionKey = !item.isRead ? 'new' : timeSectionOf(item.createdAt, nowMs);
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
    case 'TAG':
      return tr('notifications.taggedYou');
    case 'STORY_MENTION':
      return tr('notifications.storyMentioned');
    case 'STORY_REPLY':
      return tr('notifications.storyReplied', { preview });
    case 'STORY_REACTION':
      return tr('notifications.storyReacted', { preview: preview || '❤️' });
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
    case 'WATCH_INVITE':
      return tr('notifications.watchInvite');
    case 'SYSTEM':
      return tr('notifications.systemNotice', { preview });
    default:
      return preview || tr('notifications.followedYou');
  }
};

export const notificationHref = (item: NotificationViewDto): string | null => {
  if (!item.target) return `/u/${item.actor.username || item.actor.id}`;
  if (item.type === 'STORY_MENTION' || item.type === 'STORY_REPLY' || item.type === 'STORY_REACTION') {
    return item.target.id ? `/stories/${encodeURIComponent(item.target.id)}` : `/u/${item.actor.username || item.actor.id}`;
  }
  switch (item.target.kind) {
    case 'POST':
    case 'COMMENT':
    case 'REEL':
      return `/p/${item.target.id}${item.target.commentId ? `?comment=${encodeURIComponent(item.target.commentId)}` : ''}`;
    case 'CONVERSATION':
    case 'CALL':
      return item.target.conversationId ? `/messages/${item.target.conversationId}` : `/u/${item.actor.username || item.actor.id}`;
    case 'WATCH_PARTY': {
      const partyId = typeof item.metadata?.partyId === 'string' ? item.metadata.partyId : item.target.id;
      const inviteId = typeof item.metadata?.inviteId === 'string' ? item.metadata.inviteId : '';
      return `/watch?room=${encodeURIComponent(partyId)}${inviteId ? `&invite=${encodeURIComponent(inviteId)}` : ''}`;
    }
    case 'USER':
      return `/u/${item.actor.username || item.actor.id}`;
    case 'SYSTEM':
      return null;
    default:
      return `/u/${item.actor.username || item.actor.id}`;
  }
};
