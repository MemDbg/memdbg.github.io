import { expect, test } from '@playwright/test';
import { gotoInteractive } from './helpers';
import { axe, filterStates, sitemapPages } from './pages';

// Every page and filter state, at every width in both themes.
for (const url of [...sitemapPages(), ...filterStates]) {
  test(`${url} loads without errors or accessibility violations`, { tag: '@layout' }, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));

    await gotoInteractive(page, url);
    await expect(page).toHaveTitle(/(^| — )MemDbg$/);
    await expect(page.locator('main#main')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    expect((await axe(page).analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });
}
