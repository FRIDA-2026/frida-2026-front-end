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
    await expect(
      page.getByRole('heading', { name: /Password Recovery/i }),
    ).toBeVisible();
  });
});

// ── Sprint 1: Register ───────────────────────────────────────────────

test.describe('Sprint 1 — Register', () => {
  test('register form shows all required fields', async ({ page }) => {
    await page.goto('/register');
    await expect(
      page.getByRole('heading', { name: 'Create an Account' }),
    ).toBeVisible();

    await expect(page.locator('input[name="first_name"]')).toBeVisible();
    await expect(page.locator('input[name="last_name"]')).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(
      page.locator('input[name="password_confirmation"]'),
    ).toBeVisible();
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

    await expect(page.getByText('Check your Inbox')).toBeVisible({
      timeout: 10000,
    });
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
  async function loginAsClientAndGoToProfile(
    page: import('@playwright/test').Page,
  ) {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/account/edit');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/account\/edit/);
    await page.waitForTimeout(1000);
  }

  async function loginAsAdminAndGoToProfile(
    page: import('@playwright/test').Page,
  ) {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/account/edit');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/account\/edit/);
    await page.waitForTimeout(1000);
  }

  test('profile page shows correct title and subtitle', async ({ page }) => {
    await loginAsClientAndGoToProfile(page);
    await expect(
      page.getByRole('heading', { name: 'Profile', level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByText('View and update your account information.'),
    ).toBeVisible();
  });

  test('profile loads with current user info pre-filled', async ({ page }) => {
    await loginAsClientAndGoToProfile(page);
    await expect(page.locator('input[name="first_name"]')).toHaveValue(
      'Client',
    );
    await expect(page.locator('input[name="middle_name"]')).toHaveValue('');
    await expect(page.locator('input[name="last_name"]')).toHaveValue('User');
  });

  test('save button is disabled when no changes made', async ({ page }) => {
    await loginAsClientAndGoToProfile(page);
    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeDisabled();
  });

  test('save button becomes enabled after typing a change', async ({
    page,
  }) => {
    await loginAsClientAndGoToProfile(page);
    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeDisabled();
    await page.fill('input[name="first_name"]', 'Changed');
    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeEnabled();
  });

  test('client profile hides account details section', async ({ page }) => {
    await loginAsClientAndGoToProfile(page);
    await expect(
      page.locator('h3:has-text("Account Details")'),
    ).not.toBeVisible();
    await expect(page.locator('input[name="role_display"]')).not.toBeVisible();
    await expect(
      page.locator('input[name="status_display"]'),
    ).not.toBeVisible();
    await expect(page.locator('input[name="email_display"]')).toBeVisible();
    await expect(page.locator('input[name="email_display"]')).toBeDisabled();
  });

  test('admin self-profile shows account details section', async ({ page }) => {
    await loginAsAdminAndGoToProfile(page);
    await expect(page.locator('h3:has-text("Account Details")')).toBeVisible();
    await expect(page.locator('input[name="role_display"]')).toHaveValue(
      'Admin',
    );
    await expect(page.locator('input[name="status_display"]')).not.toBeEmpty();
  });

  test('read-only fields are disabled', async ({ page }) => {
    await loginAsAdminAndGoToProfile(page);
    await expect(page.locator('input[name="email_display"]')).toBeDisabled();
    await expect(page.locator('input[name="role_display"]')).toBeDisabled();
    await expect(page.locator('input[name="status_display"]')).toBeDisabled();
  });

  test('edit first name and save persists change', async ({ page }) => {
    await loginAsClientAndGoToProfile(page);

    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeDisabled();

    const current = await page.locator('input[name="first_name"]').inputValue();
    const newValue = current === 'Client' ? 'E2E-Updated' : 'Client';

    await page.fill('input[name="first_name"]', newValue);
    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeEnabled();
    await page.getByRole('button', { name: 'Save Changes' }).click();

    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeDisabled({ timeout: 10000 });

    await expect(page.getByText('Profile updated.').first()).toBeVisible();

    await expect(page.locator('nav button[title="Profile"]')).toContainText(
      newValue,
    );
    await page.reload();

    const nameInput = page.locator('input[name="first_name"]');
    await expect(nameInput).toHaveValue(newValue, { timeout: 10000 });

    await nameInput.click();
    await nameInput.clear();
    await nameInput.fill('Client');

    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeEnabled();
    await page.getByRole('button', { name: 'Save Changes' }).click();

    await expect(
      page.getByRole('button', { name: 'Save Changes' }),
    ).toBeDisabled({ timeout: 10000 });
    await expect(page.locator('input[name="first_name"]')).toHaveValue(
      'Client',
      {
        timeout: 10000,
      },
    );
  });

  test('back link navigates to /datasets', async ({ page }) => {
    await loginAsClientAndGoToProfile(page);
    await page.locator('a:has-text("Back")').click();
    await page.waitForURL(/\/datasets/);
  });

  test('form sections are rendered from FormSection component', async ({
    page,
  }) => {
    await loginAsClientAndGoToProfile(page);
    await expect(
      page.locator('h3:has-text("Personal Information")'),
    ).toBeVisible();
  });
});

// ── Sprint 5: Sidebar navigation ─────────────────────────────────────

test.describe('Sprint 5 — Sidebar navigation', () => {
  test('admin sidebar shows Datasets, Users and profile footer', async ({
    page,
  }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => url.pathname === '/datasets');
    await page.waitForTimeout(1500);

    await expect(page.locator('nav img[alt="datasets"]')).toBeVisible();
    await expect(page.locator('nav img[alt="users"]')).toBeVisible();
    await expect(page.locator('nav button[title="Profile"]')).toBeVisible();
    await expect(
      page.locator('nav').getByText('admin@admin.com'),
    ).toBeVisible();
  });

  test('client sidebar has no Users link', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => url.pathname === '/datasets');
    await page.waitForTimeout(1500);

    await expect(page.locator('nav img[alt="users"]')).not.toBeVisible();
    await expect(page.locator('nav img[alt="datasets"]')).toBeVisible();
    await expect(page.locator('nav button[title="Profile"]')).toBeVisible();
  });

  test('collapsing the sidebar keeps icons at full size', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/datasets');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    await page.waitForURL((url) => url.pathname === '/datasets');
    await page.waitForTimeout(1500);

    const nav = page.locator('nav');
    const datasetsIcon = nav.locator('img[alt="datasets"]');
    const datasetsLabel = nav.locator('span.flex.flex-col', {
      hasText: 'Datasets',
    });

    // Expanded: label visible (wrapper has width), icon at native size
    await expect
      .poll(async () => (await datasetsLabel.boundingBox())?.width ?? 0)
      .toBeGreaterThan(0);
    await expect
      .poll(async () => (await datasetsIcon.boundingBox())?.width)
      .toBe(24);
    const expandedIconX = Math.round(
      (await datasetsIcon.boundingBox())?.x ?? -1,
    );
    const expandedIconY = Math.round(
      (await datasetsIcon.boundingBox())?.y ?? -1,
    );

    // Collapsed: rail shrinks to 64px, label hides, icon must not shrink or move
    await nav.locator('button[aria-label="Collapse sidebar"]').click();
    await expect
      .poll(async () => (await datasetsLabel.boundingBox())?.width ?? 0)
      .toBe(0);
    await expect.poll(async () => (await nav.boundingBox())?.width).toBe(64);
    await expect
      .poll(async () => (await datasetsIcon.boundingBox())?.width)
      .toBe(24);
    await expect
      .poll(async () => Math.round((await datasetsIcon.boundingBox())?.x ?? -1))
      .toBe(expandedIconX);
    await expect
      .poll(async () => Math.round((await datasetsIcon.boundingBox())?.y ?? -1))
      .toBe(expandedIconY);

    // Expand again: label back. Slow the transition so the icon size is
    // sampled mid-animation (without shrink-0 it would squeeze to ~20px).
    await nav.evaluate((el) => {
      el.style.transitionDuration = '5000ms';
    });
    await nav.locator('button[aria-label="Expand sidebar"]').click();

    let minIconWidth = Number.POSITIVE_INFINITY;
    for (let i = 0; i < 20; i += 1) {
      const width = (await datasetsIcon.boundingBox())?.width;
      if (width != null) minIconWidth = Math.min(minIconWidth, width);
      await page.waitForTimeout(50);
    }
    expect(minIconWidth).toBeGreaterThanOrEqual(23);
    expect(minIconWidth).toBeLessThanOrEqual(25);

    await nav.evaluate((el) => {
      el.style.transitionDuration = '';
    });
    await expect
      .poll(async () => (await datasetsLabel.boundingBox())?.width ?? 0)
      .toBeGreaterThan(0);
  });
});

