import { test, expect } from '@playwright/test';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Sprint 2 — Admin user pages', () => {
  test('unauthenticated user redirected from /admin/users', async ({
    page,
  }) => {
    await page.goto('/admin/users');
    await page.waitForURL(/\/login/);
  });

  test('admin login succeeds (not on login page after submit)', async ({
    page,
  }) => {
    await page.goto('/login?redirect=/datasets');
    await page.fill('input[name="email"]', 'admin@admin.com');
    await page.fill('input[name="password"]', 'admin');
    await page.click('button[type="submit"]');
    // After login, should not be on /login
    await page.waitForFunction(() => !window.location.href.includes('/login'));
    expect(page.url()).not.toContain('/login');
  });
});

test('admin user list page renders correctly', async ({ page }) => {
  // Login
  await page.goto('/login?redirect=/admin/users');

  await page.fill('input[name="email"]', 'admin@admin.com');
  await page.fill('input[name="password"]', 'admin');
  await page.click('button[type="submit"]');

  // Espera abrir a página
  await page.waitForURL(/\/admin\/users/);

  // Cabeçalho
  await expect(
    page.getByRole('heading', { name: 'User Management' }),
  ).toBeVisible();

  // Barra de pesquisa
  await expect(page.getByPlaceholder('Search by email...')).toBeVisible();

  // Tabela
  await expect(page.locator('table')).toBeVisible();

  // Colunas
  await expect(page.getByText('Name')).toBeVisible();
  await expect(page.getByText('Email')).toBeVisible();
  await expect(page.getByText('Role')).toBeVisible();
  await expect(page.getByText('Status')).toBeVisible();

  // Pelo menos um usuário carregado
  await expect(
    page.getByRole('cell', { name: 'admin@admin.com' }),
  ).toBeVisible();
  await expect(
    page.getByRole('cell', { name: 'client@client.com' }),
  ).toBeVisible();

  // Paginação
  await expect(page.getByText('Items per page:')).toBeVisible();
});
