import { test, expect, type Request } from '@playwright/test';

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

/**
 * Mocks the two-phase upload flow at the Next proxy level (POST upload
 * returns a task handle, task polls to SUCCESS, schema from preview) so
 * tests don't need a running celery worker.
 */
async function mockUploadFlow(page: import('@playwright/test').Page) {
  await page.route('**/api/datasets/*/upload', async (route) => {
    // small delay so the 'Uploading...' state stays visible for asserts
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'PROCESSING',
        task_id: 'upload-task-1',
        message: 'File uploaded (0.01MB). Processing queued.',
      }),
    });
  });
  let uploadPolls = 0;
  await page.route('**/api/tasks/upload-task-1', async (route) => {
    uploadPolls += 1;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        task_id: 'upload-task-1',
        type: 'ANONYMIZATION',
        status: uploadPolls < 2 ? 'PROCESSING' : 'SUCCESS',
        result: null,
        meta_data: { progress: 100, stage: 'complete', file_size_mb: 0.01 },
      }),
    });
  });
  await page.route('**/api/datasets/*/preview', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        total_rows: 2,
        total_columns: 2,
        preview_rows: [{ name: 'Ana', age: 30 }],
        columns: [
          {
            name: 'name',
            dtype: 'categorical',
            count: 2,
            unique: 2,
            null_count: 0,
            top_values: [],
            min_value: null,
            max_value: null,
            mean: null,
          },
          {
            name: 'age',
            dtype: 'numeric',
            count: 2,
            unique: 2,
            null_count: 0,
            top_values: [],
            min_value: 18,
            max_value: 92,
            mean: 55,
          },
        ],
      }),
    });
  });
}

const COLUMN_SUGGESTIONS_ROUTE = '**/api/datasets/*/column-suggestions';

function isColumnSuggestionsRequest(request: Request) {
  return (
    request.method() === 'POST' &&
    /\/api\/datasets\/[^/]+\/column-suggestions$/.test(
      new URL(request.url()).pathname,
    )
  );
}

