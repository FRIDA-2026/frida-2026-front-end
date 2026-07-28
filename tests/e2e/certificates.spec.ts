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
}

async function expectQueryParam(page: Page, name: string, value: string) {
  await expect
    .poll(() => new URL(page.url()).searchParams.get(name))
    .toBe(value);
}

function certificateCard(page: Page, datasetName: string) {
  return page
    .getByRole('heading', { name: datasetName, exact: true })
    .locator('..');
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

    await expect(
      page.getByRole('heading', {
        name: 'Complete Test Dataset',
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByText('Admin Secret Financials')).not.toBeVisible();
    await expect(page.getByText('1–6 de 7', { exact: true })).toBeVisible();
  });

  test('searches certificates by dataset title', async ({ page }) => {
    await loginAndOpenCertificates(page);

    await page
      .getByRole('searchbox', {
        name: 'Search certificate by dataset title...',
      })
      .fill('Pesquisa de Saúde');

    await expectQueryParam(page, 'dataset_name', 'Pesquisa de Saúde');
    await expect(
      page.getByRole('heading', {
        name: 'Pesquisa de Saúde',
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Complete Test Dataset',
        exact: true,
      }),
    ).not.toBeVisible();
    await expect(page.getByText('1–1 de 1', { exact: true })).toBeVisible();
  });

  test('filters certificates by type', async ({ page }) => {
    await loginAndOpenCertificates(page);

    await page.getByRole('tab', { name: 'Deletion', exact: true }).click();

    await expectQueryParam(page, 'certificate_type', 'DELETION');
    await expect(page.getByText('1–2 de 2', { exact: true })).toBeVisible();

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

    await formSelect(page, 'algorithm').click();
    await page
      .getByRole('option', { name: 'Differential Privacy (Laplace)' })
      .click();

    await expectQueryParam(page, 'algorithm', 'differential_privacy');
    await expect(formSelect(page, 'algorithm')).toHaveText(
      'Differential Privacy (Laplace)',
    );
    await expect(
      page.getByRole('heading', {
        name: 'Censo Demográfico 2026',
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Pesquisa de Saúde',
        exact: true,
      }),
    ).not.toBeVisible();
  });

  test('changes the certificate ordering', async ({ page }) => {
    await loginAndOpenCertificates(page);

    const cards = page.locator('h3[title]');
    const initialOrder = await cards.allTextContents();

    await formSelect(page, 'order').click();
    await page.getByRole('option', { name: 'Oldest' }).click();

    await expectQueryParam(page, 'order', 'desc');
    await expect(formSelect(page, 'order')).toHaveText('Oldest');
    await expect
      .poll(async () => cards.allTextContents())
      .not.toEqual(initialOrder);
  });

  test('navigates to the second page', async ({ page }) => {
    test.fail(
      true,
      'The certificates endpoint currently overwrites the requested offset with page=1.',
    );

    await loginAndOpenCertificates(page);

    await page.getByRole('button', { name: 'Next page' }).click();

    await expectQueryParam(page, 'offset', '6');
    await expect(page.getByText('7–7 de 7', { exact: true })).toBeVisible();
    await expect(page.locator('h3[title]')).toHaveCount(1);
    await expect(
      page.getByRole('button', { name: 'Previous page' }),
    ).toBeEnabled();
    await expect(
      page.getByRole('button', { name: 'Next page' }),
    ).toBeDisabled();
  });

  test('opens and closes the certificate details modal', async ({ page }) => {
    await loginAndOpenCertificates(page);

    const completeDatasetCard = certificateCard(page, 'Complete Test Dataset');
    await completeDatasetCard
      .getByRole('button', {
        name: 'Anonymization Certificate',
        exact: true,
      })
      .click();

    const modalTitle = page.getByRole('heading', {
      name: 'ANONYMIZATION CERTIFICATE for Complete Test Dataset',
      exact: true,
    });
    await expect(modalTitle).toBeVisible();

    const certificateFrame = page.getByTitle(
      'ANONYMIZATION certificate for Complete Test Dataset',
    );
    await expect(certificateFrame).toBeVisible();
    await expect(certificateFrame).toHaveAttribute(
      'src',
      /\/api\/certificates\/\d+\/file$/,
    );

    await page.getByRole('button', { name: 'Close modal' }).click();
    await expect(modalTitle).not.toBeVisible();
  });
});
