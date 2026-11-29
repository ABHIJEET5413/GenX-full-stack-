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
  id: 'u-me',
  username: 'atelier_lead',
  name: 'Atelier Lead',
  avatarUrl: null,
  avatarSmallUrl: null,
  verifiedBadge: true,
  isPrivate: true,
  accountType: 'NORMAL',
  isTeen: false,
};

const NOW_ISO = new Date().toISOString();
const TWO_HOURS_AGO = new Date(Date.now() - 2 * 3600_000).toISOString();
const FORTY_DAYS_AGO = new Date(Date.now() - 40 * 86_400_000).toISOString();

const THUMB_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9a96e"/><stop offset="100%" stop-color="#1b1c22"/></linearGradient></defs><rect width="120" height="120" fill="url(#g)"/></svg>',
  );

function buildMockNotifications() {
  return [
    {
      id: 'n-like-1',
      type: 'LIKE_POST',
      isRead: false,
      readAt: null,
      createdAt: NOW_ISO,
      count: 13,
      otherActorsCount: 12,
      actor: { id: 'u-maya', username: 'maya.studio', name: 'Maya Studio', avatarUrl: null },
      target: { kind: 'POST', id: 'p-1', thumbnailUrl: THUMB_SVG, mediaType: 'IMAGE' },
      previewText: null,
      followState: 'FOLLOWING',
      followsMe: true,
    },
    {
      id: 'n-story-reply',
      type: 'STORY_REPLY',
      isRead: false,
      readAt: null,
      createdAt: NOW_ISO,
      count: 1,
      otherActorsCount: 0,
      actor: { id: 'u-rohan', username: 'rohan.lens', name: 'Rohan Verma', avatarUrl: null },
      target: { kind: 'POST', id: 'st-9', thumbnailUrl: THUMB_SVG, mediaType: 'IMAGE' },
      previewText: 'That lighting setup is immaculate!',
      followState: 'FOLLOWING',
      followsMe: true,
    },
    {
      id: 'n-comment',
      type: 'COMMENT',
      isRead: true,
      readAt: TWO_HOURS_AGO,
      createdAt: TWO_HOURS_AGO,
      count: 1,
      otherActorsCount: 0,
      actor: { id: 'u-sana', username: 'sana.design', name: 'Sana Kapoor', avatarUrl: null },
      target: { kind: 'COMMENT', id: 'p-2', commentId: 'c-1', thumbnailUrl: THUMB_SVG, mediaType: 'IMAGE' },
      previewText: 'Obsessed with the warm brass grain on frame 2.',
      followState: 'NONE',
      followsMe: false,
    },
    {
      id: 'n-story-mention',
      type: 'STORY_MENTION',
      isRead: true,
      readAt: TWO_HOURS_AGO,
      createdAt: TWO_HOURS_AGO,
      count: 1,
      otherActorsCount: 0,
      actor: { id: 'u-kabir', username: 'kabir.film', name: 'Kabir Sen', avatarUrl: null },
      target: { kind: 'POST', id: 'st-10', thumbnailUrl: THUMB_SVG, mediaType: 'IMAGE' },
      previewText: null,
      followState: 'FOLLOWING',
      followsMe: true,
    },
    {
      id: 'n-follow',
      type: 'FOLLOW',
      isRead: true,
      readAt: FORTY_DAYS_AGO,
      createdAt: FORTY_DAYS_AGO,
      count: 1,
      otherActorsCount: 0,
      actor: { id: 'u-tara', username: 'tara.arch', name: 'Tara Mehta', avatarUrl: null },
      target: null,
      previewText: null,
      followState: 'NONE',
      followsMe: true,
    },
  ];
}

function buildMockRequests() {
  return [
    {
      id: 'req-1',
      requesterId: 'u-dev',
      username: 'dev.atelier',
      name: 'Dev Rao',
      avatarUrl: null,
      mutualFollowersCount: 3,
      createdAt: NOW_ISO,
    },
    {
      id: 'req-2',
      requesterId: 'u-nina',
      username: 'nina.frames',
      name: 'Nina Bose',
      avatarUrl: null,
      mutualFollowersCount: 1,
      createdAt: TWO_HOURS_AGO,
    },
  ];
}

