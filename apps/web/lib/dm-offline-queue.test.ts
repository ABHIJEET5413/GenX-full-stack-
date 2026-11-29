import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DmConversationListItem, DmMessageView } from './dm-types';
import {
  canEditMessage,
  dedupeMessages,
  loadGroupNames,
  loadPinnedConversationIds,
  saveGroupName,
  sortConversationsWithPins,
  togglePinnedConversationId,
} from './dm-offline-queue';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

const makeMsg = (overrides: Partial<DmMessageView> = {}): DmMessageView => ({
  id: 'm-1',
  conversationId: 'c-1',
  senderId: 'u-me',
  type: 'TEXT',
  body: 'hello',
  text: 'hello',
  mediaUrls: [],
  mediaMeta: null,
  sharedPostId: null,
  sharedPost: null,
  replyToMessageId: null,
  attachmentMediaId: null,
  attachmentType: null,
  linkPreviewUrl: null,
  linkPreviewTitle: null,
  linkPreviewDescription: null,
  createdAt: '2026-11-30T12:00:00.000Z',
  editedAt: null,
  unsentAt: null,
  reactions: [],
  ...overrides,
});

describe('dm-offline-queue helpers', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { localStorage: createMemoryStorage() });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('dedupes incoming socket messages against optimistic and existing entries', () => {
    const pending = makeMsg({ id: 'temp-1', clientTempId: 'temp-1', deliveryState: 'sending' });
    const incoming = makeMsg({ id: 'srv-1', createdAt: '2026-11-30T12:00:02.000Z' });
    const afterFirst = dedupeMessages([pending], incoming);
    expect(afterFirst).toHaveLength(1);
    expect(afterFirst[0]?.id).toBe('srv-1');
    expect(afterFirst[0]?.deliveryState).toBe('sent');

    const afterRepeat = dedupeMessages(afterFirst, incoming);
    expect(afterRepeat).toHaveLength(1);
  });

  it('enforces 15-minute edit window for own non-unsent text messages', () => {
    const baseMs = Date.parse('2026-11-30T12:10:00.000Z');
    expect(canEditMessage(makeMsg(), 'u-me', baseMs)).toBe(true);
    expect(canEditMessage(makeMsg(), 'u-other', baseMs)).toBe(false);
    expect(canEditMessage(makeMsg({ unsentAt: '2026-11-30T12:05:00.000Z' }), 'u-me', baseMs)).toBe(false);
    const expiredMs = Date.parse('2026-11-30T12:20:00.000Z');
    expect(canEditMessage(makeMsg(), 'u-me', expiredMs)).toBe(false);
  });

  it('toggles pinned conversations and sorts pinned threads first', () => {
    togglePinnedConversationId('c-2');
    expect(loadPinnedConversationIds()).toEqual(['c-2']);

    const list = [{ id: 'c-1' }, { id: 'c-2' }, { id: 'c-3' }] as unknown as DmConversationListItem[];
    expect(sortConversationsWithPins(list, ['c-2']).map((c) => c.id)).toEqual(['c-2', 'c-1', 'c-3']);

    togglePinnedConversationId('c-2');
    expect(loadPinnedConversationIds()).toEqual([]);
  });

  it('persists group names locally', () => {
    saveGroupName('c-grp', 'Studio Crew');
    expect(loadGroupNames()['c-grp']).toBe('Studio Crew');
  });
});
