import { describe, expect, it } from 'vitest';
import { formatActivityLine, formatCompactAge, formatRowPreview, splitSafeLinks } from './dm-format';
import type { DmConversationListItem } from './dm-types';

const tr = (key: string, params?: Record<string, string | number>) => {
  if (key === 'messages.newMessagesCount') return `${params?.count} new messages`;
  if (key === 'messages.newMessagesMany') return '4+ new messages';
  if (key === 'messages.youPrefix') return `You: ${params?.text}`;
  if (key === 'messages.activeNow') return 'Active now';
  if (key === 'messages.activeMinutesAgo') return `Active ${params?.count}m ago`;
  return key;
};

const baseConv = (overrides: Partial<DmConversationListItem> = {}): DmConversationListItem => ({
  id: 'c1',
  status: 'ACTIVE',
  myRole: 'MEMBER',
  createdAt: new Date().toISOString(),
  lastMessageAt: new Date().toISOString(),
  lastReadAt: null,
  peerLastReadAt: null,
  mutedAt: null,
  archivedAt: null,
  unreadCount: 0,
  previewText: '',
  peer: {
    id: 'u2',
    username: 'bob',
    name: 'Bob',
    avatarUrl: null,
    verifiedBadge: false,
    showActivityStatus: true,
    online: false,
    lastActiveAt: null,
  },
  lastMessage: {
    id: 'm1',
    senderId: 'u1',
    type: 'TEXT',
    text: 'Hey!',
    createdAt: new Date().toISOString(),
    unsentAt: null,
  },
  ...overrides,
});

describe('dm-format helpers', () => {
  it('formats unread count banners and non-text previews', () => {
    expect(formatRowPreview(baseConv({ unreadCount: 3 }), 'u1', tr as never)).toBe('3 new messages');
    expect(formatRowPreview(baseConv({ unreadCount: 5 }), 'u1', tr as never)).toBe('4+ new messages');
    expect(formatRowPreview(baseConv(), 'u1', tr as never)).toBe('You: Hey!');
    expect(
      formatRowPreview(
        baseConv({ lastMessage: { id: 'm2', senderId: 'u2', type: 'AUDIO', text: null, createdAt: new Date().toISOString(), unsentAt: null } }),
        'u1',
        tr as never,
      ),
    ).toBe('messages.previewVoice');
  });

  it('respects showActivityStatus and parses safe http/https links only', () => {
    expect(formatActivityLine(false, true, new Date().toISOString(), tr as never)).toBe('');
    expect(formatActivityLine(true, true, null, tr as never)).toBe('Active now');
    expect(formatCompactAge(new Date().toISOString())).toBe('now');

    const segs = splitSafeLinks('See https://example.com/a and javascript:alert(1)');
    expect(segs.filter((x) => x.type === 'link')).toEqual([
      { type: 'link', value: 'https://example.com/a', href: 'https://example.com/a' },
    ]);
  });
});
