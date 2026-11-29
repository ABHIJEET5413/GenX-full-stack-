import path from 'node:path';
import { test, expect, type Page } from '@playwright/test';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
if (executablePath) {
  test.use({ launchOptions: { executablePath } });
}

const screenshotDir = process.env.SCREENSHOT_DIR;

async function shot(page: Page, filename: string): Promise<void> {
  if (!screenshotDir) return;
  await page.screenshot({ path: path.join(screenshotDir, filename), fullPage: false });
}

async function assertNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
}

const svgTile = (accent: string, bg: string) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="${bg}"/><circle cx="300" cy="270" r="110" fill="${accent}" fill-opacity="0.35"/><rect x="160" y="420" width="280" height="12" rx="6" fill="#f3efe6" fill-opacity="0.72"/></svg>`,
  );

async function installProfileStubs(page: Page) {
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage(() => undefined);
  });

  const gridPosts = [
    {
      id: 'gp-1',
      authorId: 'u-1',
      kind: 'POST',
      caption: 'Monolith study I #architecture',
      location: 'Tokyo Studio',
      mediaCount: 2,
      isCarousel: true,
      likeCount: 84,
      commentCount: 2,
      isLikedByMe: false,
      isSavedByMe: true,
      status: 'PUBLISHED',
      pinnedAt: '2026-11-20T00:00:00.000Z',
      archivedAt: null,
      createdAt: '2026-11-28T10:00:00.000Z',
      media: [
        { url: svgTile('#d4a853', '#151821'), contentType: 'image/svg+xml', altText: 'Study I' },
        { url: svgTile('#38bdf8', '#14202b'), contentType: 'image/svg+xml', altText: 'Study II' },
      ],
    },
    {
      id: 'gp-2',
      authorId: 'u-1',
      kind: 'POST',
      caption: 'Evening shadows on concrete',
      location: null,
      mediaCount: 1,
      isCarousel: false,
      likeCount: 51,
      commentCount: 0,
      isLikedByMe: true,
      isSavedByMe: false,
      status: 'PUBLISHED',
      pinnedAt: null,
      archivedAt: null,
      createdAt: '2026-11-27T10:00:00.000Z',
      media: [{ url: svgTile('#10b981', '#111d19'), contentType: 'image/svg+xml', altText: 'Shadows' }],
    },
  ];

  await page.route('**/*', async (route) => {
    const req = route.request();
    const rType = req.resourceType();
    if (rType !== 'fetch' && rType !== 'xhr') {
      await route.continue();
      return;
    }
    const url = new URL(req.url());
    const pathname = url.pathname;

    if (pathname.endsWith('/auth/me')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          user: {
            id: 'u-1',
            username: 'atelier_lead',
            name: 'Atelier Lead',
            accountType: 'NORMAL',
            avatarUrl: null,
            avatarSmallUrl: null,
          },
        }),
      });
    }

    if (pathname.endsWith('/users/atelier_lead')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          userId: 'u-1',
          username: 'atelier_lead',
          name: 'Atelier Lead',
          bio: 'Architectural light & spatial craft @maya_rao #atelier',
          website: 'https://atelier.genx.dev',
          avatarUrl: null,
          avatarSmallUrl: null,
          avatarVersion: 1,
          isPrivate: false,
          isOwnProfile: true,
          postsCount: 2,
          followersCount: 1420,
          followingCount: 185,
          followStatus: 'NONE',
          followsMe: false,
          isCloseFriend: false,
          isMuted: false,
          isRestricted: false,
          isBlocked: false,
          canViewPosts: true,
          activeStoryId: null,
        }),
      });
    }

    if (pathname.endsWith('/users/atelier_lead/posts') || pathname.endsWith('/me/saved')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: gridPosts }) });
    }

    if (pathname.endsWith('/users/atelier_lead/reels')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) });
    }

    if (pathname.endsWith('/v1/stories/highlights')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            { id: 'hl-1', ownerId: 'u-1', title: 'Kyoto', coverMediaId: null, createdAt: '2026-11-28T10:00:00.000Z', storyIds: ['story-1'] },
            { id: 'hl-2', ownerId: 'u-1', title: 'Studio', coverMediaId: null, createdAt: '2026-11-28T10:00:00.000Z', storyIds: ['story-1'] },
          ],
        }),
      });
    }

    if (pathname.endsWith('/v1/stories/feed')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            {
              id: 'story-1',
              authorId: 'u-1',
              audience: 'FOLLOWERS',
              expiresAt: '2026-11-30T10:00:00.000Z',
              createdAt: '2026-11-29T09:00:00.000Z',
              media: [{ mediaId: 'm-s1', objectKey: 's1', contentType: 'image/svg+xml', url: svgTile('#d4a853', '#151821') }],
              viewCount: 14,
              reactionCount: 2,
              replyCount: 0,
              polls: [],
              questions: [],
            },
          ],
        }),
      });
    }

    if (pathname.endsWith('/v1/collections')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [{ id: 'col-1', name: 'Moodboard', isPublic: true, createdAt: '2026-11-20T00:00:00.000Z' }] }),
      });
    }

    if (pathname.endsWith('/v1/collections/col-1/items')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [gridPosts[0]] }) });
    }

    if (pathname.endsWith('/posts/gp-1')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ...gridPosts[0],
          author: { id: 'u-1', username: 'atelier_lead', name: 'Atelier Lead', verifiedBadge: true },
        }),
      });
    }

    if (pathname.includes('/posts/gp-1/comments')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [], nextCursor: null }) });
    }

    if (pathname.endsWith('/v1/search')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ query: '', type: 'POSTS', users: [], hashtags: [], posts: [], items: [], nextCursor: null }),
      });
    }

    if (pathname.endsWith('/v1/privacy/settings')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ageYears: 24, isTeen: false, privateAccount: false, allowStrangerDms: true }),
      });
    }

    if (pathname.endsWith('/me/profile')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          userId: 'u-1',
          username: 'atelier_lead',
          name: 'Atelier Lead',
          bio: '',
          website: null,
          avatarUrl: null,
          avatarSmallUrl: null,
          avatarVersion: 1,
          email: 'lead@atelier.dev',
          dob: null,
          isPrivate: false,
          presenceVisibility: 'EVERYONE',
          usernameChangesRemaining: 2,
          nextUsernameChangeAt: null,
        }),
      });
    }

    if (pathname.endsWith('/v1/me/activity-status')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ showActivityStatus: true, lastActiveAt: null }) });
    }

    if (pathname.endsWith('/v1/me/location')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ showNearby: false, hasLocation: false }) });
    }

    if (pathname.endsWith('/me/archived')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) });
    }

    if (pathname.includes('/v1/notifications/unread-count')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ unreadCount: 0 }) });
    }

    if (pathname.includes('/v1/conversations')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [], nextCursor: null }) });
    }

    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) });
  });
}

test('Phase 3.3: Profile highlights, collections, tagged tab, shared viewer, Archive, and Settings', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await installProfileStubs(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/u/atelier_lead', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'atelier_lead' })).toBeVisible();
  await expect(page.getByLabel('Highlights')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kyoto' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tagged' })).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p33-profile-desktop.png');

  // Open shared PostModalView from grid tile and close cleanly via Escape
  await page.getByRole('button', { name: /Monolith study I/ }).click();
  await expect(page.getByText('Tokyo Studio')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('heading', { name: 'atelier_lead' })).toBeVisible();

  await page.setViewportSize({ width: 900, height: 1024 });
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p33-profile-tablet.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p33-profile-mobile.png');

  // Saved tab + Collections strip
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('link', { name: 'Saved' }).click();
  await expect(page.getByRole('tab', { name: 'All posts' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Moodboard' })).toBeVisible();

  // Tagged tab
  await page.getByRole('link', { name: 'Tagged' }).click();
  await expect(page.getByText('Photos of you')).toBeVisible();

  // Settings Interactions controls
  await page.goto('/settings', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Comments, tags & stories' }).click();
  await expect(page.getByText('Who can tag you')).toBeVisible();
  await shot(page, 'p33-settings-desktop.png');

  // Archive Stories tab
  await page.goto('/archive', { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: 'Stories' }).click();
  await expect(page.getByText('14 views')).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
