import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Sprint 2 — Admin user pages', () => {
  test('unauthenticated user redirected from /admin/users', async ({ page }) => {
    await page.goto('/admin/users');
    await page.waitForURL(/\/login/);
  });

  test('admin login succeeds (not on login page after submit)', async ({ page }) => {
    await page.goto('/login?redirect=/datasets');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    // After login, should not be on /login
    await page.waitForFunction(() => !window.location.href.includes('/login'));
    expect(page.url()).not.toContain('/login');
  });
});
