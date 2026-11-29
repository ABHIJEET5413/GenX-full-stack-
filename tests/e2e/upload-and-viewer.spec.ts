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

const SVG_DATA_URL =
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#151821"/><stop offset="100%" stop-color="#3c2f1d"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><circle cx="400" cy="360" r="140" fill="#d4a853" fill-opacity="0.28"/><rect x="180" y="540" width="440" height="16" rx="8" fill="#f3efe6" fill-opacity="0.7"/></svg>',
  );

const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

async function installApiStubs(page: Page) {
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage(() => undefined);
  });

  const postState = {
    id: 'post-1',
    authorId: 'u-1',
    author: {
      id: 'u-1',
      name: 'Atelier Lead',
      username: 'atelier_lead',
      avatarUrl: null,
      verifiedBadge: true,
      isPrivate: false,
      followStatus: 'NONE',
    },
    kind: 'POST',
    caption: 'Quiet morning light in the studio.',
    location: 'Mumbai Atelier',
    likeCount: 128,
    commentCount: 1,
    shareCount: 2,
    pinnedAt: null,
    scheduledAt: null,
    status: 'PUBLISHED',
    hideLikeCount: false,
    commentsDisabled: false,
    isLikedByMe: false,
    isSavedByMe: false,
    createdAt: '2026-11-28T12:00:00.000Z',
    media: [{ url: SVG_DATA_URL, contentType: 'image/svg+xml', altText: 'Studio artwork' }],
  };

  await page.route('**/*', async (route) => {
    const req = route.request();
    const type = req.resourceType();
    if (type !== 'fetch' && type !== 'xhr') {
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

    if (pathname.endsWith('/posts/post-1') && method === 'GET') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(postState) });
    }

    if (pathname.endsWith('/posts/post-1') && method === 'PATCH') {
      const body = JSON.parse(req.postData() || '{}') as Record<string, unknown>;
      if (typeof body.caption === 'string' || body.caption === null) postState.caption = body.caption as string;
      if (typeof body.location === 'string' || body.location === null) postState.location = body.location as string;
      if (typeof body.hideLikeCount === 'boolean') postState.hideLikeCount = body.hideLikeCount;
      if (typeof body.commentsDisabled === 'boolean') postState.commentsDisabled = body.commentsDisabled;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: postState.id,
          authorId: postState.authorId,
          caption: postState.caption,
          location: postState.location,
          hideLikeCount: postState.hideLikeCount,
          commentsDisabled: postState.commentsDisabled,
          updatedAt: '2026-11-29T12:00:00.000Z',
        }),
      });
    }

    if (pathname.includes('/posts/post-1/comments')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          items: [
            {
              id: 'c-1',
              postId: 'post-1',
              authorId: 'u-2',
              author: { id: 'u-2', username: 'maya_rao', name: 'Maya Rao', avatarUrl: null },
              body: 'Minimalist framing on point.',
              likeCount: 3,
              replyCount: 0,
              isLikedByMe: false,
              createdAt: '2026-11-28T13:00:00.000Z',
              replies: [],
            },
          ],
          nextCursor: null,
        }),
      });
    }

    if (pathname.includes('/v1/saved/collections')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [{ id: 'col-1', name: 'Inspiration', isPublic: false }] }),
      });
    }

    if (pathname.endsWith('/v1/media/uploads') && method === 'POST') {
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          mediaId: '00000000-0000-4000-8000-000000000901',
          uploadUrl: `${url.origin}/__stub_s3_upload`,
        }),
      });
    }

    if (pathname === '/__stub_s3_upload' && method === 'PUT') {
      return route.fulfill({ status: 200, body: '' });
    }

    if (pathname.endsWith('/v1/media/uploads/complete') && method === 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
    }

    if (pathname.endsWith('/v1/posts') && method === 'POST') {
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ id: '00000000-0000-4000-8000-000000000902', status: 'PUBLISHED' }),
      });
    }

    if (pathname.endsWith('/v1/search/autocomplete')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ query: 'm', users: [], hashtags: [], items: [] }),
      });
    }

    if (pathname.includes('/v1/feed') || pathname.includes('/v1/stories/feed')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [], nextCursor: null }),
      });
    }

    if (pathname.includes('/v1/notifications/unread-count')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ unreadCount: 0 }) });
    }

    if (pathname.includes('/v1/conversations')) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [], nextCursor: null }),
      });
    }

    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) });
  });
}

test('Phase 3.1: Upload Studio and Shared Post Viewer across desktop, tablet, and mobile', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await installApiStubs(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/p/post-1', { waitUntil: 'networkidle' });
  await expect(page.getByText('Quiet morning light in the studio.')).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p31-viewer-desktop.png');

  await page.setViewportSize({ width: 900, height: 1024 });
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p31-viewer-tablet.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p31-viewer-mobile.png');

  // Edit post & verify commentsDisabled live update
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.getByRole('button', { name: 'More options' }).click();
  await page.getByRole('menuitem', { name: 'Edit' }).click();
  await page.getByLabel('Caption').fill('Updated twilight geometry.');
  await page.getByRole('switch', { name: 'Turn off commenting' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.getByText('Updated twilight geometry.')).toBeVisible();
  await expect(page.getByTestId('comments-disabled-notice')).toBeVisible();

  // Open Upload Studio from Upload nav button on desktop & mobile
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Upload' }).first().click();
  await expect(page.getByRole('tab', { name: 'Post' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Reel' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Story' })).toBeVisible();

  await page.getByTestId('upload-file-input').setInputFiles({
    name: 'atelier-frame.png',
    mimeType: 'image/png',
    buffer: TINY_PNG,
  });
  await expect(page.getByRole('button', { name: 'Obsidian' })).toBeVisible();
  await page.getByRole('button', { name: 'Obsidian' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByLabel('Caption').fill('New seasonal drop #atelier');
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p31-upload-desktop.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await assertNoHorizontalOverflow(page);
  await shot(page, 'p31-upload-mobile.png');

  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByTestId('upload-success-card')).toBeVisible();

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
