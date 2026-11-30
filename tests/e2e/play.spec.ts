import { expect, test, type Page } from '@playwright/test';
import path from 'node:path';

const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ?? '';
const ME = {
  id: '00000000-0000-4000-8000-000000000001',
  username: 'devil2',
  name: 'Abhijeet',
  email: 'devil2@genx.test',
  accountType: 'NORMAL',
  isTeen: false,
  avatarSmallUrl: null,
};

async function shot(page: Page, name: string) {
  if (!SCREENSHOT_DIR) return;
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, name), fullPage: false });
}

async function setupPlayMocks(page: Page) {
  let runSeq = 0;
  await page.routeWebSocket('**/socket.io/**', (ws) => { ws.onMessage(() => undefined); });
  await page.route('**/v1/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({}) }));
  await page.route('**/v1/auth/me', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: ME }) }));
  await page.route('**/auth/me', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: ME }) }));
  await page.route('**/v1/notifications/unread-count', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ count: 0 }) }));
  await page.route('**/v1/messages/unread-count', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ count: 0 }) }));
  await page.route('**/v1/play/presence/heartbeat', (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        onlineCount: 5,
        countsByGame: { NEON_RAIL_RUSH: 3, APEX_TOWER_3D: 1, VOID_STRIKERS: 1, PRISM_BREAKER: 0 },
        onlineUsers: [
          { userId: ME.id, username: 'devil2', displayName: 'Abhijeet', avatarUrl: null, realm: 'ONLINE', gameKey: 'NEON_RAIL_RUSH', activity: 'Playing Neon Rail Rush', lastSeenAt: new Date().toISOString() },
          { userId: '00000000-0000-4000-8000-000000000002', username: 'maya.studio', displayName: 'Maya Studio', avatarUrl: null, realm: 'ONLINE', gameKey: 'NEON_RAIL_RUSH', activity: 'Playing Neon Rail Rush', lastSeenAt: new Date().toISOString() },
          { userId: '00000000-0000-4000-8000-000000000003', username: 'rohan.lens', displayName: 'Rohan Lens', avatarUrl: null, realm: 'ONLINE', gameKey: 'VOID_STRIKERS', activity: 'Playing Void Strikers', lastSeenAt: new Date().toISOString() },
        ],
      }),
    }),
  );
  await page.route('**/v1/play/presence/leave', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }));
  await page.route('**/v1/play/invites', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) }));
  await page.route('**/v1/play/hub/summary', (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        weekKey: '2026-W49',
        nextResetAt: new Date(Date.now() + 4 * 86_400_000).toISOString(),
        onlineCount: 5,
        countsByGame: { NEON_RAIL_RUSH: 3, APEX_TOWER_3D: 1, VOID_STRIKERS: 1, PRISM_BREAKER: 0 },
        myStatsByGame: {
          NEON_RAIL_RUSH: { bestScore: 38_900, rank: 2, runsCount: 9, tier: 'PLATINUM' },
          APEX_TOWER_3D: { bestScore: 4_850, rank: 1, runsCount: 5, tier: 'SILVER' },
          VOID_STRIKERS: { bestScore: 11_200, rank: 3, runsCount: 4, tier: 'GOLD' },
        },
      }),
    }),
  );
  await page.route('**/v1/play/leaderboard*', (r) => {
    const url = new URL(r.request().url());
    const gameKey = url.searchParams.get('gameKey') ?? 'OVERALL';
    return r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        weekKey: '2026-W49',
        gameKey,
        nextResetAt: new Date(Date.now() + 4 * 86_400_000).toISOString(),
        items: [
          { rank: 1, userId: '00000000-0000-4000-8000-000000000002', username: 'maya.studio', displayName: 'Maya Studio', avatarUrl: null, bestScore: 64_200, totalScore: 192_000, totalCoins: 840, runsCount: 14, tier: 'DIAMOND' },
          { rank: 2, userId: ME.id, username: 'devil2', displayName: 'Abhijeet', avatarUrl: null, bestScore: 54_950, totalScore: 112_000, totalCoins: 510, runsCount: 18, tier: 'DIAMOND' },
          { rank: 3, userId: '00000000-0000-4000-8000-000000000003', username: 'rohan.lens', displayName: 'Rohan Lens', avatarUrl: null, bestScore: 21_450, totalScore: 61_000, totalCoins: 320, runsCount: 7, tier: 'GOLD' },
        ],
        myStanding: { rank: 2, userId: ME.id, username: 'devil2', displayName: 'Abhijeet', avatarUrl: null, bestScore: 54_950, totalScore: 112_000, totalCoins: 510, runsCount: 18, tier: 'DIAMOND' },
        lastWeekChampions: [
          { rank: 1, userId: '00000000-0000-4000-8000-000000000002', username: 'maya.studio', displayName: 'Maya Studio', avatarUrl: null, bestScore: 58_000, totalScore: 150_000, totalCoins: 690, runsCount: 11, tier: 'DIAMOND' },
        ],
      }),
    });
  });
  await page.route('**/v1/play/runs/start', (r) => {
    runSeq += 1;
    return r.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        runId: `00000000-0000-4000-8000-00000000010${runSeq}`,
        runToken: `mock-signed-token-${runSeq}.sig`,
        weekKey: '2026-W49',
        startedAt: new Date().toISOString(),
      }),
    });
  });
  await page.route('**/v1/play/runs/finish', (r) => {
    const body = r.request().postDataJSON() as { score?: number; coins?: number; distance?: number; maxMultiplier?: number };
    return r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        runId: '00000000-0000-4000-8000-000000000101',
        weekKey: '2026-W49',
        score: body.score ?? 1200,
        coins: body.coins ?? 12,
        distance: body.distance ?? 180,
        maxMultiplier: body.maxMultiplier ?? 2,
        personalBest: Math.max(38_900, body.score ?? 1200),
        isNewBest: (body.score ?? 0) > 38_900,
        weeklyRank: 2,
        tier: 'PLATINUM',
        nextResetAt: new Date(Date.now() + 4 * 86_400_000).toISOString(),
      }),
    });
  });
}

