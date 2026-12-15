import { expect, test } from '@playwright/test';

// The project's colorScheme stands in for the visitor's system setting.
test('follows the system setting on first visit', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', info.project.use.colorScheme as string);
});

test('?theme= overrides for one page load without saving', async ({ page }) => {
  await page.goto('/?theme=dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await page.evaluate(() => localStorage.getItem('memdbg:theme'))).toBeNull();
});

test('a saved choice wins over the system setting and is set before first paint', async ({ page }, info) => {
  const other: 'light' | 'dark' = info.project.use.colorScheme === 'dark' ? 'light' : 'dark';
  await page.goto('/');
  await page.evaluate((t) => window.memdbgTheme.set(t), other);
  // Record the theme at the earliest point a page script can observe, before any rendering.
  await page.addInitScript(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState === 'interactive')
        (window as unknown as { early: string | null }).early =
          document.documentElement.getAttribute('data-theme');
    });
  });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', other);
  expect(await page.evaluate(() => (window as unknown as { early: string | null }).early)).toBe(other);
});

test('dark theme changes the page colours', async ({ page }) => {
  await page.goto('/?theme=light');
  const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.goto('/?theme=dark');
  const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(light).toBe('rgb(251, 248, 249)');
  expect(dark).toBe('rgb(19, 16, 18)');
});

test('self-hosted fonts load', async ({ page }) => {
  await page.goto('/');
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [document.fonts.check('400 15px "Geist Sans"'), document.fonts.check('400 13px "JetBrains Mono"')];
  });
  expect(loaded).toEqual([true, true]);
});

test('mono text and code never show ligatures', async ({ page }) => {
  await page.goto('/');
  // The homepage has no <code> yet, so add one to check the element default.
  const settings = await page.evaluate(() => {
    document.body.append(document.createElement('code'));
    return ['.font-mono', 'code'].map(
      (s) => getComputedStyle(document.querySelector(s)!).fontFeatureSettings,
    );
  });
  for (const s of settings) {
    expect(s).toContain('"liga" 0');
    expect(s).toContain('"calt" 0');
  }
});
