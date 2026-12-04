import { test, expect } from '@playwright/test';
import { ROUTES } from './routes';

for (const path of ROUTES) {
  test(`loads ${path} without console errors and without horizontal overflow at 375px`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize({ width: 375, height: 812 });
    const res = await page.goto(path);
    expect(res?.status(), `${path} status`).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} horizontal overflow in px`).toBeLessThanOrEqual(0);
    expect(errors, `${path} console errors`).toEqual([]);
  });
}

test('unknown path returns the 404 page', async ({ page }) => {
  const res = await page.goto('/gibt-es-nicht/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Falsche Richtung.' })).toBeVisible();
});

test('robots, sitemap and security.txt name the canonical origin', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://dmv.adatepe.dev/sitemap.xml');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('<loc>https://dmv.adatepe.dev/</loc>');
  const sec = await (await request.get('/.well-known/security.txt')).text();
  expect(sec).toContain('Canonical: https://dmv.adatepe.dev/.well-known/security.txt');
});

test('pages carry canonical and OpenGraph metadata', async ({ page }) => {
  await page.goto('/pruefung/');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://dmv.adatepe.dev/pruefung/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://dmv.adatepe.dev/og.png');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
});
