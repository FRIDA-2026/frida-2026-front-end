import { test, expect } from '@playwright/test';

const tag = () => Date.now().toString(36);
test.use({ storageState: { cookies: [], origins: [] } });

// ── Helpers ──────────────────────────────────────────────────────────

async function addKeyword(
  page: import('@playwright/test').Page,
  keyword: string,
) {
  const input = page.getByLabel('Keywords');
  await input.fill(keyword);
  await input.press('Enter');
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
  await page.getByRole('button', { name: 'Add Owner' }).click();
  await page.waitForSelector('input[name="first_name"]', { timeout: 5000 });
  await page.fill('input[name="first_name"]', firstName);
  await page.fill('input[name="last_name"]', lastName);
  await page.getByRole('button', { name: 'Add Owner', exact: true }).click();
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
    await expect(page.getByLabel('Keywords')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add Owner' })).toBeVisible();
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

  test('create dataset -> Continue now -> redirects to anonymization', async ({
    page,
  }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await page.waitForSelector('input[name="title"]', { timeout: 15000 });
    const t = tag();
    await page.fill('input[name="title"]', `Continue ${t}`);
    await page.fill('textarea[name="abstract"]', 'Abstract for continue flow.');
    await page.fill('textarea[name="description"]', 'Description.');
    await add3Keywords(page, t);
    await addOwner(page, 'Test', `Owner-${t}`);
    await page.click('button[type="submit"]');
    await expect(page.getByText('Dataset Upload')).toBeVisible({
      timeout: 15000,
    });
    await page.getByRole('button', { name: /Continue now/ }).click();
    await page.waitForURL(/\/datasets\/\d+\/anonymization/);
  });
});

test.describe('Dataset creation — UI structure', () => {
  test('renders subtitle and all form sections', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await expect(
      page.getByRole('heading', { name: 'Dataset Creation' }),
    ).toBeVisible();
    await expect(
      page.getByText(
        'Provide the metadata that will identify and describe your dataset.',
      ),
    ).toBeVisible();
    for (const section of [
      'Basic Information',
      'Categorization',
      'Ownership',
    ]) {
      await expect(page.getByRole('heading', { name: section })).toBeVisible();
    }
  });

  test('shows instruction placeholders on text inputs', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await expect(
      page.getByPlaceholder('Give the dataset a clear, descriptive name'),
    ).toBeVisible();
    await expect(
      page.getByPlaceholder(
        "Summarize the dataset's content and purpose in a few sentences",
      ),
    ).toBeVisible();
    await expect(
      page.getByPlaceholder(
        'Describe how the data was collected, structured and can be used',
      ),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Add Owner' }).click();
    await expect(
      page.getByPlaceholder("Enter the owner's first name"),
    ).toBeVisible();
    await expect(
      page.getByPlaceholder("Enter the owner's last name"),
    ).toBeVisible();
    await expect(page.getByPlaceholder('0000-0001-2345-6789')).toBeVisible();
  });

  test('cover image can be selected and removed', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
      'base64',
    );
    await page.setInputFiles('input[name="image_file"]', {
      name: 'cover.png',
      mimeType: 'image/png',
      buffer: png,
    });
    await expect(page.getByText('cover.png')).toBeVisible();
    await page.getByRole('button', { name: 'Remove Cover Image' }).click();
    await expect(page.getByText('cover.png')).toBeHidden();
    await expect(
      page.getByText('Click to upload or drag and drop a file.'),
    ).toBeVisible();
  });

  test('submitting empty shows required errors and typing clears them', async ({
    page,
  }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await page.click('button[type="submit"]');
    for (const message of [
      'Title is required',
      'Abstract is required',
      'Description is required',
      'At least 3 keywords required',
      'At least 1 owner is required',
    ]) {
      await expect(page.getByText(message)).toBeVisible({ timeout: 15000 });
    }
    const title = page.locator('input[name="title"]');
    await expect(title).toHaveAttribute('data-error', 'true');
    await title.fill('A valid title');
    await expect(page.getByText('Title is required')).toBeHidden();
    await expect(title).not.toHaveAttribute('data-error', 'true');
  });
});

test.describe('Dataset creation — owners & keywords', () => {
  test('owner form validates required fields and Enter adds the owner', async ({
    page,
  }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await page.getByRole('button', { name: 'Add Owner' }).click();
    await page.getByRole('button', { name: 'Add Owner', exact: true }).click();
    await expect(page.getByText('First name is required.')).toBeVisible();
    await expect(page.getByText('Last name is required.')).toBeVisible();
    await page.fill('input[name="first_name"]', 'Ada');
    await page.fill('input[name="last_name"]', 'Lovelace');
    await page.locator('input[name="last_name"]').press('Enter');
    await expect(page.getByText('Ada Lovelace')).toBeVisible();
    await expect(page.locator('input[name="first_name"]')).toBeHidden();
  });

  test('owner can be removed with the X button', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    await addOwner(page, 'Grace', 'Hopper');
    await page.getByRole('button', { name: 'Remove Owner 1' }).click();
    await expect(page.getByText('Grace')).toBeHidden();
    await expect(page.getByText('No owners added yet.')).toBeVisible();
  });

  test('keyword can be added and removed', async ({ page }) => {
    await loginAs(page, 'admin@admin.com', 'admin', '/datasets/create');
    const kw = `kw-${tag()}`;
    const input = page.getByLabel('Keywords');
    await input.fill(kw);
    await input.press('Enter');
    await expect(page.getByText(kw).first()).toBeVisible();
    await page.getByRole('button', { name: `Remove ${kw}` }).click();
    await expect(page.getByText(kw)).toBeHidden();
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

    test('downloads a dataset as Excel', async ({ page }) => {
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
});
