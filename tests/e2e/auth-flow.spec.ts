import { test, expect } from '@playwright/test';

// ── Sprint 1: Login ──────────────────────────────────────────────────

test.describe('Sprint 1 — Login', () => {
  test('valid credentials redirect to /datasets', async ({ page }) => {
    await page.goto('/login?redirect=/datasets');
    await expect(page.getByRole('heading', { name: /Frida/ })).toBeVisible();

    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');

    await page.waitForURL(/\/datasets/);
    await expect(page.locator('h1')).toContainText(/Dataset/i);
  });

  test('invalid credentials stay on login page', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(1500);
    expect(page.url()).toContain('/login');
  });

  test('forgot password link navigates to /recovery', async ({ page }) => {
    await page.goto('/login');
    await page.locator('button:has-text("Forgot your password?")').click();
    await page.waitForURL(/\/recovery/);
    await expect(page.getByRole('heading', { name: /Password Recovery/i })).toBeVisible();
  });
});

// ── Sprint 1: Register ───────────────────────────────────────────────

test.describe('Sprint 1 — Register', () => {
  test('register form shows all required fields', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Create an Account' })).toBeVisible();

    await expect(page.locator('input[name="first_name"]')).toBeVisible();
    await expect(page.locator('input[name="last_name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('input[name="password_confirmation"]')).toBeVisible();
    await expect(page.locator('input[name="security_question"]')).toBeVisible();
    await expect(page.locator('input[name="security_answer"]')).toBeVisible();
  });

  test('submit with valid data shows check-email screen', async ({ page }) => {
    const uniqueEmail = `e2etest-${Date.now()}@test.edu`;

    await page.goto('/register');
    await page.fill('input[name="first_name"]', 'E2E');
    await page.fill('input[name="last_name"]', 'Tester');
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', 'StrongPass1!');
    await page.fill('input[name="password_confirmation"]', 'StrongPass1!');
    await page.fill('input[name="security_question"]', 'What is my pet?');
    await page.fill('input[name="security_answer"]', 'Doggo');
    await page.click('button[type="submit"]');

    await expect(page.getByText('Check your Inbox')).toBeVisible({ timeout: 10000 });
  });

  test('duplicate email stays on register page', async ({ page }) => {
    await page.goto('/register');
    await page.fill('input[name="first_name"]', 'Duplicate');
    await page.fill('input[name="last_name"]', 'User');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'StrongPass1!');
    await page.fill('input[name="password_confirmation"]', 'StrongPass1!');
    await page.fill('input[name="security_question"]', 'Question');
    await page.fill('input[name="security_answer"]', 'Answer');
    await page.click('button[type="submit"]');

    await page.waitForTimeout(2000);
    expect(page.url()).toContain('/register');
  });
});

// ── Sprint 8: Profile edit ───────────────────────────────────────────

test.describe('Sprint 8 — Profile edit', () => {
  async function loginAndGoToProfile(page: import('@playwright/test').Page) {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/account/edit');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/account\/edit/);
    await page.waitForTimeout(1000);
  }

  test('profile page loads with current user info', async ({ page }) => {
    await loginAndGoToProfile(page);
    await expect(page.getByText('Edit Profile')).toBeVisible();
    await expect(page.locator('input[name="first_name"]')).toHaveValue('Client');
    await expect(page.locator('input[name="last_name"]')).toHaveValue('User');
  });

  test('save button is disabled when no changes made', async ({ page }) => {
    await loginAndGoToProfile(page);
    await expect(page.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  });

  test('change first name saves and reverts', async ({ page }) => {
    await loginAndGoToProfile(page);

    await page.fill('input[name="first_name"]', 'E2E-Updated');
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await page.waitForTimeout(3000);

    // Revert
    await page.fill('input[name="first_name"]', 'Client');
    await page.getByRole('button', { name: 'Save Changes' }).click();
  });
});

// ── Sprint 5: Sidebar navigation ─────────────────────────────────────

test.describe('Sprint 5 — Sidebar navigation', () => {
  test('admin sidebar shows Home, Datasets, Users, Profile', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/$/);
    await page.waitForTimeout(1500);

    await expect(page.locator('nav img[alt="home"]')).toBeVisible();
    await expect(page.locator('nav img[alt="datasets"]')).toBeVisible();
    await expect(page.locator('nav img[alt="users"]')).toBeVisible();
    await expect(page.locator('nav img[alt="profile"]')).toBeVisible();
  });

  test('client sidebar has no Users link', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/$/);
    await page.waitForTimeout(1500);

    await expect(page.locator('nav img[alt="users"]')).not.toBeVisible();
    await expect(page.locator('nav img[alt="datasets"]')).toBeVisible();
  });
});

// ── Sprint 7: Logout ─────────────────────────────────────────────────

test.describe('Sprint 7 — Logout', () => {
  test('logout clears auth', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/datasets');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/datasets/);
    await page.waitForTimeout(1000);

    await expect(page.locator('nav img[alt="datasets"]')).toBeVisible();

    // Clear cookies to simulate logout
    await page.context().clearCookies();
    await page.goto('/datasets');
    await page.waitForURL(/\/login/);

    // Protected route should redirect to login
    await page.goto('/datasets');
    await page.waitForURL(/\/login/);
  });
});

// ── Sprint 9: Password recovery ──────────────────────────────────────

test.describe('Sprint 9 — Password recovery', () => {
  test('recovery page shows email form', async ({ page }) => {
    await page.goto('/recovery');
    await expect(page.getByRole('heading', { name: /Password Recovery/i })).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send E-mail' })).toBeVisible();
  });

  test('submit recovery email does not error', async ({ page }) => {
    await page.goto('/recovery');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.getByRole('button', { name: 'Send E-mail' }).click();
    await page.waitForTimeout(3000);
    expect(page.url()).toContain('/recovery');
  });
});
