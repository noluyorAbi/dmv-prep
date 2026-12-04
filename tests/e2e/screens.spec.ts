import { test } from '@playwright/test';

// Visual review helper, not an assertion suite: SCREENS=1 pnpm test:e2e screens
const WIDTHS = [375, 390, 768, 1280];
const PAGES = ['/', '/lernen/', '/lernen/signs/', '/pruefung/', '/wiederholen/', '/karteikarten/', '/fortschritt/', '/fahrpruefung/', '/real-id/', '/termin/', '/faq/'];

test.describe('screenshots', () => {
  test.skip(!process.env.SCREENS, 'set SCREENS=1 to capture screenshots');
  for (const scheme of ['light', 'dark'] as const) {
    for (const w of WIDTHS) {
      test(`${scheme} ${w}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.setViewportSize({ width: w, height: w < 700 ? 844 : 900 });
        for (const p of PAGES) {
          await page.goto(p);
          await page.evaluate(() => document.fonts.ready);
          const name = p === '/' ? 'home' : p.replaceAll('/', '_').replace(/^_|_$/g, '');
          await page.screenshot({ path: `test-results/screens/${scheme}-${w}-${name}.png`, fullPage: true });
        }
        // quiz in progress (question + feedback)
        await page.goto('/lernen/signs/');
        await page.getByRole('button', { name: /Übung starten/ }).click();
        await page.locator('.qcard .opt').nth(1).click();
        await page.waitForTimeout(700);
        await page.screenshot({ path: `test-results/screens/${scheme}-${w}-quiz-feedback.png`, fullPage: false });
      });
    }
  }
});
