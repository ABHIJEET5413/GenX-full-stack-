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

const SVG_POSTER = (label: string, accent = '#8b9f68') =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#14161a"/><rect x="32" y="32" width="536" height="536" rx="28" fill="#1d2128" stroke="${accent}" stroke-width="4"/><text x="300" y="310" fill="#f4f4f0" font-size="34" font-family="sans-serif" text-anchor="middle">${label}</text></svg>`,
  );

const ME_USER = {
  id: 'user-me',
  username: 'atelier_lead',
  name: 'Atelier Lead',
  bio: 'Design director',
  avatarUrl: null,
  avatarSmallUrl: null,
  verifiedBadge: true,
  isPrivate: false,
  accountType: 'STANDARD',
  isTeen: false,
};

const TRENDING_ITEMS = Array.from({ length: 12 }, (_, i) => ({
  id: `exp-post-${i + 1}`,
  authorId: i % 2 === 0 ? 'user-maya' : 'user-rohan',
  caption: `Editorial lookbook study #${i + 1} #editorial`,
  createdAt: new Date(Date.now() - (i + 1) * 3600_000).toISOString(),
  mediaType: i % 4 === 2 ? 'VIDEO' : 'IMAGE',
  thumbnailUrl: SVG_POSTER(`Look ${i + 1}`),
  isMulti: i % 3 === 1,
  likeCount: 120 + i * 17,
  commentCount: 14 + i * 3,
  saveCount: 8 + i,
  score: 200 - i * 10,
  media: [
    {
      url: SVG_POSTER(`Look ${i + 1}`),
      contentType: 'image/svg+xml',
      altText: `Editorial lookbook study #${i + 1}`,
    },
  ],
}));

const POST_DETAILS = Object.fromEntries(
  TRENDING_ITEMS.map((item, idx) => [
    item.id,
    {
      id: item.id,
      authorId: item.authorId,
      author: {
        id: item.authorId,
        username: idx % 2 === 0 ? 'maya.studio' : 'rohan.lens',
        name: idx % 2 === 0 ? 'Maya Studio' : 'Rohan Verma',
        avatarUrl: null,
        verifiedBadge: idx % 2 === 0,
      },
      kind: item.mediaType === 'VIDEO' ? 'REEL' : 'POST',
      caption: item.caption,
      location: 'Mumbai Studio',
      likeCount: item.likeCount,
      commentCount: item.commentCount,
      shareCount: 4,
      isLikedByMe: false,
      likedByMe: false,
      isSavedByMe: false,
      savedByMe: false,
      hideLikeCount: false,
      commentsDisabled: false,
      status: 'PUBLISHED',
      pinnedAt: null,
      scheduledAt: null,
      createdAt: item.createdAt,
      media: item.media,
    },
  ]),
);

const TAG_POSTS = TRENDING_ITEMS.slice(0, 6).map((item) => ({
  id: item.id,
  authorId: item.authorId,
  author: { id: 'user-maya', username: 'maya.studio', name: 'Maya Studio', verifiedBadge: true },
  caption: item.caption,
  location: 'Mumbai Studio',
  likeCount: item.likeCount,
  commentCount: item.commentCount,
  createdAt: item.createdAt,
  media: item.media,
}));

