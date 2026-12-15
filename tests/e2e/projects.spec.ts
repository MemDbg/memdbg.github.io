import { expect, test, type Page } from '@playwright/test';
import { gotoInteractive } from './helpers';

// The projects list with its topic filter, and the project pages.

const topic = (page: Page, name: RegExp) =>
  page.getByRole('group', { name: 'Filter by topic' }).getByRole('button', { name });
const shownProjects = (page: Page) => page.locator('main article:visible h3');
const announcement = (page: Page) => page.locator('main p[aria-live]');

test.describe('projects list', () => {
  test('lists every project newest first, grouped by year', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.locator('main section h2')).toHaveText([/2024/, /2023/]);
    await expect(page.locator('main article h3')).toHaveText(['GECO', 'Poker-Vision', 'Kawaii Dash']);
    await expect(page.locator('#y2024 article')).toContainText('Oct 2024');
  });

  test('a topic hides the other projects and empty years, and is kept in the address', async ({ page }) => {
    await gotoInteractive(page, '/projects');
    await topic(page, /^games/).click();
    await expect(shownProjects(page)).toHaveText(['Kawaii Dash']);
    await expect(page.locator('#y2024')).toBeHidden();
    await expect(page.locator('aside nav a:visible')).toHaveCount(1);
    await expect(topic(page, /^games/)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Showing 1 project under Game development.')).toBeAttached();
    expect(new URL(page.url()).searchParams.get('topic')).toBe('gamedev');

    await topic(page, /^all/).click();
    await expect(shownProjects(page)).toHaveCount(3);
    expect(new URL(page.url()).search).toBe('');
  });

  test('a topic in the address applies on load, without an announcement', async ({ page }) => {
    await gotoInteractive(page, '/projects?topic=cv-ai');
    await expect(shownProjects(page)).toHaveText(['GECO', 'Poker-Vision']);
    await expect(topic(page, /^vision & ai/)).toHaveAttribute('aria-pressed', 'true');
    // The rows and the announcement change together, so the rows being filtered means it's settled.
    expect(await announcement(page).textContent()).toBe('');
  });

  test('a topic with no projects says so and offers them all', async ({ page }) => {
    await gotoInteractive(page, '/projects?topic=reversing');
    await expect(shownProjects(page)).toHaveCount(0);
    await expect(page.locator('main')).toContainText(
      'No projects under Reverse engineering & internals yet.',
    );
    await page.getByRole('button', { name: 'Show all projects' }).click();
    await expect(shownProjects(page)).toHaveCount(3);
  });

  test('an unknown topic shows everything', async ({ page }) => {
    // constructor and toString: names every JavaScript object has, which must not count as topics.
    for (const unknown of ['nope', 'constructor', 'toString']) {
      await gotoInteractive(page, `/projects?topic=${unknown}`);
      await expect(shownProjects(page)).toHaveCount(3);
      await expect(topic(page, /^all/)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('main')).not.toContainText('No projects under');
    }
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('the filter is hidden and every project shows', async ({ page }) => {
      await page.goto('/projects?topic=gamedev');
      await expect(page.getByRole('group', { name: 'Filter by topic' })).toBeHidden();
      await expect(shownProjects(page)).toHaveCount(3);
    });
  });
});

test.describe('project page', () => {
  test('shows the project and its details', async ({ page }) => {
    await page.goto('/projects/geco');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('GECO');
    await expect(page.getByRole('link', { name: /Source/ })).toHaveAttribute(
      'href',
      'https://github.com/MemDbg/Geco',
    );
    await expect(page.getByRole('link', { name: /^Documentation/ })).toHaveAttribute(
      'href',
      'https://memdbg.dev/GecoWebsiteDeployment/',
    );
    await expect(page.locator('main dl').first()).toContainText('Oct 2024');
    await expect(page.locator('main section').evaluateAll((s) => s.map((x) => x.id))).resolves.toEqual([
      'overview',
      'weekly-score',
      'gemini-sdk',
      'data-checks',
      'feedback',
      'features',
      'gallery',
    ]);
    await expect(page.locator('#gallery figcaption')).toHaveText(['Chat', 'Search', 'Weekly report']);
  });

  test("the overview's first paragraph is the same size as the rest", async ({ page }) => {
    await page.goto('/projects/kawaii-dash');
    const sizes = await page
      .locator('#overview p')
      .evaluateAll((ps) => ps.map((p) => getComputedStyle(p).fontSize));
    expect(new Set(sizes).size).toBe(1);
  });

  test('a case study has a cover', async ({ page }) => {
    await page.goto('/projects/geco');
    const cover = page.locator('main header:has(h1)');
    await expect(cover.locator('h1')).toHaveText('GECO');
    await expect(cover).toContainText('Undergraduate thesis');
  });

  test("a body's `##` headings are sections with offsets in the map", async ({ page }) => {
    await page.goto('/projects/geco');
    const map = page.locator('aside nav a');
    // The map shows symbols in lowercase.
    await expect(map).toContainText(['Overview', 'Weekly score', 'Gemini SDK', 'Data checks', 'Feedback'], {
      ignoreCase: true,
    });
    await expect(map.filter({ hasText: 'Weekly score' })).toContainText(/0x[0-9A-F]{4}/);
    await expect(page.locator('#weekly-score header')).toContainText(/0x[0-9A-F]{4}/);
  });

  test('topic links open the filtered list', async ({ page }) => {
    await page.goto('/projects/geco');
    await page.getByRole('link', { name: 'Vision & AI' }).click();
    await expect(page).toHaveURL(/\/projects\?topic=cv-ai$/);
  });

  test('leads to the newer and older projects', async ({ page }) => {
    await page.goto('/projects/poker-vision');
    const pager = page.getByRole('navigation', { name: 'More projects' });
    await expect(pager.getByRole('link')).toHaveText([/Newer\s*GECO/, /Older\s*Kawaii Dash/]);
    await page.goto('/projects/geco');
    await expect(pager.getByRole('link')).toHaveText([/Older\s*Poker-Vision/]);
  });

  test('the breadcrumb leads back to the list', async ({ page }) => {
    await page.goto('/projects/geco');
    await page.getByRole('link', { name: 'back to projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
  });
});