test.describe('Ask AI column suggestions', () => {
  test.beforeEach(async ({ page }) => {
    const tag = await createDataset(page);
    await mockUploadFlow(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.getByRole('link', { name: /Upload dataset for/ }).click();
    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.getByRole('button', { name: 'Ask AI' }).press('Enter');
    await expect(
      page.getByRole('dialog', { name: 'Column Description' }),
    ).toBeVisible();
  });

  test('keeps keyboard focus off background controls and returns to the editor on cancel', async ({
    page,
  }) => {
    const requests: Request[] = [];
    page.on('request', (request) => {
      if (isColumnSuggestionsRequest(request)) requests.push(request);
    });

    const editor = page.getByRole('dialog', { name: 'Column Description' });
    expect(await editor.evaluate((el) => el.closest('form'))).toBeNull();
    const description = editor.getByRole('textbox', {
      name: 'Description for name',
      exact: true,
    });
    await description.fill('Full name');

    const editorConfirm = editor.getByRole('button', {
      name: 'Confirm',
      exact: true,
    });
    await editorConfirm.press('Enter');

    const warning = page.getByRole('dialog', { name: 'Proceed anyways?' });
    const cancel = warning.getByRole('button', { name: 'Cancel' });
    await expect(warning).toHaveAccessibleDescription(
      'There is still 1 column with missing description.',
    );
    await expect(cancel).toBeFocused();

    await page.keyboard.press('Tab');
    await expect(
      warning.getByRole('button', { name: 'Confirm' }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    // Chromium may move focus to browser chrome, which leaves body active.
    expect(
      await warning.evaluate(
        (dialog) =>
          dialog.contains(document.activeElement) ||
          document.activeElement === document.body,
      ),
    ).toBe(true);

    await cancel.press('Enter');
    await expect(warning).toBeHidden();
    await expect(editorConfirm).toBeFocused();
    await expect(description).toHaveValue('Full name');

    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(warning).toBeHidden();
    await expect(editorConfirm).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(editor).toBeHidden();
    await expect(
      page.getByRole('button', { name: 'Ask AI', exact: true }),
    ).toBeFocused();
    expect(requests).toHaveLength(0);
  });

  test('shows recommended tags and selects recommended columns after requesting suggestions', async ({
    page,
  }) => {
    let releaseResponse!: () => void;
    const responseReleased = new Promise<void>((resolve) => {
      releaseResponse = resolve;
    });
    let capturedPayload: unknown = null;

    await page.route(COLUMN_SUGGESTIONS_ROUTE, async (route) => {
      capturedPayload = route.request().postDataJSON();
      await responseReleased;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { column_name: 'name', should_anonymize: true },
          { column_name: 'age', should_anonymize: false },
        ]),
      });
    });

    const editor = page.getByRole('dialog', { name: 'Column Description' });
    await editor
      .getByRole('textbox', { name: 'Description for name', exact: true })
      .fill('Full name');
    await editor
      .getByRole('textbox', { name: 'Description for age', exact: true })
      .fill('Age in years');

    const requestPromise = page.waitForRequest(isColumnSuggestionsRequest);
    const responsePromise = page.waitForResponse((response) =>
      isColumnSuggestionsRequest(response.request()),
    );

    await editor.getByRole('button', { name: 'Confirm', exact: true }).click();
    await expect(editor).toBeHidden();
    await expect(
      page.getByRole('dialog', { name: 'Proceed anyways?' }),
    ).toBeHidden();

    await requestPromise;
    const loadingTrigger = page.getByRole('button', { name: 'Asking AI...' });
    await expect(loadingTrigger).toBeDisabled();
    await expect(loadingTrigger).toHaveAttribute('aria-busy', 'true');

    releaseResponse();
    await responsePromise;

    expect(capturedPayload).toEqual({
      columns: [
        { column_name: 'name', column_description: 'Full name' },
        { column_name: 'age', column_description: 'Age in years' },
      ],
    });

    const nameCard = page.locator('div.grid.grid-cols-3 button', {
      hasText: 'name',
    });
    const ageCard = page.locator('div.grid.grid-cols-3 button', {
      hasText: 'age',
    });

    await expect(
      nameCard.getByText('recommended', { exact: true }),
    ).toBeVisible();
    await expect(ageCard.getByText('recommended', { exact: true })).toHaveCount(
      0,
    );

    const selectRecommended = page.getByRole('button', {
      name: 'Select All Recommended',
    });
    await expect(selectRecommended).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Ask AI', exact: true }),
    ).toBeHidden();

    await selectRecommended.click();
    await expect(nameCard).toHaveAttribute('aria-pressed', 'true');
    await expect(ageCard).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByText('Define Parameters')).toBeVisible();
  });

  test('shows an error toast and keeps the Ask AI trigger when suggestions fail', async ({
    page,
  }) => {
    await page.route(COLUMN_SUGGESTIONS_ROUTE, async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Recommendation service unavailable' }),
      });
    });

    const editor = page.getByRole('dialog', { name: 'Column Description' });
    await editor
      .getByRole('textbox', { name: 'Description for name', exact: true })
      .fill('Full name');
    await editor
      .getByRole('textbox', { name: 'Description for age', exact: true })
      .fill('Age in years');

    await Promise.all([
      page.waitForResponse((response) =>
        isColumnSuggestionsRequest(response.request()),
      ),
      editor.getByRole('button', { name: 'Confirm', exact: true }).click(),
    ]);

    await expect(editor).toBeHidden();
    await expect(
      page.getByText('Recommendation service unavailable'),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Ask AI', exact: true }),
    ).toBeEnabled();
    await expect(
      page.getByRole('button', { name: 'Select All Recommended' }),
    ).toBeHidden();
    await expect(page.getByText('recommended', { exact: true })).toHaveCount(0);
  });

  test('keeps the Ask AI trigger and existing selection when no columns are recommended', async ({
    page,
  }) => {
    await page.route(COLUMN_SUGGESTIONS_ROUTE, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    const editor = page.getByRole('dialog', { name: 'Column Description' });
    await page.keyboard.press('Escape');
    await expect(editor).toBeHidden();

    const ageCard = page.locator('div.grid.grid-cols-3 button', {
      hasText: 'age',
    });
    await ageCard.click();
    await expect(ageCard).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: 'Ask AI', exact: true }).click();
    await expect(editor).toBeVisible();

    await editor
      .getByRole('textbox', { name: 'Description for name', exact: true })
      .fill('Full name');
    await editor
      .getByRole('textbox', { name: 'Description for age', exact: true })
      .fill('Age in years');

    await Promise.all([
      page.waitForResponse((response) =>
        isColumnSuggestionsRequest(response.request()),
      ),
      editor.getByRole('button', { name: 'Confirm', exact: true }).click(),
    ]);

    await expect(editor).toBeHidden();
    await expect(
      page.getByRole('button', { name: 'Ask AI', exact: true }),
    ).toBeEnabled();
    await expect(
      page.getByRole('button', { name: 'Select All Recommended' }),
    ).toBeHidden();
    await expect(page.getByText('recommended', { exact: true })).toHaveCount(0);
    await expect(ageCard).toHaveAttribute('aria-pressed', 'true');
  });
});

// ── Sprint 4: Algorithm listing ──────────────────────────────────────

