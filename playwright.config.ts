import { defineConfig, devices } from '@playwright/test';

// Local: builds are served by `astro preview` on port 4321.
// Live:  BASE_URL=https://dmv.adatepe.dev pnpm test:e2e
const baseURL = process.env.BASE_URL ?? 'http://localhost:4321';
const local = !process.env.BASE_URL;

export default defineConfig({
  testDir: './tests/e2e',
  // keep Playwright's own artifacts separate so screenshot folders survive test runs
  outputDir: './test-results/pw',
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: {
    baseURL,
    locale: 'de-DE',
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: local
    ? {
        command: 'pnpm exec astro preview --port 4321',
        url: 'http://localhost:4321',
        reuseExistingServer: true,
        timeout: 60_000,
      }
    : undefined,
});
