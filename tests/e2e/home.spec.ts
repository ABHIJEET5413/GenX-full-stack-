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

const svgCard = (accent: string, bg: string) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="900" viewBox="0 0 800 900"><rect width="800" height="900" fill="${bg}"/><circle cx="400" cy="390" r="170" fill="${accent}" fill-opacity="0.32"/><rect x="190" y="620" width="420" height="14" rx="7" fill="#f3efe6" fill-opacity="0.72"/></svg>`,
  );

async function installHomeStubs(page: Page) {
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage(() => undefined);
  });

  const explorePosts = [
    {
      id: 'post-h1',
      authorId: 'u-2',
      author: {
        id: 'u-2',
        username: 'maya_rao',
        name: 'Maya Rao',
        avatarUrl: null,
        verifiedBadge: true,
        isPrivate: false,
        followStatus: 'NONE',
      },
      kind: 'POST',
      caption: 'Amber twilight over the pavilion. #atelier #architecture',
      location: 'Kyoto Pavilion',
      likeCount: 128,
      commentCount: 0,
      shareCount: 4,
      status: 'PUBLISHED',
      pinnedAt: null,
      hideLikeCount: false,
      commentsDisabled: false,
      isLikedByMe: false,
      isSavedByMe: false,
      createdAt: '2026-11-29T10:00:00.000Z',
      media: [
        {
          url: svgCard('#d4a853', '#151821'),
          contentType: 'image/svg+xml',
          altText: 'Pavilion exterior',
          taggedUsers: [{ username: 'rohan_k', x: 0.45, y: 0.45 }],
        },
        {
          url: svgCard('#38bdf8', '#14202b'),
          contentType: 'image/svg+xml',
          altText: 'Garden reflection',
        },
      ],
    },
    {
      id: 'post-h2',
      authorId: 'u-3',
      author: {
        id: 'u-3',
        username: 'rohan_k',
        name: 'Rohan Kulkarni',
        avatarUrl: null,
        verifiedBadge: false,
        isPrivate: false,
        followStatus: 'FOLLOWING',
      },
      kind: 'POST',
      caption: 'Studio espresso Notes from Bandra.',
      location: 'Mumbai Atelier',
      likeCount: 64,
      commentCount: 0,
      shareCount: 1,
      status: 'PUBLISHED',
      pinnedAt: null,
      hideLikeCount: false,
      commentsDisabled: false,
      isLikedByMe: true,
      isSavedByMe: false,
      createdAt: '2026-11-29T08:00:00.000Z',
      media: [{ url: svgCard('#10b981', '#111d19'), contentType: 'image/svg+xml', altText: 'Espresso pour' }],
    },
  ];

  const storiesList = [
    {
      id: 'story-1',
      authorId: 'u-2',
      audience: 'CLOSE_FRIENDS',
      expiresAt: '2026-11-30T10:00:00.000Z',
      createdAt: '2026-11-29T10:00:00.000Z',
      media: [
        { mediaId: 'sm-1', objectKey: 's1', contentType: 'image/svg+xml', url: svgCard('#22c55e', '#0d1914') },
        { mediaId: 'sm-2', objectKey: 's2', contentType: 'image/svg+xml', url: svgCard('#d4a853', '#1a1510') },
      ],
      viewCount: 19,
      reactionCount: 4,
      replyCount: 1,
      polls: [],
      questions: [],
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
    const method = req.method().toUpperCase();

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

    if (pathname.endsWith('/v1/explore')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: explorePosts }),
      });
    }

    if (pathname.endsWith('/v1/feed')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [explorePosts[1]] }),
      });
    }

    if (pathname.endsWith('/v1/stories/feed')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: storiesList }),
      });
    }

    if (pathname.endsWith('/v1/stories/story-1')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(storiesList[0]),
      });
    }

    if (pathname.endsWith('/v1/stories/story-1/view') && method === 'POST') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ viewCount: 20 }),
      });
    }

    if (pathname.includes('/users/')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          userId: 'u-2',
          username: 'maya_rao',
          name: 'Maya Rao',
          avatarUrl: null,
          avatarSmallUrl: null,
          isPrivate: false,
          followStatus: 'NONE',
          activeStoryId: 'story-1',
        }),
      });
    }

    if (pathname.endsWith('/v1/search')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          query: '',
          type: 'USERS',
          users: [
            {
              id: 'u-2',
              username: 'maya_rao',
              name: 'Maya Rao',
              avatarUrl: null,
              isFollowing: false,
              followStatus: 'NONE',
              isPrivate: false,
              verifiedBadge: true,
            },
            {
              id: 'u-4',
              username: 'kiran_studio',
              name: 'Kiran Studio',
              avatarUrl: null,
              isFollowing: false,
              followStatus: 'NONE',
              isPrivate: false,
              verifiedBadge: false,
            },
          ],
          hashtags: [],
          posts: [],
          items: [],
          nextCursor: null,
        }),
      });
    }

    if (pathname.includes('/v1/saved/collections')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) });
    }

    if (pathname.endsWith('/like') && method === 'POST') {
      return route.fulfill({ status: 204, body: '' });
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

test('Phase 3.2: Home feed, right rail, stories tray, PostCard, and Story Viewer across viewports', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await installHomeStubs(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });

  await expect(page.getByRole('tab', { name: 'For you' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Following' })).toBeVisible();
  await expect(page.getByLabel('Stories')).toBeVisible();
  await expect(page.getByLabel('Account and suggestions')).toBeVisible();
  await expect(page.getByText('Kyoto Pavilion')).toBeVisible();
  await expect(page.getByTestId('caught-up-marker')).toBeVisible();

  await page.getByRole('button', { name: 'Next slide' }).first().click();
  await expect(page.getByText('2 / 2')).toBeVisible();
  await page.getByRole('button', { name: 'Like' }).first().click();
  await expect(page.getByText('129 likes')).toBeVisible();

  await assertNoHorizontalOverflow(page);
  await shot(page, 'p32-home-desktop.png');

  await page.getByRole('tab', { name: 'Following' }).click();
  await expect(page.getByText('Studio espresso Notes from Bandra.')).toBeVisible();
  await page.getByRole('tab', { name: 'For you' }).click();
  await expect(page.getByText('Kyoto Pavilion')).toBeVisible();

  await page.setViewportSize({ width: 900, height: 1024 });
  await expect(page.getByLabel('Account and suggestions')).toBeHidden();
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p32-home-tablet.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByLabel('Mobile navigation')).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p32-home-mobile.png');

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/stories/story-1', { waitUntil: 'networkidle' });
  await expect(page.getByTestId('story-stage')).toBeVisible();
  await expect(page.getByText('Close Friends')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('img[alt="Story slide 2"]')).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p32-story-viewer-desktop.png');

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
