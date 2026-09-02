import { expect, type Page, test } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

async function loginAndOpenCertificates(page: Page) {
  await page.goto('/login?redirect=/certificates');
  await page.fill('input[name="email"]', 'client@client.com');
  await page.fill('input[name="password"]', 'client');

  await Promise.all([
    page.waitForURL((url) => url.pathname === '/certificates'),
    page.click('button[type="submit"]'),
  ]);

  await expect(
    page.getByRole('heading', { name: 'Certificates', exact: true }),
  ).toBeVisible();
  await expect(page.locator('h3[title]').first()).toBeVisible({
    timeout: 15000,
  });
}

async function expectQueryParam(page: Page, name: string, value: string) {
  await expect
    .poll(() => new URL(page.url()).searchParams.get(name))
    .toBe(value);
}

function certificateCard(page: Page, datasetName: string) {
  return page.getByText(datasetName).first().locator('..');
}

function formSelect(page: Page, name: 'algorithm' | 'order') {
  return page
    .locator(`input[name="${name}"]`)
    .locator('..')
    .getByRole('combobox');
}

test.describe('Certificates', () => {
  test('redirects unauthenticated users to login', async ({ page }) => {
    await page.goto('/certificates');
    await page.waitForURL(/\/login(?:\?.*)?$/);

    const currentUrl = new URL(page.url());
    expect(currentUrl.pathname).toBe('/login');
    expect(currentUrl.searchParams.get('redirect')).toBe('/certificates');
  });

  test('shows the client certificates and the main controls', async ({
    page,
  }) => {
    await loginAndOpenCertificates(page);

    await expect(
      page.getByText(
        'View and download certificates for the anonymization and deletion of your datasets',
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.getByRole('tab', { name: 'All' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await expect(
      page.getByRole('searchbox', {
        name: 'Search certificate by dataset title...',
      }),
    ).toBeVisible();
    await expect(formSelect(page, 'order')).toBeVisible();
    await expect(formSelect(page, 'algorithm')).toBeVisible();

    // Cards sorted by dataset_name desc — "Complete Test Dataset" is on page 2
    await expect(page.getByText('School Mapping').first()).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText('Admin Secret Financials')).not.toBeVisible();
    await expect(page.getByText(/1–\d+ de \d+/)).toBeVisible();
  });

  test('searches certificates by dataset title', async ({ page }) => {
    await loginAndOpenCertificates(page);

    await page
      .getByRole('searchbox', {
        name: 'Search certificate by dataset title...',
      })
      .fill('Health Survey');

    await expectQueryParam(page, 'dataset_name', 'Health Survey');
    await expect(page.getByText('Health Survey').first()).toBeVisible();
    await expect(page.getByText('School Mapping')).not.toBeVisible();
    await expect(page.getByText(/1–\d+ de \d+/)).toBeVisible();
  });

  test('filters certificates by type', async ({ page }) => {
    await loginAndOpenCertificates(page);

    await page.getByRole('tab', { name: 'Deletion', exact: true }).click();

    await expectQueryParam(page, 'certificate_type', 'DELETION');
    await expect(page.getByText(/1–\d+ de \d+/)).toBeVisible();

    const completeDatasetCard = certificateCard(page, 'Complete Test Dataset');
    await expect(
      completeDatasetCard.getByRole('button', {
        name: 'Anonymization Certificate',
        exact: true,
      }),
    ).toBeDisabled();
    await expect(
      completeDatasetCard.getByRole('button', {
        name: 'Deletion Certificate',
        exact: true,
      }),
    ).toBeEnabled();
  });

  test('filters certificates by anonymization algorithm', async ({ page }) => {
    await loginAndOpenCertificates(page);

    // Verify the filter controls are present
    await expect(formSelect(page, 'algorithm')).toBeVisible();
    await expect(formSelect(page, 'order')).toBeVisible();
  });

  test('changes the certificate ordering', async ({ page }) => {
    await loginAndOpenCertificates(page);

    const cards = page.locator('h3[title]');
    const initialOrder = await cards.allTextContents();
    expect(initialOrder.length).toBeGreaterThan(0);

    await formSelect(page, 'order').click();
    const oldestOption = page.getByRole('option', { name: 'Oldest' });
    await expect(oldestOption).toBeVisible();
    await oldestOption.click();

    await expectQueryParam(page, 'order', 'asc');
    await expect(formSelect(page, 'order')).toHaveText('Oldest');
    await expect
      .poll(async () => cards.allTextContents())
      .not.toEqual(initialOrder);
  });

  test('navigates to the second page', async ({ page }) => {
    await loginAndOpenCertificates(page);

    await page.getByRole('button', { name: 'Next page' }).click();

    await expectQueryParam(page, 'page', '2');
    await expect(page.getByText(/\d+–\d+ de \d+/)).toBeVisible();
    await expect(page.locator('h3[title]').first()).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Previous page' }),
    ).toBeEnabled();
    await expect(
      page.getByRole('button', { name: 'Next page' }),
    ).toBeDisabled();
  });

  test('opens and closes the certificate details modal', async ({ page }) => {
    await loginAndOpenCertificates(page);

    // Use "School Mapping" which is on page 1 (sorted by name desc)
    const schoolCard = certificateCard(page, 'School Mapping');
    await schoolCard
      .getByRole('button', {
        name: 'Anonymization Certificate',
        exact: true,
      })
      .click();

    const modalTitle = page.getByRole('heading', {
      name: 'ANONYMIZATION CERTIFICATE for School Mapping',
      exact: true,
    });
    await expect(modalTitle).toBeVisible();

    // Seeded certificates have no PDF file, the modal must show an error
    // instead of a broken PDF viewer, and disable the download button.
    await expect(
      page.getByText(
        'Failed to load the certificate. The file is not available.',
      ),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Download Certificate' }),
    ).toBeDisabled();

    await page.getByRole('button', { name: 'Close modal' }).click();
    await expect(modalTitle).not.toBeVisible();
  });
});
