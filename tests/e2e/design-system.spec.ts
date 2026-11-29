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

test('design-system gallery and sample home preview across viewports and themes', async ({ page }) => {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/design-system', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Atelier Obsidian & Alabaster' })).toBeVisible();
  await assertNoHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Open Modal' }).click();
  await expect(page.getByRole('dialog', { name: 'Editorial Post Details' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Editorial Post Details' })).toBeHidden();

  await page.getByRole('button', { name: 'Open Sheet' }).click();
  await expect(page.getByRole('dialog', { name: 'Post Options' })).toBeVisible();
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog', { name: 'Post Options' })).toBeHidden();

  await page.getByRole('button', { name: 'Like' }).click();
  await expect(page.getByText('1,421 likes')).toBeVisible();

  await page.getByRole('button', { name: 'Next slide' }).first().click();
  await expect(page.getByText('2/3').first()).toBeVisible();

  await page.getByRole('button', { name: 'Toast' }).click();
  const toastAlert = page.getByRole('alert').filter({ hasText: 'Saved to collection' });
  await expect(toastAlert).toBeVisible();
  await page.getByRole('button', { name: 'Dismiss' }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, 'ds-gallery-dark-desktop.png');

  await page.getByRole('tab', { name: 'Sample Home Screen' }).click();
  await expect(page.getByLabel('Stories tray')).toBeVisible();
  await expect(page.getByLabel('Account and suggestions')).toBeVisible();
  await assertNoHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Next slide' }).first().click();
  await expect(page.getByText('2/3').first()).toBeVisible();
  await page.getByRole('button', { name: 'Like post' }).first().click();
  await expect(page.getByText('1,285 likes')).toBeVisible();

  const followBtn = page.getByRole('button', { name: 'Follow', exact: true }).first();
  await followBtn.click();
  await expect(page.getByRole('button', { name: 'Following', exact: true }).first()).toBeVisible();

  const commentInput = page.getByPlaceholder('Add a comment…');
  await commentInput.fill('Clean framing!');
  await page.getByRole('button', { name: 'Post', exact: true }).click();
  await expect(page.getByText('Clean framing!')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await shot(page, 'ds-home-dark-desktop.png');

  await page.getByRole('button', { name: 'Alabaster' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-resolved-theme', 'light');
  await page.waitForTimeout(250);
  await shot(page, 'ds-home-light-desktop.png');

  await page.setViewportSize({ width: 900, height: 1024 });
  await expect(page.getByLabel('Account and suggestions')).toBeHidden();
  await assertNoHorizontalOverflow(page);
  await page.waitForTimeout(200);
  await shot(page, 'ds-home-light-tablet.png');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Obsidian' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-resolved-theme', 'dark');
  await expect(page.getByLabel('Mobile navigation')).toBeVisible();
  await assertNoHorizontalOverflow(page);
  await page.waitForTimeout(250);
  await shot(page, 'ds-home-dark-mobile.png');

  expect(consoleErrors).toEqual([]);
  expect(pageErrors).toEqual([]);
});