async function setupExploreStubs(page: Page) {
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
    const pathName = url.pathname;
    const json = (data: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(data) });

    if (pathName === '/v1/auth/me' || pathName === '/me') return json({ user: ME_USER });
    if (pathName === '/v1/notifications/unread-count') return json({ total: 0, followRequests: 0 });
    if (pathName === '/v1/me/location') {
      return json({ showNearby: false, hasLocation: false, locationUpdatedAt: null, isUnder18: false });
    }
    if (pathName === '/v1/explore/nearby') {
      return json({ items: [], under18: false, hasLocation: false, showNearby: false });
    }
    if (pathName === '/v1/explore/trending') {
      return json({ items: TRENDING_ITEMS });
    }
    if (pathName === '/v1/hashtags/trending') {
      return json({
        items: [
          { tag: 'editorial', score: 94 },
          { tag: 'monochrome', score: 62 },
          { tag: 'architecture', score: 48 },
        ],
      });
    }
    if (pathName.startsWith('/v1/hashtags/') && pathName.endsWith('/posts')) {
      return json({ items: TAG_POSTS });
    }
    if (pathName === '/v1/search/autocomplete') {
      return json({
        users: [
          {
            id: 'user-maya',
            username: 'maya.studio',
            name: 'Maya Studio',
            avatarUrl: null,
            isFollowing: false,
            followStatus: 'NONE',
            isPrivate: false,
            verifiedBadge: true,
          },
          {
            id: 'user-rohan',
            username: 'rohan.lens',
            name: 'Rohan Verma',
            avatarUrl: null,
            isFollowing: true,
            followStatus: 'FOLLOWING',
            isPrivate: false,
            verifiedBadge: false,
          },
        ],
        hashtags: [{ tag: 'editorial', postCount: 42 }],
      });
    }
    if (pathName === '/v1/search') {
      return json({
        users: [],
        hashtags: [{ tag: 'editorial', postCount: 42 }],
        posts: TAG_POSTS.map((p) => ({
          id: p.id,
          kind: 'POST',
          caption: p.caption,
          createdAt: p.createdAt,
          tags: ['editorial'],
          thumbnailUrl: p.media[0]?.url ?? null,
          thumbnailType: 'image/svg+xml',
          author: p.author,
        })),
        nextCursor: null,
      });
    }
    if (pathName.startsWith('/posts/') && pathName.endsWith('/comments')) {
      return json({ items: [] });
    }
    if (pathName.startsWith('/posts/')) {
      const id = decodeURIComponent(pathName.replace('/posts/', ''));
      const detail = POST_DETAILS[id] ?? POST_DETAILS['exp-post-1'];
      return json(detail);
    }
    return json({ items: [] });
  });
}

test.describe('Phase 3.4 Explore & Search parity', () => {
  test('renders 5-tile mosaic, trending tags, not-interested undo, modal cycling, and recent searches on desktop', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await setupExploreStubs(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/explore', { waitUntil: 'networkidle' });

    await expect(page.getByRole('heading', { name: 'Explore' })).toBeVisible();
    await expect(page.getByRole('link', { name: /editorial/i })).toBeVisible();

    const tiles = page.getByRole('button', { name: /Editorial lookbook study/i });
    await expect(tiles).toHaveCount(12);
    await assertNoHorizontalOverflow(page);

    await shot(page, 'p34-explore-desktop.png');

    // Not interested + Undo flow
    const dismissButtons = page.getByRole('button', { name: 'Not interested' });
    await dismissButtons.first().click({ force: true });
    await expect(tiles).toHaveCount(11);
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(tiles).toHaveCount(12);

    // Open shared PostModalView + next/prev cycling
    await tiles.first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('rohan.lens').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // SidebarSearch autocomplete -> Recent searches with remove & clear
    const searchInput = page.getByRole('combobox');
    await searchInput.fill('maya');
    await expect(page.getByText('@maya.studio')).toBeVisible();
    await expect(page.getByText('#editorial', { exact: true })).toBeVisible();
    await expect(page.getByText('Explore posts at this location')).toBeVisible();

    await page.getByText('@maya.studio').click();
    await page.goto('/explore', { waitUntil: 'networkidle' });
    await page.getByRole('combobox').focus();
    await expect(page.getByText('Recent')).toBeVisible();
    await expect(page.getByText('@maya.studio')).toBeVisible();
    await page.getByRole('button', { name: 'Clear all' }).click();
    await expect(page.getByText('No recent searches.')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('renders hashtag, location, and suggested people pages + responsive tablet/mobile explore', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await setupExploreStubs(page);

    await page.setViewportSize({ width: 900, height: 1024 });
    await page.goto('/explore', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Explore' })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p34-explore-tablet.png');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/explore', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Explore' })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p34-explore-mobile.png');

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/explore/tags/editorial', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: '#editorial' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Top' })).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Recent' })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'p34-tag-desktop.png');

    await page.goto('/explore/locations/Mumbai%20Studio', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Mumbai Studio' })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    await page.goto('/explore/people', { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Suggested for you' })).toBeVisible();
    await assertNoHorizontalOverflow(page);

    expect(consoleErrors).toEqual([]);
  });
});
