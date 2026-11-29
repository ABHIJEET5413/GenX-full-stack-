'use client';

export type RecentSearchKind = 'USER' | 'HASHTAG' | 'PLACE' | 'QUERY';

export interface RecentSearchEntry {
  id: string;
  kind: RecentSearchKind;
  label: string;
  subtitle?: string;
  href: string;
  avatarUrl?: string;
  savedAt: number;
}

const RECENT_KEY = 'genx:recent-searches:v1';
const DISMISSED_EXPLORE_KEY = 'genx:explore-not-interested:v1';
const MAX_RECENTS = 15;
const MAX_DISMISSED = 200;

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
    // Ignore storage quota or private-mode errors cleanly.
  }
}

function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors cleanly.
  }
}

function isValidRecent(raw: unknown): raw is RecentSearchEntry {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    (obj.kind === 'USER' || obj.kind === 'HASHTAG' || obj.kind === 'PLACE' || obj.kind === 'QUERY') &&
    typeof obj.label === 'string' &&
    typeof obj.href === 'string' &&
    typeof obj.savedAt === 'number'
  );
}

export function loadRecentSearches(): RecentSearchEntry[] {
  const raw = readStorage(RECENT_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidRecent).slice(0, MAX_RECENTS);
  } catch {
    return [];
  }
}

export function addRecentSearch(entry: Omit<RecentSearchEntry, 'savedAt'>): RecentSearchEntry[] {
  const existing = loadRecentSearches().filter((item) => item.id !== entry.id);
  const nextItem: RecentSearchEntry = {
    id: entry.id,
    kind: entry.kind,
    label: entry.label,
    href: entry.href,
    savedAt: Date.now(),
    ...(entry.subtitle ? { subtitle: entry.subtitle } : {}),
    ...(entry.avatarUrl ? { avatarUrl: entry.avatarUrl } : {}),
  };
  const updated = [nextItem, ...existing].slice(0, MAX_RECENTS);
  writeStorage(RECENT_KEY, JSON.stringify(updated));
  return updated;
}

export function removeRecentSearch(id: string): RecentSearchEntry[] {
  const updated = loadRecentSearches().filter((item) => item.id !== id);
  writeStorage(RECENT_KEY, JSON.stringify(updated));
  return updated;
}

export function clearRecentSearches(): void {
  removeStorage(RECENT_KEY);
}

export function loadDismissedExploreIds(): string[] {
  const raw = readStorage(DISMISSED_EXPLORE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string' && id.length > 0).slice(0, MAX_DISMISSED);
  } catch {
    return [];
  }
}

export function saveDismissedExploreIds(ids: string[]): void {
  const deduped = Array.from(new Set(ids.filter((id) => typeof id === 'string' && id.length > 0))).slice(0, MAX_DISMISSED);
  writeStorage(DISMISSED_EXPLORE_KEY, JSON.stringify(deduped));
}
