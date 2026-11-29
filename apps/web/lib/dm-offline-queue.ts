'use client';

import type { DmConversationListItem, DmMessageView } from './dm-types';

const PINNED_KEY = 'genx:dm-pinned:v1';
const GROUP_NAMES_KEY = 'genx:dm-group-names:v1';
const EDIT_WINDOW_MS = 15 * 60 * 1_000;

function readStorage(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore quota or storage access errors cleanly.
  }
}

export function loadPinnedConversationIds(): string[] {
  const raw = readStorage(PINNED_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0);
  } catch {
    return [];
  }
}

export function togglePinnedConversationId(conversationId: string): string[] {
  const current = loadPinnedConversationIds();
  const next = current.includes(conversationId)
    ? current.filter((id) => id !== conversationId)
    : [conversationId, ...current];
  writeStorage(PINNED_KEY, JSON.stringify(next));
  return next;
}

export function sortConversationsWithPins(
  items: DmConversationListItem[],
  pinnedIds: string[],
): DmConversationListItem[] {
  if (pinnedIds.length === 0) return items;
  const pinnedSet = new Set(pinnedIds);
  const pinned: DmConversationListItem[] = [];
  const rest: DmConversationListItem[] = [];
  for (const item of items) {
    if (pinnedSet.has(item.id)) pinned.push(item);
    else rest.push(item);
  }
  return [...pinned, ...rest];
}

export function loadGroupNames(): Record<string, string> {
  const raw = readStorage(GROUP_NAMES_KEY);
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) out[k] = v.trim();
    }
    return out;
  } catch {
    return {};
  }
}

export function saveGroupName(conversationId: string, name: string): void {
  const trimmed = name.trim();
  if (!trimmed) return;
  const current = loadGroupNames();
  current[conversationId] = trimmed;
  writeStorage(GROUP_NAMES_KEY, JSON.stringify(current));
}

export function canEditMessage(
  msg: DmMessageView,
  myUserId: string,
  nowMs: number = Date.now(),
): boolean {
  if (!myUserId || msg.senderId !== myUserId) return false;
  if (msg.type !== 'TEXT' || msg.unsentAt || msg.deliveryState === 'sending' || msg.deliveryState === 'failed') {
    return false;
  }
  const createdMs = Date.parse(msg.createdAt);
  if (Number.isNaN(createdMs)) return false;
  return nowMs - createdMs <= EDIT_WINDOW_MS;
}

export function dedupeMessages(
  messages: DmMessageView[],
  incoming: DmMessageView,
): DmMessageView[] {
  const idx = messages.findIndex(
    (m) =>
      m.id === incoming.id ||
      (Boolean(incoming.clientTempId) && m.clientTempId === incoming.clientTempId) ||
      (m.deliveryState === 'sending' &&
        m.senderId === incoming.senderId &&
        (m.text ?? m.body ?? '') === (incoming.text ?? incoming.body ?? '') &&
        Math.abs(Date.parse(m.createdAt) - Date.parse(incoming.createdAt)) < 10_000),
  );
  if (idx >= 0) {
    const copy = [...messages];
    copy[idx] = { ...incoming, deliveryState: 'sent' };
    return copy;
  }
  return [...messages, incoming];
}
