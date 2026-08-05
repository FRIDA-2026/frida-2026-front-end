import { expect, test } from '@playwright/test';

// Shares the client@client.com user with other parallel specs; the backend
// rotates (single-use) refresh tokens, so retry a racy refresh attempt
test.describe.configure({ retries: 2 });

// A JWT whose exp claim is in the past; the middleware only decodes the payload
function expiredJwt(): string {
  const header = Buffer.from(
    JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
  ).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      sub: '1',
      role: 'CLIENT',
      type: 'access',
      exp: Math.floor(Date.now() / 1000) - 3600,
    }),
  ).toString('base64url');
  return `${header}.${payload}.garbage-signature`;
}

async function loginAsClient(page: import('@playwright/test').Page) {
  await page.goto('/login');
  await page.fill('input[name="email"]', 'client@client.com');
  await page.fill('input[name="password"]', 'client');
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/datasets/);
}

test('expired access token is refreshed automatically', async ({ page }) => {
  await loginAsClient(page);

  const expired = expiredJwt();
  await page.context().clearCookies({ name: 'access_token' });
  await page
    .context()
    .addCookies([
      { name: 'access_token', value: expired, url: new URL(page.url()).origin },
    ]);

  await page.goto('/certificates');
  await page.waitForURL(/\/certificates/);

  const cookies = await page.context().cookies();
  const newAccess = cookies.find((c) => c.name === 'access_token')?.value ?? '';
  expect(newAccess).not.toBe('');
  expect(newAccess).not.toBe(expired);
  await expect(page.locator('nav img[alt="datasets"]')).toBeVisible();
});

test('revoked refresh token redirects to login', async ({ page }) => {
  await loginAsClient(page);

  const origin = new URL(page.url()).origin;
  await page.context().clearCookies();
  await page.context().addCookies([
    { name: 'access_token', value: expiredJwt(), url: origin },
    { name: 'refresh_token', value: 'revoked-garbage', url: origin },
    { name: 'role', value: 'CLIENT', url: origin },
  ]);

  await page.goto('/datasets');
  await page.waitForURL(/\/login/);
});
