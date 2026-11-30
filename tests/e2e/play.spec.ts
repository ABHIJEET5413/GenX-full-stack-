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
  id: '11111111-1111-4111-8111-111111111111',
  username: 'devil2',
  name: 'Abhijeet',
  avatarUrl: null,
  avatarSmallUrl: null,
  verifiedBadge: true,
  isPrivate: false,
  accountType: 'NORMAL',
  isTeen: false,
};

const NEXT_MON = new Date(Date.now() + 4 * 86_400_000).toISOString();

async function setupPlayMocks(page: Page) {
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
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

    if (p.endsWith('/auth/me') || p.endsWith('/v1/auth/me')) {
      return json({ user: ME_USER });
    }
    if (p.endsWith('/v1/play/presence/heartbeat') || p.endsWith('/v1/play/presence/online')) {
      return json({
        onlineCount: 2,
        onlineUsers: [
          {
            userId: ME_USER.id,
            username: 'devil2',
            displayName: 'Abhijeet',
            avatarUrl: null,
            realm: 'ONLINE',
            activity: 'Playing Neon Rail Rush',
            lastSeenAt: new Date().toISOString(),
          },
          {
            userId: '22222222-2222-4222-8222-222222222222',
            username: 'maya.studio',
            displayName: 'Maya Studio',
            avatarUrl: null,
            realm: 'ONLINE',
            activity: 'In Play Hub',
            lastSeenAt: new Date().toISOString(),
          },
        ],
      });
    }
    if (p.endsWith('/v1/play/presence/leave')) {
      return json({ ok: true });
    }
    if (p.endsWith('/v1/play/invites')) {
      return json({ items: [] });
    }
    if (p.endsWith('/v1/play/leaderboard')) {
      return json({
        weekKey: '2026-W49',
        gameKey: 'OVERALL',
        nextResetAt: NEXT_MON,
        items: [
          { rank: 1, userId: 'u-1', username: 'maya.studio', displayName: 'Maya Studio', avatarUrl: null, bestScore: 64200, totalScore: 142000, totalCoins: 840, runsCount: 14, tier: 'DIAMOND' },
          { rank: 2, userId: ME_USER.id, username: 'devil2', displayName: 'Abhijeet', avatarUrl: null, bestScore: 38900, totalScore: 81400, totalCoins: 510, runsCount: 9, tier: 'PLATINUM' },
          { rank: 3, userId: 'u-3', username: 'rohan.lens', displayName: 'Rohan Verma', avatarUrl: null, bestScore: 21450, totalScore: 54000, totalCoins: 320, runsCount: 7, tier: 'GOLD' },
        ],
        myStanding: { rank: 2, userId: ME_USER.id, username: 'devil2', displayName: 'Abhijeet', avatarUrl: null, bestScore: 38900, totalScore: 81400, totalCoins: 510, runsCount: 9, tier: 'PLATINUM' },
        lastWeekChampions: [
          { rank: 1, userId: 'u-1', username: 'maya.studio', displayName: 'Maya Studio', avatarUrl: null, bestScore: 58000, totalScore: 120000, totalCoins: 700, runsCount: 12, tier: 'DIAMOND' },
        ],
      });
    }
    if (p.endsWith('/v1/play/runs/start')) {
      return json({ runId: '44444444-4444-4444-8444-444444444444', weekKey: '2026-W49', startedAt: new Date().toISOString() }, 201);
    }
    if (p.endsWith('/v1/play/runs/finish')) {
      return json({
        runId: '44444444-4444-4444-8444-444444444444',
        weekKey: '2026-W49',
        score: 12500,
        coins: 45,
        distance: 420,
        maxMultiplier: 3,
        personalBest: 38900,
        isNewBest: false,
        weeklyRank: 2,
        tier: 'PLATINUM',
        nextResetAt: NEXT_MON,
      });
    }
    if (p.endsWith('/v1/play/rooms')) {
      return json({
        room: {
          id: '55555555-5555-4555-8555-555555555555',
          code: 'GX7K9P',
          realm: 'COUPLE_NORMAL',
          gameKey: 'COUPLE_SPARK',
          hostUserId: ME_USER.id,
          guestUserId: null,
          status: 'WAITING',
          createdAt: new Date().toISOString(),
        },
      }, 201);
    }
    if (p.endsWith('/v1/search')) {
      return json({
        users: [
          { id: '22222222-2222-4222-8222-222222222222', username: 'maya.studio', name: 'Maya Studio', avatarUrl: null, isFollowing: true, isPrivate: false, verifiedBadge: true },
        ],
        hashtags: [],
        posts: [],
      });
    }
    if (url.origin === 'http://localhost:3000' && (req.headers()['rsc'] === '1' || p.startsWith('/_next'))) {
      await route.continue();
      return;
    }
    return json({ ok: true, items: [] });
  });
}

