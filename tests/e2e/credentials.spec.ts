import { expect, test, type Page } from '@playwright/test';
import { gotoInteractive } from './helpers';

// The credentials page and its kind and issuer filters.

const filters = (page: Page) => page.getByRole('group', { name: 'Filter credentials' });
const button = (page: Page, group: 'Kind' | 'Issuer', name: RegExp) =>
  filters(page).getByRole('group', { name: group }).getByRole('button', { name });
const all = (page: Page) => filters(page).getByRole('button', { name: /^all/ });
const shownRows = (page: Page) => page.locator('main tbody tr:visible');
const query = (page: Page) => new URL(page.url()).search;

test('lists every credential newest first, grouped by year', async ({ page }) => {
  await page.goto('/credentials');
  await expect(page.locator('main section h2')).toHaveText([/2024/, /2023/]);
  await expect(page.locator('#y2024 tbody tr')).toHaveCount(1);
  await expect(page.locator('#y2023 tbody tr')).toHaveCount(8);
  await expect(page.locator('#y2023 tbody th').last()).toContainText('Google Cloud Essentials');
});

test('kind and issuer combine, and the counts follow the other filter', async ({ page }) => {
  await gotoInteractive(page, '/credentials');
  await expect(all(page)).toHaveText(/all\s+9/);
  await expect(button(page, 'Issuer', /^comptia/)).toHaveText(/comptia\s+1/);

  await button(page, 'Kind', /^skill badge/).click();
  await expect(shownRows(page)).toHaveCount(8);
  await expect(page.locator('#y2024')).toBeHidden();
  expect(query(page)).toBe('?kind=badge');
  // No CompTIA credential is a skill badge, so that choice is disabled.
  await expect(button(page, 'Issuer', /^comptia/)).toHaveText(/comptia\s+0/);
  await expect(button(page, 'Issuer', /^comptia/)).toBeDisabled();

  await button(page, 'Issuer', /^google cloud/).click();
  await expect(shownRows(page)).toHaveCount(8);
  expect(query(page)).toBe('?kind=badge&issuer=google-cloud');
  await expect(
    page.getByText('Showing 8 credentials (kind Skill badge, issuer Google Cloud).'),
  ).toBeAttached();

  // Pressing a chosen value again clears it.
  await button(page, 'Kind', /^skill badge/).click();
  await expect(button(page, 'Kind', /^skill badge/)).toHaveAttribute('aria-pressed', 'false');
  expect(query(page)).toBe('?issuer=google-cloud');

  await all(page).click();
  await expect(shownRows(page)).toHaveCount(9);
  await expect(all(page)).toHaveAttribute('aria-pressed', 'true');
  expect(query(page)).toBe('');
});

test('filters in the address apply on load, without an announcement', async ({ page }) => {
  await gotoInteractive(page, '/credentials?kind=certification');
  await expect(shownRows(page)).toHaveCount(1);
  await expect(button(page, 'Kind', /^certification/)).toHaveAttribute('aria-pressed', 'true');
  // The rows and the announcement change together, so the rows being filtered means it's settled.
  expect(await page.locator('main p[aria-live]').textContent()).toBe('');
});

test('filters that match nothing say so and offer everything', async ({ page }) => {
  await gotoInteractive(page, '/credentials?kind=certification&issuer=google-cloud');
  await expect(shownRows(page)).toHaveCount(0);
  await expect(page.locator('main')).toContainText('No credentials match these filters.');
  await page.getByRole('button', { name: 'Show all credentials' }).click();
  await expect(shownRows(page)).toHaveCount(9);
});

test('unknown values in the address are ignored', async ({ page }) => {
  await gotoInteractive(page, '/credentials?kind=nope');
  await expect(shownRows(page)).toHaveCount(9);
  await expect(all(page)).toHaveAttribute('aria-pressed', 'true');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the filters are hidden and every credential shows', async ({ page }) => {
    await page.goto('/credentials?kind=certification');
    await expect(filters(page)).toBeHidden();
    await expect(shownRows(page)).toHaveCount(9);
  });
});
