import { defineConfig, devices } from '@playwright/test';

// The built site, on its own port: `pnpm dev` uses 4321, and tests must never run against dev mode…
const PORT = 4322;
// …except drafts, which exist only in dev: drafts.spec.ts runs against `pnpm dev`. Astro allows one dev
// server per project, so a running one is reused (locally), else one is started.
const DRAFTS_PORT = 4321;
const DRAFTS_SPEC = /drafts\.spec\.ts/;
// 320 is the width WCAG 1.4.10 (reflow) asks content to fit without sideways scrolling.
const widths = [320, 390, 768, 1024, 1440];
const WIDEST = 1440;
const themes = ['light', 'dark'] as const;

// Tests tagged @layout run at every width in both themes (anything the screen size can affect).
// All other tests run once per theme, at the widest width.
// Locally this uses the installed Microsoft Edge (no browser download); CI installs Playwright's Chromium.
const browser = process.env['CI']
  ? devices['Desktop Chrome']
  : { ...devices['Desktop Edge'], channel: 'msedge' };

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${PORT}` },
  projects: [
    ...themes.flatMap((theme) =>
      widths.map((width) => ({
        name: `${width}-${theme}`,
        testIgnore: DRAFTS_SPEC,
        ...(width === WIDEST ? {} : { grep: /@layout/ }),
        use: {
          ...browser,
          viewport: { width, height: width < 768 ? 800 : 900 },
          isMobile: width < 768,
          hasTouch: width < 768,
          colorScheme: theme,
        },
      })),
    ),
    // The draft post page at the narrowest and widest widths; @layout tests in both themes.
    ...themes.flatMap((theme) =>
      [widths[0]!, WIDEST].map((width) => ({
        name: `drafts-${width}-${theme}`,
        testMatch: DRAFTS_SPEC,
        ...(width === WIDEST && theme === 'light' ? {} : { grep: /@layout/ }),
        use: {
          ...browser,
          baseURL: `http://localhost:${DRAFTS_PORT}`,
          viewport: { width, height: width < 768 ? 800 : 900 },
          isMobile: width < 768,
          hasTouch: width < 768,
          colorScheme: theme,
        },
      })),
    ),
  ],
  // Run through `pnpm test:e2e`, so the local astro binary is on PATH (works with or without a global pnpm).
  webServer: [
    { command: `astro preview --port ${PORT}`, port: PORT, reuseExistingServer: !process.env['CI'] },
    {
      command: `astro dev --port ${DRAFTS_PORT}`,
      port: DRAFTS_PORT,
      reuseExistingServer: !process.env['CI'],
    },
  ],
});