test.describe('GenX Play World (Online Runner, Weekly Leaderboard & Couple Games)', () => {
  test('portal dive, Online Neon Rail Rush + Weekly Leaderboard, Couple Normal & 18+ NSFW, Settings, and Invite Modal', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'Desktop Play World flow');
    const consoleErrors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

    await setupPlayMocks(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/play', { waitUntil: 'networkidle' });

    // Portal dive opens and either completes automatically or can be skipped cleanly
    const portal = page.getByRole('dialog', { name: 'Entering GenX Play World' });
    await portal.click({ timeout: 1000 }).catch(() => {});
    await expect(portal).toBeHidden();

    await expect(page.getByRole('heading', { name: /Neon Rail Rush/i, level: 1 })).toBeVisible();
    await expect(page.getByText('Weekly Rankings')).toBeVisible();
    await expect(page.getByText('2 Online in Play')).toBeVisible();
    await expect(page.getByText('Your Weekly Rank')).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'play-online-desktop.png');

    // Start Neon Rail Rush run
    await page.getByRole('button', { name: /Start Run/i }).click();
    await page.waitForTimeout(350);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowUp');
    await shot(page, 'play-runner-active-desktop.png');

    // Open Audio & Settings modal
    await page.getByRole('button', { name: 'Play audio and settings' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Background music')).toBeVisible();
    await page.keyboard.press('Escape');

    // Open Invite Modal (zero UUID inputs!)
    await page.getByRole('button', { name: /2 Online in Play/i }).click();
    await expect(page.getByText('Online in Play Right Now (1)')).toBeVisible();
    await expect(page.getByPlaceholder('Search followers by @username…')).toBeVisible();
    await page.keyboard.press('Escape');

    // Switch to Couple Games -> Romantic Mode
    await page.getByRole('tab', { name: 'Couple Games' }).click();
    await expect(page.getByText('Romantic Spark Cards')).toBeVisible();
    await shot(page, 'play-couple-romantic-desktop.png');

    // Request NSFW -> 18+ verification modal -> Unlock After-Dark mode
    await page.getByRole('tab', { name: /NSFW/i }).click();
    await expect(page.getByText('18+ After-Dark Verification')).toBeVisible();
    await page.getByRole('button', { name: /I am 18\+/i }).click();
    await expect(page.getByText('After-Dark Truth or Dare')).toBeVisible();
    await shot(page, 'play-couple-nsfw-desktop.png');

    expect(consoleErrors).toEqual([]);
  });

  test('mobile Play World layout has zero overflow', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chromium', 'Mobile Play check');
    await setupPlayMocks(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/play', { waitUntil: 'networkidle' });
    const portal = page.getByRole('dialog', { name: 'Entering GenX Play World' });
    await portal.click({ timeout: 1000 }).catch(() => {});
    await expect(portal).toBeHidden();
    await expect(page.getByRole('heading', { name: /Neon Rail Rush/i, level: 1 })).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'play-online-mobile.png');
  });
});