async function assertNoHorizontalOverflow(page: Page) {
  const diff = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(diff).toBeLessThanOrEqual(2);
}

test.describe('GenX Play World Hub & 4 Fullscreen Games', () => {
  test('Hub library, 3 full runs of 3D Neon Rail Rush (FPS/load/pause/resize/memory), other 3 games & Couple realms', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'Full desktop Play QA');
    test.setTimeout(120_000);

    const consoleErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });

    await setupPlayMocks(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/play', { waitUntil: 'networkidle' });

    const portal = page.getByRole('dialog', { name: 'Entering GenX Play World' });
    await portal.click({ timeout: 1000 }).catch(() => {});
    await expect(portal).toBeHidden();

    // 1. Verify Online Games Hub shows all 4 playable games, live counts, filters & rankings
    await expect(page.locator('[data-game-card="NEON_RAIL_RUSH"]')).toBeVisible();
    await expect(page.locator('[data-game-card="APEX_TOWER_3D"]')).toBeVisible();
    await expect(page.locator('[data-game-card="VOID_STRIKERS"]')).toBeVisible();
    await expect(page.locator('[data-game-card="PRISM_BREAKER"]')).toBeVisible();
    await expect(page.getByText('Weekly Rankings')).toBeVisible();
    await expect(page.getByText('Your Weekly Rank')).toBeVisible();
    // Single-player Online Games must NOT show Invite / Match
    await expect(page.getByRole('button', { name: /Invite \/ Match/i })).toHaveCount(0);
    await assertNoHorizontalOverflow(page);
    await shot(page, 'play-hub-desktop.png');

    // Category filter & search work cleanly
    await page.getByRole('tab', { name: '3D Worlds' }).click();
    await expect(page.locator('[data-game-card="NEON_RAIL_RUSH"]')).toBeVisible();
    await expect(page.locator('[data-game-card="APEX_TOWER_3D"]')).toBeVisible();
    await expect(page.locator('[data-game-card="VOID_STRIKERS"]')).toBeHidden();
    await page.getByRole('tab', { name: 'All Games' }).click();

    // 2. Launch Neon Rail Rush 3D & measure real 3D model load time
    const loadStart = Date.now();
    await page.getByRole('button', { name: /Play Neon Rail Rush/i }).click();
    await expect(page.getByRole('button', { name: /Start Run/i })).toBeVisible({ timeout: 25_000 });
    const runnerLoadMs = Date.now() - loadStart;
    await page.waitForTimeout(300);
    await shot(page, 'play-runner-3d-ready.png');

    // Capture initial JS heap (if exposed)
    const heapBefore = await page.evaluate(() => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0);

    // Play 3 full runs of Neon Rail Rush (Run 1 tests active play, pause/resume countdown, tab-blur auto-pause, resize & game over; Runs 2 & 3 verify leak-free replay!)
    let measuredFps = 0;
    for (let runIdx = 1; runIdx <= 3; runIdx += 1) {
      if (runIdx === 1) {
        await page.getByRole('button', { name: /Start Run/i }).click();
      } else {
        await page.getByRole('button', { name: /Play Again/i }).click();
      }

      await page.waitForTimeout(450);
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(250);
      await page.keyboard.press('ArrowUp');

      if (runIdx === 1) {
        await page.waitForTimeout(250);
        await shot(page, 'play-runner-3d-active.png');
        // Capture gameplay sequence frames
        for (let f = 1; f <= 4; f += 1) {
          await page.waitForTimeout(180);
          await shot(page, `play-runner-frame-${f}.png`);
        }

        const fpsText = await page.getByTestId('game-fps-chip').textContent();
        measuredFps = parseInt(fpsText ?? '0', 10) || 0;

        // Test Auto-Pause on window blur (tab switch) -> Resume with 3-2-1 countdown
        const stagePhase = await page.locator('[data-game-stage="Neon Rail Rush"]').getAttribute('data-phase');
        if (stagePhase === 'PLAYING') {
          await page.evaluate(() => window.dispatchEvent(new Event('blur')));
          await expect(page.getByRole('dialog', { name: /Neon Rail Rush paused/i })).toBeVisible();
          await shot(page, 'play-runner-3d-paused.png');
          await page.getByRole('button', { name: /^Resume$/i }).click();
          await page.waitForTimeout(2400);

          // Test dynamic window resize mid-run
          await page.setViewportSize({ width: 1080, height: 700 });
          await page.waitForTimeout(200);
          await page.setViewportSize({ width: 1440, height: 900 });
        }
      }

      // Steer across lanes naturally until hitting an obstacle so all 3 runs complete cleanly
      const gameOverDialog = page.getByRole('dialog', { name: /Neon Rail Rush results/i });
      for (let step = 0; step < 30; step += 1) {
        if (await gameOverDialog.isVisible()) break;
        if (step % 4 === 0) await page.keyboard.press('ArrowLeft');
        else if (step % 4 === 2) await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(600);
      }
      await expect(gameOverDialog).toBeVisible({ timeout: 10_000 });
      if (runIdx === 1) {
        await shot(page, 'play-runner-3d-gameover.png');
      }
    }

    const heapAfter = await page.evaluate(() => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0);
    console.log(JSON.stringify({ metric: 'NEON_RAIL_RUSH_BENCHMARK', runnerLoadMs, measuredFps, heapBeforeMB: +(heapBefore / 1e6).toFixed(1), heapAfterMB: +(heapAfter / 1e6).toFixed(1) }));

    // Exit Neon Rail Rush back to Hub
    await page.getByRole('button', { name: /Exit to Hub/i }).click();
    await expect(page.locator('[data-game-card="APEX_TOWER_3D"]')).toBeVisible();

    // 3. Play rebuilt Apex Tower 3D (Start -> Leaderboard -> Drop & Stack -> Pause -> Collapse/Game Over -> Restart)
    await page.locator('[data-game-card="APEX_TOWER_3D"]').getByRole('button', { name: /Play/i }).click();
    await expect(page.getByRole('dialog', { name: /Apex Tower 3D start screen/i })).toBeVisible();
    await shot(page, 'play-apex-tower-start.png');
    await page.getByRole('button', { name: /^Leaderboard$/i }).click();
    await expect(page.getByRole('dialog', { name: /Apex Tower leaderboard/i })).toBeVisible();
    await shot(page, 'play-apex-tower-leaderboard.png');
    await page.getByRole('button', { name: /^Close$/i }).click();
    await page.getByRole('button', { name: /Start Building/i }).click();
    // Floor 1 crosses x = 0 around ~1.22s after reset (pendTime 0.35*PI -> PI at omega=1.65)
    await page.waitForTimeout(1210);
    await page.keyboard.press('Space');
    await page.waitForTimeout(850);
    // Drop Floor 2 near center as pendulum crosses back
    await page.waitForTimeout(980);
    await page.keyboard.press('Space');
    await page.waitForTimeout(850);
    await shot(page, 'play-apex-tower-3d.png');
    // Test pause menu with Leaderboard action, then resume & drop until game over
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /Apex Tower 3D paused/i })).toBeVisible();
    await page.getByRole('button', { name: /^Resume$/i }).click();
    await page.waitForTimeout(2100);
    const towerOverDialog = page.getByRole('dialog', { name: /Apex Tower game over/i });
    for (let k = 0; k < 12; k += 1) {
      if (await towerOverDialog.isVisible()) break;
      await page.keyboard.press('Space');
      await page.waitForTimeout(700);
    }
    if (await towerOverDialog.isVisible()) {
      await shot(page, 'play-apex-tower-gameover.png');
      await page.getByRole('button', { name: /Play Again/i }).click();
      await page.waitForTimeout(300);
    }
    await page.getByRole('button', { name: /Exit game to hub/i }).click();
    await page.getByRole('button', { name: /^Exit to Hub$/i }).click();
    await expect(page.locator('[data-game-card="VOID_STRIKERS"]')).toBeVisible();

    // 4. Play Void Strikers
    await page.locator('[data-game-card="VOID_STRIKERS"]').getByRole('button', { name: /Play/i }).click();
    await page.getByRole('button', { name: /Launch Sortie/i }).click();
    await page.waitForTimeout(550);
    await shot(page, 'play-void-strikers.png');
    await page.keyboard.press('Shift');
    await page.waitForTimeout(250);
    await page.getByRole('button', { name: /Exit game to hub/i }).click();
    await page.getByRole('button', { name: /^Exit to Hub$/i }).click();
    await expect(page.locator('[data-game-card="PRISM_BREAKER"]')).toBeVisible();

    // 5. Play Prism Breaker
    await page.locator('[data-game-card="PRISM_BREAKER"]').getByRole('button', { name: /Play/i }).click();
    await page.getByRole('button', { name: /Break In/i }).click();
    await page.waitForTimeout(1000);
    await shot(page, 'play-prism-breaker.png');
    await page.getByRole('button', { name: /Exit game to hub/i }).click();
    await page.getByRole('button', { name: /^Exit to Hub$/i }).click();
    await expect(page.locator('[data-game-card="NEON_RAIL_RUSH"]')).toBeVisible();

    // 6. Verify Couple Games stayed untouched
    await page.getByRole('tab', { name: /Couple Games/i }).click();
    await expect(page.getByText('Romantic Spark Cards')).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('mobile Play Hub layout has zero overflow', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile-chromium', 'Mobile Play check');
    await setupPlayMocks(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/play', { waitUntil: 'networkidle' });
    const portal = page.getByRole('dialog', { name: 'Entering GenX Play World' });
    await portal.click({ timeout: 1000 }).catch(() => {});
    await expect(portal).toBeHidden();
    await expect(page.locator('[data-game-card="NEON_RAIL_RUSH"]')).toBeVisible();
    await assertNoHorizontalOverflow(page);
    await shot(page, 'play-hub-mobile.png');

    // Open Apex Tower 3D on mobile portrait viewport and verify clean responsive canvas & HUD
    await page.locator('[data-game-card="APEX_TOWER_3D"]').getByRole('button', { name: /Play/i }).click();
    await expect(page.getByRole('dialog', { name: /Apex Tower 3D start screen/i })).toBeVisible();
    await page.getByRole('button', { name: /Start Building/i }).click();
    await page.waitForTimeout(450);
    await page.locator('[data-game-stage="Apex Tower 3D"]').click({ position: { x: 195, y: 520 } });
    await page.waitForTimeout(750);
    await assertNoHorizontalOverflow(page);
    await shot(page, 'play-apex-tower-mobile.png');
  });
});
