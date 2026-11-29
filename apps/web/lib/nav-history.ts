'use client';

const SCROLL_STORAGE_KEY = 'genx:homeScrollY';
const RESTORE_FLAG_KEY = 'genx:restoreHomeScroll';

let hasNavigatedWithinApp = false;
let previousInAppPath: string | null = null;
let currentPath: string | null = null;

export const isPostDetailPath = (path: string | null | undefined): boolean =>
  Boolean(path && (path.startsWith('/p/') || path.startsWith('/post/')));

export function recordNavigationPath(pathname: string): void {
  if (currentPath === null) {
    currentPath = pathname;
    return;
  }
  if (currentPath !== pathname) {
    if (!isPostDetailPath(currentPath)) {
      previousInAppPath = currentPath;
    }
    hasNavigatedWithinApp = true;
    currentPath = pathname;
  }
}

export function hasInAppPreviousPage(): boolean {
  return hasNavigatedWithinApp && previousInAppPath !== null;
}

export function resetNavHistoryForTest(): void {
  hasNavigatedWithinApp = false;
  previousInAppPath = null;
  currentPath = null;
}

export function saveHomeScrollPosition(y: number): void {
  if (typeof window === 'undefined' || !Number.isFinite(y)) return;
  try {
    window.sessionStorage.setItem(SCROLL_STORAGE_KEY, String(Math.max(0, Math.round(y))));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function markHomeScrollRestorePending(): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.sessionStorage.getItem(SCROLL_STORAGE_KEY) !== null) {
      window.sessionStorage.setItem(RESTORE_FLAG_KEY, '1');
    }
  } catch {
    // Ignore storage failures
  }
}

export function consumeHomeScrollRestore(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const pending = window.sessionStorage.getItem(RESTORE_FLAG_KEY);
    if (pending !== '1') return null;
    window.sessionStorage.removeItem(RESTORE_FLAG_KEY);
    const raw = window.sessionStorage.getItem(SCROLL_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}
