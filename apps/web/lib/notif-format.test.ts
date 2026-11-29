import { describe, expect, it } from 'vitest';
import type { NotificationViewDto } from './social-types';
import { filterNotificationsByTab, groupNotificationsBySection, notificationHref } from './notif-format';

const makeNotif = (overrides: Partial<NotificationViewDto> = {}): NotificationViewDto => ({
  id: 'n-1',
  type: 'LIKE_POST',
  createdAt: '2026-11-30T10:00:00.000Z',
  readAt: '2026-11-30T10:05:00.000Z',
  isRead: true,
  count: 1,
  otherActorsCount: 0,
  previewText: null,
  actor: { id: 'u-1', username: 'maya', name: 'Maya', avatarUrl: null },
  target: { kind: 'POST', id: 'p-1', thumbnailUrl: null },
  followState: null,
  followRequestId: null,
  ...overrides,
});

describe('notif-format helpers', () => {
  it('groups unread items under New and read items into Today, This week, and Earlier', () => {
    const nowMs = Date.parse('2026-11-30T12:00:00.000Z');
    const items = [
      makeNotif({ id: 'unread-1', isRead: false, readAt: null, createdAt: '2026-11-29T08:00:00.000Z' }),
      makeNotif({ id: 'today-1', isRead: true, createdAt: '2026-11-30T09:00:00.000Z' }),
      makeNotif({ id: 'week-1', isRead: true, createdAt: '2026-11-26T09:00:00.000Z' }),
      makeNotif({ id: 'earlier-1', isRead: true, createdAt: '2026-09-01T09:00:00.000Z' }),
    ];
    const groups = groupNotificationsBySection(items, nowMs);
    expect(groups.map((g) => g.section)).toEqual(['new', 'today', 'thisWeek', 'earlier']);
    expect(groups[0]?.items.map((x) => x.id)).toEqual(['unread-1']);
  });

  it('filters notifications by category tab and resolves story/comment deep links', () => {
    const items = [
      makeNotif({ id: 'n-like', type: 'LIKE_POST' }),
      makeNotif({ id: 'n-story', type: 'STORY_REPLY', target: { kind: 'POST', id: 'story-7' } }),
      makeNotif({ id: 'n-mention', type: 'STORY_MENTION', target: { kind: 'POST', id: 'story-9' } }),
      makeNotif({ id: 'n-follow', type: 'FOLLOW', target: { kind: 'USER', id: 'u-1' } }),
    ];
    expect(filterNotificationsByTab(items, 'likes').map((x) => x.id)).toEqual(['n-like']);
    expect(filterNotificationsByTab(items, 'comments').map((x) => x.id)).toEqual(['n-story']);
    expect(filterNotificationsByTab(items, 'mentions').map((x) => x.id)).toEqual(['n-mention']);
    expect(filterNotificationsByTab(items, 'follows').map((x) => x.id)).toEqual(['n-follow']);

    expect(notificationHref(items[1]!)).toBe('/stories/story-7');
    expect(notificationHref(items[3]!)).toBe('/u/maya');
  });
});
