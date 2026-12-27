/* The browser tests: the built site, served on this machine, opened in three
   engines and at phone size. */
import { defineConfig, devices } from '@playwright/test';

const PORT = 4173;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  /* never retried into green, in CI or here: a test that sometimes fails is fixed */
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  snapshotPathTemplate: 'tests/e2e/__screenshots__/{platform}/{arg}{ext}',
  /* threshold is how far one pixel's colour may move before it counts as
     changed. Playwright's 0.2 let a dark bar drawn across a dark card pass
     unseen (0.36); 0.05 caught it and stayed steady over five runs. */
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, threshold: 0.05, animations: 'disabled' } },
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
    viewport: { width: 1700, height: 900 },
    colorScheme: 'dark',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node tools/serve.ts --build --port ${PORT}`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1700, height: 900 } } },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1700, height: 900 } },
      /* the offline copy runs here too, since Firefox runs the worker and a navigation
         it copies with no-cache must reach the network (security.md SEC-038); but
         Playwright cannot switch Firefox's worker offline, so not what needs that */
      testIgnore: [/visual\.spec/, /folder\.spec/],
      grepInvert: /@network-off/,
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1700, height: 900 },
        /* On Windows, WebKit's browser process takes the trace's pictures of every
           open tab all the time, even of a still page: with two tabs at this size
           one round trip to a page grew from 3 ms to 200, and the test that holds
           two tabs open ran out of its 30 s with no step hanging (2026-12-27).
           The trace keeps the page's own state at each step, not the film strip. */
        ...(process.platform === 'win32' ? { trace: { mode: 'retain-on-failure', screenshots: false } } : {}),
      },
      testIgnore: [/visual\.spec/, /offline\.spec/, /folder\.spec/],
    },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: [/narrow\.spec/, /pages\.spec/, /a11y\.spec/] },
    { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: [/narrow\.spec/, /pages\.spec/] },
  ],
});