test.describe('Sprint 4 — Algorithm listing', () => {
  test('anonymization page shows algorithm options', async ({ page }) => {
    test.setTimeout(30000);
    const tag = await createDataset(page);

    await mockUploadFlow(page);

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
    await page.getByRole('button', { name: 'Select All', exact: true }).click();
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

test.describe('Sprint 3/5 — Upload and column extraction', () => {
  test('uploading a file shows its columns and the loading state', async ({
    page,
  }) => {
    const tag = await createDataset(page);

    await mockUploadFlow(page);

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
    await expect(page.getByText('Uploading...')).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('Processing...')).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('Processing...')).toBeHidden({
      timeout: 10000,
    });

    await expect(page.getByRole('checkbox', { name: 'Hour' })).toBeVisible();
    await expect(page.getByRole('checkbox', { name: 'Age' })).toBeVisible();
  });

  test('uploading an unsupported format shows an actionable error', async ({
    page,
  }) => {
    const tag = await createDataset(page);

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);
    await page.waitForTimeout(3000);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'data.xyz',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from('nope'),
    });
    await expect(page.getByText(/Unsupported format/)).toBeVisible({
      timeout: 5000,
    });
    await expect(page.getByText('No file selected')).toBeVisible();
  });
});

// ── Sprint 9: Differential Privacy ───────────────────────────────────

test.describe('Sprint 9 — Differential Privacy', () => {
  test('DP page mentions epsilon parameter', async ({ page }) => {
    const tag = await createDataset(page);

    await mockUploadFlow(page);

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

    await page.getByRole('button', { name: 'Select All', exact: true }).click();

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

    await mockUploadFlow(page);

    await page.route(
      '**/api/anonymization/*/anonymize-with-profile',
      async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            task_id: 'guided-task-1',
          }),
        });
      },
    );

    let guidedPolls = 0;
    await page.route('**/api/tasks/guided-task-1', async (route) => {
      guidedPolls += 1;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          task_id: 'guided-task-1',
          type: 'ANONYMIZATION',
          status: guidedPolls < 2 ? 'PROCESSING' : 'SUCCESS',
          result: { rows_processed: 3 },
          meta_data: { progress: 100, stage: 'complete' },
        }),
      });
    });

    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });
    await page.getByRole('button', { name: 'Select All', exact: true }).click();

    const guidedTab = page.getByRole('tab', { name: 'Guided', exact: true });
    await guidedTab.click();
    await expect(guidedTab).toHaveAttribute('aria-selected', 'true');

    const highPrivacy = page.getByRole('radio', { name: 'High Privacy' });
    await highPrivacy.click();
    await expect(highPrivacy).toBeChecked();

    await page.getByRole('button', { name: 'Anonymize Dataset' }).click();
    await expect(
      page.getByText('Dataset sent for anonymization!'),
    ).toBeVisible();
    await page.waitForURL(/\/datasets\?view=mine/);
  });
});

// ── Sprint 5: Pipeline smoke ─────────────────────────────────────────

test.describe('Sprint 5 — Anonymization pipeline smoke', () => {
  test('can upload csv and see columns', async ({ page }) => {
    const tag = await createDataset(page);

    await mockUploadFlow(page);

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

    await expect(
      page.getByRole('button', { name: 'Select All', exact: true }),
    ).toBeVisible();
  });
});

// ── Sprint 3: Two-phase re-visit ────────────────────────────────────

test.describe('Sprint 3 — Two-phase re-visit', () => {
  test('re-visiting an UPLOADED dataset shows its columns without re-upload', async ({
    page,
  }) => {
    test.setTimeout(180000);
    const tag = await createDataset(page);

    // Real upload (no mocks): the celery worker converts the file and the
    // dataset reaches UPLOADED status in the background.
    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);

    await page.locator('input[type="file"]').setInputFiles({
      name: 'test.csv',
      mimeType: 'text/csv',
      buffer: smallCsv,
    });

    // Reload until columns appear: after a reload there is no file, so
    // visible column cards prove the UPLOADED server-side read works.
    let columnsVisible = false;
    for (let attempt = 0; attempt < 30 && !columnsVisible; attempt += 1) {
      await page.waitForTimeout(5000);
      await page.reload();
      columnsVisible =
        (await page.locator('div.grid.grid-cols-3 button').count()) > 0;
    }
    expect(columnsVisible).toBe(true);

    // Navigate away and back, no upload this time.
    await page.goto(`/datasets?view=mine&search=${tag}`);
    await page.waitForTimeout(1500);
    await page.locator(`a[aria-label*="Upload dataset for"]`).first().click();
    await page.waitForURL(/\/anonymization/);
    await expect(
      page.locator('div.grid.grid-cols-3 button').first(),
    ).toBeVisible({
      timeout: 15000,
    });

    // Already-uploaded dataset: no file input, and selecting a column
    // enables submission without re-uploading.
    await expect(page.locator('input[type="file"]')).toHaveCount(0);
    await page.locator('div.grid.grid-cols-3 button').first().click();
    await expect(
      page.getByRole('button', { name: 'Anonymize Dataset' }),
    ).toBeEnabled();
    await expect(page.getByText('Define Parameters')).toBeVisible();
  });
});
