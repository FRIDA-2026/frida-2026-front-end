import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';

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
  contentType: string,
) {
  await loginAs(page, 'client@client.com', 'client', '/datasets');
  await page.goto('/datasets?search=Complete%20Test%20Dataset');
  await page
    .getByRole('link', {
      name: 'View details for Complete Test Dataset',
    })
    .click();

  const downloadForm = page.locator('form[data-original-format]');
  const originalFormat = await downloadForm.getAttribute(
    'data-original-format',
  );
  expect(originalFormat).not.toBeNull();
  await expect(downloadForm.locator('input[name="file_format"]')).toHaveValue(
    originalFormat!,
  );

  const formatSelect = page.getByRole('combobox', { name: 'Format:' });
  await formatSelect.click();
  await page.getByRole('option', { name: label }).click();

  const responsePromise = page.waitForResponse((response) =>
    response.url().endsWith(`/download?format=${format}`),
  );
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: `Download ${label}` }).click();

  const response = await responsePromise;
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain(contentType);

  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(new RegExp(`\\.${format}$`));
}

test.describe('Dataset download', () => {
  test('downloads a dataset as CSV', async ({ page }) => {
    await verifyDownload(page, 'CSV', 'csv', 'text/csv');
  });

  test('downloads a dataset as JSON', async ({ page }) => {
    await verifyDownload(page, 'JSON', 'json', 'application/json');
  });

  test.skip('downloads a dataset as Excel', async ({ page }) => {
    await verifyDownload(
      page,
      'Excel',
      'xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
  });

  test('downloads a dataset as Parquet', async ({ page }) => {
    await verifyDownload(
      page,
      'Parquet',
      'parquet',
      'application/octet-stream',
    );
  });

  test('downloads a dataset as SQLite', async ({ page }) => {
    await verifyDownload(page, 'SQLite', 'sqlite', 'application/x-sqlite3');
  });
});

// ── Sprint 3: Dataset detail (original format) ───────────────────────

const BACKEND_URL = process.env.BACKEND_URL ?? 'http://backend:8000';
const PARQUET_MIME = 'application/octet-stream';

async function createMetadataOnlyDataset(
  page: import('@playwright/test').Page,
  t: string,
): Promise<number> {
  await page.waitForSelector('input[name="title"]', { timeout: 15000 });
  await page.fill('input[name="title"]', `Fmt ${t}`);
  await page.fill(
    'textarea[name="abstract"]',
    'Abstract for format detail test.',
  );
  await page.fill('textarea[name="description"]', 'Description.');
  await add3Keywords(page, t);
  await addOwner(page, 'Test', `Owner-${t}`);
  await page.click('button[type="submit"]');
  await expect(page.getByText('Dataset Upload')).toBeVisible({
    timeout: 15000,
  });
  await page.getByRole('button', { name: 'Continue now' }).click();
  await page.waitForURL(/\/anonymization/);
  const datasetId = Number(new URL(page.url()).pathname.split('/')[2]);
  expect(Number.isInteger(datasetId)).toBeTruthy();
  return datasetId;
}

async function accessToken(page: import('@playwright/test').Page) {
  // The login action sets httpOnly cookies asynchronously; a hard
  // navigation before they land redirects to /login.
  await expect
    .poll(async () =>
      (await page.context().cookies()).some((c) => c.name === 'access_token'),
    )
    .toBe(true);
  const cookie = (await page.context().cookies()).find(
    (c) => c.name === 'access_token',
  );
  expect(cookie).toBeDefined();
  return cookie!.value;
}

async function pollDatasetStatus(
  page: import('@playwright/test').Page,
  datasetId: number,
  token: string,
  expected: string,
) {
  await expect
    .poll(
      async () => {
        const res = await page.request.get(
          `${BACKEND_URL}/api/v1/datasets/${datasetId}/`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!res.ok()) return null;
        const body = (await res.json()) as { status: string };
        return body.status;
      },
      { timeout: 90000, intervals: [2000, 5000] },
    )
    .toBe(expected);
}

async function uploadViaBackend(
  page: import('@playwright/test').Page,
  datasetId: number,
  token: string,
) {
  // Parquet is used instead of Excel: the backend on develop has the
  // Parquet reader merged but not the Excel reader yet (card 3.1).
  const buffer = readFileSync('tests/e2e/fixtures/sample.parquet');
  const res = await page.request.post(
    `${BACKEND_URL}/api/v1/anonymization/${datasetId}/upload`,
    {
      headers: { Authorization: `Bearer ${token}` },
      multipart: {
        file: { name: 'sample.parquet', mimeType: PARQUET_MIME, buffer },
      },
    },
  );
  expect(res.ok()).toBeTruthy();
}

test.describe('Sprint 3 — Dataset detail: original format', () => {
  test.describe.configure({ timeout: 180000 });

  test('detail page does not show the original format badge when metadata only', async ({
    page,
  }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    const t = tag();
    const datasetId = await createMetadataOnlyDataset(page, t);
    await accessToken(page);

    await page.goto(`/datasets/${datasetId}`);
    await expect(page.getByRole('heading', { level: 2 })).toContainText(
      `Fmt ${t}`,
    );
    await expect(page.getByText('CSV', { exact: true })).not.toBeVisible();
  });

  test('UPLOADED status renders in the sidebar and list', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    const t = tag();
    const datasetId = await createMetadataOnlyDataset(page, t);
    const token = await accessToken(page);

    await uploadViaBackend(page, datasetId, token);
    await pollDatasetStatus(page, datasetId, token, 'UPLOADED');

    await page.goto(`/datasets/${datasetId}`);
    await expect(page.getByText('Uploaded', { exact: true })).toBeVisible();
    await expect(page.getByText('Parquet', { exact: true })).toBeVisible();

    await page.goto(`/datasets?view=mine&search=${t}`);
    await expect(page.getByText('Uploaded', { exact: true })).toBeVisible();
  });

  test('download defaults to the original format', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    const t = tag();
    const datasetId = await createMetadataOnlyDataset(page, t);
    const token = await accessToken(page);

    await uploadViaBackend(page, datasetId, token);
    await pollDatasetStatus(page, datasetId, token, 'UPLOADED');

    const anon = await page.request.post(
      `${BACKEND_URL}/api/v1/anonymization/${datasetId}/proportional`,
      {
        headers: { Authorization: `Bearer ${token}` },
        form: { columns: 'id,name,age', alpha: '0.5' },
      },
    );
    expect(anon.ok()).toBeTruthy();
    await pollDatasetStatus(page, datasetId, token, 'PROCESSED');

    await page.goto(`/datasets/${datasetId}`);
    await expect(
      page.getByRole('button', { name: 'Download Parquet' }),
    ).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download Parquet' }).click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.parquet$/);
  });
});
