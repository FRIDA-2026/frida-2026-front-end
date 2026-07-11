import { test, expect } from '@playwright/test';
import crypto from 'node:crypto';

const BACKEND = process.env.BACKEND_URL || 'http://backend:8000';
const API = `${BACKEND}/api/v1`;
const TEST_PASSWORD = 'T3st!Pass123';

test.describe('smoke', () => {
  let testEmail: string;

  test.beforeAll(async ({ request }) => {
    testEmail = `test-${crypto.randomUUID()}@e2e.local`;

    const res = await request.post(`${API}/auth/register`, {
      data: {
        email: testEmail,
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

    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', TEST_PASSWORD);
    await page.click('button[type="submit"]');

    // After login, redirect to /datasets.
    await page.waitForURL(/\/datasets/);
    await expect(page.locator('h1, h2')).toContainText(/Dataset/i);
  });
});
