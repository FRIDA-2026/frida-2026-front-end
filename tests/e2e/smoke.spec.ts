import { test, expect } from '@playwright/test';

test.describe('smoke', () => {
  test('login as seeded client and see datasets page', async ({ page }) => {
    await page.goto('/login?redirect=/datasets');

    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');

    // After login, redirect to /datasets.
    await page.waitForURL(/\/datasets/);
    await expect(page.locator('h1, h2')).toContainText(/Dataset/i);
  });
});
