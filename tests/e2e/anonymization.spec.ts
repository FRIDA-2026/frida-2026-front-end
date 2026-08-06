import { test, expect } from '@playwright/test';

const smallCsv = Buffer.from(
  [
    'name,age,email,phone',
    'Alice,30,alice@a.com,111',
    'Bob,40,bob@b.com,222',
    'Carol,35,carol@c.com,333',
  ].join('\n'),
);

test.use({ storageState: { cookies: [], origins: [] } });

// ── Helpers ──────────────────────────────────────────────────────────

async function addKeyword(
  page: import('@playwright/test').Page,
  keyword: string,
) {
  await page.locator('input[aria-label="Add keyword"]').fill(keyword);
  await page.locator('input[aria-label="Add keyword"]').press('Enter');
  await expect(page.getByText(keyword).first()).toBeVisible({ timeout: 5000 });
  await page.waitForTimeout(500);
}

async function add3Keywords(page: import('@playwright/test').Page, t: string) {
  await addKeyword(page, `kw-${t}`);
  await addKeyword(page, `test-${t}`);
  await addKeyword(page, `e2e-${t}`);
}

async function addOwner(
  page: import('@playwright/test').Page,
  firstName: string,
  lastName: string,
) {
  await page.locator('button:has-text("+ Add Owner")').click();
  await page.waitForSelector('input[name="first_name"]', { timeout: 5000 });
  await page.fill('input[name="first_name"]', firstName);
  await page.fill('input[name="last_name"]', lastName);
  await page.locator('.fixed button:has-text("Save")').first().click();
  await expect(page.getByText(firstName).first()).toBeVisible({
    timeout: 5000,
  });
  await page.waitForTimeout(500);
}

async function createDataset(
  page: import('@playwright/test').Page,
): Promise<string> {
  const tag = Date.now().toString(36);

  await page.goto('/login?redirect=/datasets/create');
  await page.fill('input[name="email"]', 'admin@admin.com');
  await page.fill('input[name="password"]', 'admin');
  await page.click('button[type="submit"]');
  // Wait for navigation to complete and the form to appear
  await page.waitForURL(/\/datasets\/create/, { timeout: 25000 });
  await page.waitForSelector('input[name="title"]', { timeout: 25000 });

  await page.fill('input[name="title"]', `Anon E2E ${tag}`);
  await page.fill(
    'textarea[name="abstract"]',
    'E2E anonymization test dataset.',
  );
  await page.fill('textarea[name="description"]', 'Full description.');
  await add3Keywords(page, tag);
  await addOwner(page, 'Test', `Owner-${tag}`);

  await page.click('button[type="submit"]');
  await expect(page.getByText('Dataset Upload')).toBeVisible({
    timeout: 15000,
  });
  await page.getByRole('button', { name: /Finish later/ }).click();
  await page.waitForURL(/\/datasets\?view=mine/);

  return tag;
}

// ── Sprint 4: Algorithm listing ──────────────────────────────────────

test.describe('Sprint 4 — Algorithm listing', () => {
  test('anonymization page shows algorithm options', async ({ page }) => {
    test.setTimeout(30000);
    const tag = await createDataset(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);

    const anonymizeLink = page
      .locator(`a[aria-label*="Upload dataset for"]`)
      .first();
    await expect(anonymizeLink).toBeVisible({ timeout: 10000 });
    await anonymizeLink.click();
    await page.waitForURL(/\/anonymization/);
    await page.waitForTimeout(3000);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.getByRole('checkbox', { name: 'Select all' }).check();
    await page.getByRole('tab', { name: 'Expert', exact: true }).click();

    const algorithmSelect = page.getByRole('combobox', {
      name: /Anonymization Algorithm/,
    });
    await expect(algorithmSelect).toBeVisible();
    await algorithmSelect.click();
    await expect(
      page.getByRole('option', { name: 'Proportional Masking' }),
    ).toBeVisible();
  });
});

// ── Sprint 3/5: Upload & column extraction ───────────────────────────

test.describe('Sprint 3/5 — CSV upload and column extraction', () => {
  test('upload CSV extracts column names', async ({ page }) => {
    const tag = await createDataset(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);
    await page.waitForTimeout(3000);

    const fileInput = page.locator('input[type="file"]');
    await fileInput.waitFor({ state: 'attached', timeout: 5000 });
    await fileInput.setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.waitForTimeout(5000);

    const body = (await page.textContent('body'))?.toLowerCase();
    expect(body).toContain('name');
    expect(body).toContain('age');
  });
});

// ── Sprint 9: Differential Privacy ───────────────────────────────────

test.describe('Sprint 9 — Differential Privacy', () => {
  test('DP page mentions epsilon parameter', async ({ page }) => {
    const tag = await createDataset(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);
    await page.waitForTimeout(3000);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.waitForTimeout(5000);

    const checkboxes = page.locator('input[type="checkbox"]');
    if ((await checkboxes.count()) > 0) {
      await checkboxes.first().check();
      await page.waitForTimeout(1000);
    }

    await page.getByRole('tab', { name: 'Expert', exact: true }).click();

    const algorithmSelect = page.getByRole('combobox', {
      name: /Anonymization Algorithm/,
    });
    await algorithmSelect.click();
    await page
      .getByRole('option', { name: 'Differential Privacy (Laplace)' })
      .click();

    await expect(page.locator('input[name="epsilon"]')).toBeVisible();
  });
});

// ── Guided anonymization ─────────────────────────────────────────────

test.describe('Guided anonymization', () => {
  test('can anonymize a CSV using a guided privacy level', async ({ page }) => {
    const tag = await createDataset(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.getByRole('checkbox', { name: 'Select all' }).check();

    const guidedTab = page.getByRole('tab', { name: 'Guided', exact: true });
    await guidedTab.click();
    await expect(guidedTab).toHaveAttribute('aria-selected', 'true');

    const highPrivacy = page.getByRole('radio', { name: 'High Privacy' });
    await highPrivacy.click();
    await expect(highPrivacy).toBeChecked();

    await page.getByRole('button', { name: 'Anonymize Dataset' }).click();
    await expect(
      page.getByText('[SIMULATED] Dataset sent for anonymization!'),
    ).toBeVisible();
    await page.waitForURL(/\/datasets\?view=all/);
  });
});

// ── Sprint 5: Pipeline smoke ─────────────────────────────────────────

test.describe('Sprint 5 — Anonymization pipeline smoke', () => {
  test('can upload csv and see columns', async ({ page }) => {
    const tag = await createDataset(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);
    await page.waitForTimeout(3000);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.waitForTimeout(5000);

    expect(
      await page.locator('input[type="checkbox"]').count(),
    ).toBeGreaterThan(0);
  });
});
