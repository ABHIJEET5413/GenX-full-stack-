import { afterEach, describe, expect, it, vi } from 'vitest';
import { clampFeedAspectRatio } from '../components/post-card/post-media';
import {
  consumeHomeScrollRestore,
  hasInAppPreviousPage,
  markHomeScrollRestorePending,
  recordNavigationPath,
  resetNavHistoryForTest,
  saveHomeScrollPosition,
} from './nav-history';
import { notificationHref } from './notif-format';

describe('feed media clamp and notification deep links', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('clamps post aspect ratio to [4:5, 1.91:1]', () => {
    expect(Number(clampFeedAspectRatio(900, 1600))).toBe(0.8);
    expect(Number(clampFeedAspectRatio(2100, 900))).toBe(1.91);
    expect(Number(clampFeedAspectRatio(1080, 1080))).toBe(1);
  });

  it('points post and comment notifications directly to /p/[postId] modal route', () => {
    const href = notificationHref({
      id: 'n1',
      type: 'COMMENT',
      actor: { id: 'u1', username: 'alice', name: 'Alice', avatarUrl: null },
      target: { kind: 'COMMENT', id: 'post-123', commentId: 'cmt-456' },
      previewText: 'Nice photo',
      count: 1,
      otherActorsCount: 0,
      isRead: false,
      readAt: null,
      followState: null,
      followRequestId: null,
      createdAt: new Date().toISOString(),
    });
    expect(href).toBe('/p/post-123?comment=cmt-456');
  });

  it('tracks in-app origin vs direct load/refresh and preserves Home scroll restore state', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => { store.set(k, v); },
        removeItem: (k: string) => { store.delete(k); },
      },
    });

    resetNavHistoryForTest();
    recordNavigationPath('/p/abc');
    expect(hasInAppPreviousPage()).toBe(false);

    resetNavHistoryForTest();
    recordNavigationPath('/');
    expect(hasInAppPreviousPage()).toBe(false);
    recordNavigationPath('/p/abc');
    expect(hasInAppPreviousPage()).toBe(true);

    saveHomeScrollPosition(480);
    markHomeScrollRestorePending();
    expect(consumeHomeScrollRestore()).toBe(480);
    expect(consumeHomeScrollRestore()).toBeNull();
  });
});
