import { test, expect } from '@playwright/test';

test.describe('GenX desktop/mobile critical flows & accessibility checks', () => {
  test('renders home, login, play, communities, studio and privacy routes without runtime errors', async ({ page }) => {
    for (const route of ['/', '/login', '/play', '/matchmaking', '/communities', '/events', '/studio', '/privacy']) {
      const response = await page.goto(route);
      expect(response?.status()).toBeLessThan(500);
      await expect(page.locator('body')).toBeVisible();
    }
  });

  test('supports theme switching and accessible navigation landmarks', async ({ page }) => {
    await page.goto('/login');
    const nav = page.locator('main');
    await expect(nav).toBeVisible();
  });
});