// ── Sprint 7: Logout ─────────────────────────────────────────────────

test.describe('Sprint 7 — Logout', () => {
  test('logout asks for confirmation and cancel keeps the session', async ({
    page,
  }) => {
    await page.context().clearCookies();
    await page.goto('/login?redirect=/datasets');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.fill('input[name="password"]', 'client');
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/datasets/);
    await page.waitForTimeout(1000);

    await page.locator('nav button[title="Logout"]').click();
    await expect(page.getByRole('heading', { name: 'Log out?' })).toBeVisible();

    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('nav button[title="Logout"]')).toBeVisible();

    await page.locator('nav button[title="Logout"]').click();
    await page.getByRole('button', { name: 'Log out', exact: true }).click();
    await page.waitForURL(/\/login/);
  });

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
    await expect(
      page.getByRole('heading', { name: /Password Recovery/i }),
    ).toBeVisible();
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Send E-mail' }),
    ).toBeVisible();
  });

  test('submit recovery email does not error', async ({ page }) => {
    await page.goto('/recovery');
    await page.fill('input[name="email"]', 'client@client.com');
    await page.getByRole('button', { name: 'Send E-mail' }).click();
    await page.waitForTimeout(3000);
    expect(page.url()).toContain('/recovery');
  });
});

// ── Sidebar session persistence ──────────────────────────────────────

test.describe('Sidebar session persistence', () => {
  test('keeps the sidebar user visible after a spurious auth:expire event', async ({
    page,
  }) => {
    await page.goto('/login?redirect=/datasets');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    // Strict match: /login?redirect=/datasets also contains "/datasets" as a query value.
    await page.waitForURL((url) => url.pathname === '/datasets');

    // The user is re-fetched on navigation, so the sidebar shows it right after
    // the client-side login redirect, without a full reload.
    const profileButton = page.getByTitle('Profile');
    await expect(profileButton).toBeVisible();

    // Simulate a stale 401 from an unrelated request while the session is valid.
    await page.evaluate(() => window.dispatchEvent(new Event('auth:expire')));

    // The client re-verifies with /api/me instead of blanking the sidebar.
    await expect(profileButton).toBeVisible();
  });
});
