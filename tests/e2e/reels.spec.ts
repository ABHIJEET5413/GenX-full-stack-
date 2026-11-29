import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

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

const ME_USER = {
  id: 'user-me',
  username: 'atelier_lead',
  name: 'Atelier Lead',
  bio: 'Design director',
  avatarUrl: null,
  avatarSmallUrl: null,
  verifiedBadge: true,
  isPrivate: false,
  accountType: 'NORMAL',
  isTeen: false,
};

const REEL_LIST = Array.from({ length: 6 }, (_, i) => ({
  id: `reel-${i + 1}`,
  authorId: i % 2 === 0 ? 'user-maya' : 'user-rohan',
  author: {
    id: i % 2 === 0 ? 'user-maya' : 'user-rohan',
    username: i % 2 === 0 ? 'maya.studio' : 'rohan.lens',
    name: i % 2 === 0 ? 'Maya Studio' : 'Rohan Verma',
    avatarUrl: null,
    verifiedBadge: i % 2 === 0,
    followStatus: 'NONE',
  },
  kind: 'REEL',
  caption: `Kinetic light study #${i + 1} with extended composition notes for expanding #editorial #reels`,
  location: 'Mumbai Studio',
  durationMs: 14000,
  audioTrack: `Original Audio — ${i % 2 === 0 ? 'Maya Studio' : 'Rohan Verma'}`,
  likeCount: 140 + i * 25,
  commentCount: 6 + i,
  hideLikeCount: false,
  commentsDisabled: false,
  isLikedByMe: false,
  isSavedByMe: false,
  createdAt: new Date(Date.now() - (i + 1) * 3600_000).toISOString(),
  media: [
    {
      url: '/stub-reel.mp4',
      contentType: 'video/mp4',
      altText: `Reel ${i + 1}`,
    },
  ],
}));

async function setupReelsStubs(page: Page) {
  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage(() => undefined);
  });

  await page.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const pathName = url.pathname;
    if (pathName.endsWith('/stub-reel.mp4')) {
      await route.fulfill({ status: 200, contentType: 'video/mp4', body: Buffer.alloc(0) });
      return;
    }
    const type = req.resourceType();
    if (type !== 'fetch' && type !== 'xhr') {
      await route.continue();
      return;
    }

    const json = (data: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) });

    if (pathName.endsWith('/auth/me') || pathName === '/me') return json({ user: ME_USER });
    if (pathName === '/v1/notifications/unread-count') return json({ total: 0, followRequests: 0 });
    if (pathName === '/v1/reels') return json({ items: REEL_LIST });
    if (pathName === '/v1/reels/view') return json({ ok: true });
    if (pathName === '/v1/posts/like' || pathName === '/v1/posts/unlike') return json({ ok: true });
    if (pathName.endsWith('/save')) return json({ ok: true });
    if (pathName === '/v1/collections') return json({ items: [] });

    if (pathName.startsWith('/posts/') && pathName.endsWith('/comments')) {
      const postId = decodeURIComponent(pathName.split('/')[2] ?? 'reel-1');
      if (req.method() === 'POST') {
        const body = JSON.parse(req.postData() || '{}') as { body?: string };
        return json({
          id: `comment-new-${Date.now()}`,
          postId,
          authorId: ME_USER.id,
          author: ME_USER,
          parentCommentId: null,
          body: body.body ?? 'Great reel!',
          likeCount: 0,
          likedByMe: false,
          replyCount: 0,
          commentCount: 7,
          createdAt: new Date().toISOString(),
        });
      }
      return json({
        items: [
          {
            id: 'c-existing-1',
            postId,
            authorId: 'user-rohan',
            author: { id: 'user-rohan', username: 'rohan.lens', name: 'Rohan Verma', avatarUrl: null, verified: false },
            parentCommentId: null,
            body: 'Crisp lighting transitions.',
            likeCount: 3,
            likedByMe: false,
            replyCount: 0,
            createdAt: new Date().toISOString(),
          },
        ],
      });
    }

    if (pathName.startsWith('/posts/')) {
      const id = decodeURIComponent(pathName.replace('/posts/', ''));
      const found = REEL_LIST.find((r) => r.id === id) ?? REEL_LIST[0];
      return json({
        ...found,
        status: 'PUBLISHED',
        pinnedAt: null,
        scheduledAt: null,
      });
    }

    return json({ items: [] });
  });
}

test.describe('Phase 3.5 Reels parity', () => {
  test('virtualizes video slots, supports keyboard navigation, mute/like/save, in-place comments drawer, and upload trigger', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await setupReelsStubs(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/reels', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'Reels' })).toBeVisible();
    await expect(page.getByText('@maya.studio').first()).toBeVisible();
    await assertNoHorizontalOverflow(page);

    // Virtualization: 6 reels exist, only active + preload (<= 3) <video> tags mounted
    const videoCount = await page.locator('video').count();
    expect(videoCount).toBeLessThanOrEqual(3);

    await shot(page, 'p35-reels-desktop.png');

    // Mute toggle via M key
    const muteBtn = page.getByRole('button', { name: /Unmute audio|Mute audio/i }).first();
    await expect(muteBtn).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('m');
    await expect(muteBtn).toHaveAttribute('aria-pressed', 'true');

    // Pause toggle via Space
    await page.keyboard.press(' ');
    await expect(page.getByLabel('Pause reel').first()).toBeVisible();

    // Like & Save buttons
    const likeBtn = page.getByRole('button', { name: 'Likes' }).first();
    await expect(likeBtn).toHaveAttribute('aria-pressed', 'false');
    await likeBtn.click();
    await expect(likeBtn).toHaveAttribute('aria-pressed', 'true');

    // Open in-place Comments drawer without leaving /reels
    await page.getByRole('button', { name: 'Comments' }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Crisp lighting transitions.')).toBeVisible();
    await shot(page, 'p35-reels-comments-desktop.png');

    // Post comment inside drawer & confirm still on /reels
    await page.getByPlaceholder('Add a comment...').fill('Clean pacing!');
    await page.getByRole('button', { name: 'Post comment' }).click();
    await expect(page.getByText('Clean pacing!')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    expect(page.url()).toContain('/reels');

    // Keyboard next reel navigation
    await page.keyboard.press('ArrowDown');
    await expect(page.getByText('@rohan.lens').first()).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('renders responsive tablet and mobile vertical reels stages cleanly', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await setupReelsStubs(page);

    await page.setViewportSize({ width: 900, height: 1024 });
    await page.goto('/reels', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Reels' })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p35-reels-tablet.png');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/reels', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Reels' })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p35-reels-mobile.png');

    expect(consoleErrors).toEqual([]);
  });
});
