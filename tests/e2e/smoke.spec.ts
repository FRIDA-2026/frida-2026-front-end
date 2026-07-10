import { test, expect } from '@playwright/test';

const BACKEND = process.env.BACKEND_URL || 'http://backend:8000';
const API = `${BACKEND}/api/v1`;
const TEST_EMAIL = `test-${Date.now()}@e2e.local`;
const TEST_PASSWORD = 'T3st!Pass123';

test.describe('smoke', () => {
  test.beforeAll(async ({ request }) => {
    // Register a fresh user via the API.
    const res = await request.post(`${API}/auth/register`, {
      data: {
        email: TEST_EMAIL,
        password: TEST_PASSWORD,
        confirm_password: TEST_PASSWORD,
        first_name: 'E2E',
        last_name: 'Test',
        security_question: 'Pet name?',
        security_answer: 'Rex',
      },
    });
    expect(res.status()).toBe(201);
  });

  test('login and see datasets page', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[name="email"]', TEST_EMAIL);
    await page.fill('input[name="password"]', TEST_PASSWORD);
    await page.click('button[type="submit"]');

    // After login, redirect to /datasets.
    await page.waitForURL(/\/datasets/);
    await expect(page.locator('h1, h2')).toContainText(/Dataset/i);
  });
});
