import { test, expect } from '@playwright/test';

const tag = () => Date.now().toString(36);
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

async function loginAs(
  page: import('@playwright/test').Page,
  email: string,
  password: string,
  redirect: string,
) {
  await page.goto(`/login?redirect=${redirect}`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => url.pathname === redirect);
}

// ── Sprint 2/4: Dataset creation ─────────────────────────────────────

test.describe('Sprint 2/4 — Dataset creation', () => {
  test('create dataset form shows all required fields', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await expect(page.locator('textarea[name="abstract"]')).toBeVisible();
    await expect(page.locator('input[aria-label="Add keyword"]')).toBeVisible();
    await expect(page.locator('button:has-text("+ Add Owner")')).toBeVisible();
  });

  test('create metadata-only dataset shows modal', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await page.waitForSelector('input[name="title"]', { timeout: 15000 });
    const t = tag();
    await page.fill('input[name="title"]', `E2E Test ${t}`);
    await page.fill(
      'textarea[name="abstract"]',
      'Abstract for e2e metadata-only test.',
    );
    await page.fill('textarea[name="description"]', 'Description for test.');
    await add3Keywords(page, t);
    await addOwner(page, 'Test', `Owner-${t}`);
    await page.click('button[type="submit"]');
    await expect(page.getByText('Dataset Upload')).toBeVisible({
      timeout: 15000,
    });
    await expect(
      page.getByRole('button', { name: /Finish later/ }),
    ).toBeVisible({ timeout: 5000 });
  });

  test('create dataset -> Finish later -> redirects to /datasets', async ({
    page,
  }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await page.waitForSelector('input[name="title"]', { timeout: 15000 });
    const t = tag();
    await page.fill('input[name="title"]', `Later ${t}`);
    await page.fill('textarea[name="abstract"]', 'Abstract for later flow.');
    await page.fill('textarea[name="description"]', 'Description.');
    await add3Keywords(page, t);
    await addOwner(page, 'Test', `Owner-${t}`);
    await page.click('button[type="submit"]');
    await expect(page.getByText('Dataset Upload')).toBeVisible({
      timeout: 15000,
    });
    await page.getByRole('button', { name: /Finish later/ }).click();
    await page.waitForURL(/\/datasets\?view=mine/);
    await expect(
      page.getByRole('heading', { name: 'Datasets', exact: true }),
    ).toBeVisible();
  });
});

async function verifyDownload(
  page: import('@playwright/test').Page,
  label: string,
  format: string,
  extension: string,
  contentType: string,
  mockResponse = true,
) {
  await loginAs(page, 'client@client.com', 'client', '/datasets');
  await page.goto('/datasets?search=Complete%20Test%20Dataset');
  await page
    .getByRole('link', {
      name: 'View details for Complete Test Dataset',
    })
    .click();

  if (!mockResponse) {
    const datasetId = new URL(page.url()).pathname.split('/').pop();
    const response = await page.request.get(
      `/api/datasets/${datasetId}/download/${format}`,
    );

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toBe(contentType);
    expect(response.headers()['content-disposition']).toContain(
      `.${extension}`,
    );
    return;
  }

  await page.route(`**/api/datasets/*/download/${format}`, async (route) => {
    await route.fulfill({
      body: 'dataset',
      headers: {
        'Content-Disposition': `attachment; filename="dataset.${extension}"`,
        'Content-Type': contentType,
      },
    });
  });

  await page.getByRole('combobox', { name: 'Format:' }).click();
  await page.getByRole('option', { name: label }).click();

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith(`/download/${format}`),
  );
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: `Download ${label}` }).click();

  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe(contentType);

  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe(`dataset.${extension}`);
}

test.describe('Dataset download', () => {
  test('downloads a dataset as CSV', async ({ page }) => {
    await verifyDownload(page, 'CSV', 'csv', 'csv', 'text/csv');
  });

  test('downloads a dataset as JSON', async ({ page }) => {
    await verifyDownload(
      page,
      'JSON',
      'json',
      'json',
      'application/json',
      false,
    );
  });

  test('downloads a dataset as Excel', async ({ page }) => {
    await verifyDownload(
      page,
      'Excel',
      'xlsx',
      'xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      false,
    );
  });

  test('downloads a dataset as Parquet', async ({ page }) => {
    await verifyDownload(
      page,
      'Parquet',
      'parquet',
      'parquet',
      'application/octet-stream',
    );
  });

  test('downloads a dataset as SQLite', async ({ page }) => {
    await verifyDownload(
      page,
      'SQLite',
      'sqlite',
      'sqlite',
      'application/vnd.sqlite3',
      false,
    );
  });
});