async function setupNotificationsMocks(page: Page) {
  let notifications = buildMockNotifications();
  let requests = buildMockRequests();
  let prefs = { likes: true, comments: true, follows: true, messages: true };

  await page.routeWebSocket('**/socket.io/**', (ws) => {
    ws.onMessage(() => undefined);
  });

  await page.route('**/*', async (route) => {
    const req = route.request();
    const type = req.resourceType();
    if (type !== 'fetch' && type !== 'xhr') {
      await route.continue();
      return;
    }
    const url = new URL(req.url());
    const p = url.pathname;
    const method = req.method();
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

    if (p.endsWith('/auth/me') || p.endsWith('/v1/auth/me')) {
      return json({ user: ME_USER });
    }
    if (p.endsWith('/v1/notifications/unread-count')) {
      const unread = notifications.filter((n) => !n.isRead).length;
      return json({ unreadCount: unread, pendingFollowRequestsCount: requests.length });
    }
    if (p.endsWith('/v1/notifications/read-all') && method === 'POST') {
      const now = new Date().toISOString();
      notifications = notifications.map((n) => ({ ...n, isRead: true, readAt: n.readAt ?? now }));
      return json({ ok: true });
    }
    if (p.endsWith('/v1/notifications/preferences')) {
      if (method === 'POST') {
        prefs = { ...prefs, ...(req.postDataJSON() as typeof prefs) };
      }
      return json(prefs);
    }
    if (p.match(/\/v1\/notifications\/[^/]+\/read$/) && method === 'POST') {
      return json({ ok: true });
    }
    if (p.match(/\/v1\/notifications\/[^/]+$/) && method === 'DELETE') {
      const id = p.split('/').pop();
      notifications = notifications.filter((n) => n.id !== id);
      return json({ ok: true });
    }
    if (p.endsWith('/v1/notifications')) {
      return json({ items: notifications, pendingFollowRequestsCount: requests.length });
    }
    if (p.endsWith('/follow-requests/count')) {
      return json({ count: requests.length, isPrivate: true });
    }
    if (p.match(/\/v1\/follow-requests\/[^/]+\/accept$/) && method === 'POST') {
      const id = p.split('/').slice(-2)[0];
      requests = requests.filter((r) => r.id !== id);
      return json({ status: 'FOLLOWING' });
    }
    if (p.match(/\/v1\/follow-requests\/[^/]+\/decline$/) && method === 'POST') {
      const id = p.split('/').slice(-2)[0];
      requests = requests.filter((r) => r.id !== id);
      return json({ status: 'DECLINED' });
    }
    if (p.endsWith('/v1/follow-requests')) {
      return json({ items: requests });
    }
    if (p.endsWith('/v1/conversations')) {
      return json({ items: [] });
    }
    if (url.origin === 'http://localhost:3000' && (req.headers()['rsc'] === '1' || p.startsWith('/_next'))) {
      await route.continue();
      return;
    }
    return json({ ok: true, items: [] });
  });
}

test.describe('Phase 3.7 — Notifications & Follow Requests', () => {
  test('desktop notifications sections, category filters, mark all read, settings sheet, and requests flow', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'Desktop check');
    const consoleErrors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

    await setupNotificationsMocks(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/notifications', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'Notifications', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'New', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Today', level: 2 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Earlier', level: 2 })).toBeVisible();

    await expect(page.getByText(/and 12 others liked your post/)).toBeVisible();
    await expect(page.getByText(/replied to your story/)).toBeVisible();
    await expect(page.getByText(/mentioned you in their story/)).toBeVisible();
    await expect(page.getByText('Follow requests')).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p37-notifications-desktop.png');

    // Category filter chips
    await page.getByRole('tab', { name: 'Likes', exact: true }).click();
    await expect(page.getByText(/and 12 others liked your post/)).toBeVisible();
    await expect(page.getByText(/mentioned you in their story/)).toBeHidden();

    await page.getByRole('tab', { name: 'Mentions', exact: true }).click();
    await expect(page.getByText(/mentioned you in their story/)).toBeVisible();
    await expect(page.getByText(/and 12 others liked your post/)).toBeHidden();

    await page.getByRole('tab', { name: 'All', exact: true }).click();

    // Mark all read clears the New section
    await page.getByRole('button', { name: 'Mark all as read' }).click();
    await expect(page.getByRole('heading', { name: 'New', level: 2 })).toBeHidden();

    // Open Notification settings Sheet & toggle Pause all
    await page.getByRole('button', { name: 'Notification settings' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Pause all', { exact: true })).toBeVisible();
    await expect(dialog.getByText('Story mentions, replies & reactions')).toBeVisible();
    await expect(dialog.getByText('Browser push notifications')).toBeVisible();
    await shot(page, 'p37-notifications-settings-desktop.png');

    const pauseSwitch = dialog.getByRole('switch', { name: 'Pause all' });
    await pauseSwitch.click();
    await expect(pauseSwitch).toHaveAttribute('aria-checked', 'true');
    await expect(dialog.getByRole('switch', { name: 'Likes' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // Navigate to Follow Requests page and confirm first request
    await page.getByRole('link', { name: /Follow requests/i }).click();
    await expect(page).toHaveURL(/\/notifications\/requests/);
    await expect(page.getByTestId('follow-req-req-1')).toBeVisible();
    await page.getByTestId('follow-req-req-1').getByRole('button', { name: 'Confirm' }).click();
    await expect(page.getByTestId('follow-req-req-1')).toBeHidden();
    await expect(page.getByTestId('follow-req-req-2')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('tablet notifications layout', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'Tablet check on desktop project');
    await setupNotificationsMocks(page);
    await page.setViewportSize({ width: 900, height: 1024 });
    await page.goto('/notifications', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Notifications', level: 1 })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p37-notifications-tablet.png');
  });

  test('mobile notifications layout', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chromium', 'Mobile check');
    await setupNotificationsMocks(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/notifications', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Notifications', level: 1 })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Likes', exact: true })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p37-notifications-mobile.png');
  });
});
