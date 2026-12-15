import { expect, test } from '@playwright/test';

// The experience timeline and the write-up pages.

test.describe('experience page', () => {
  test('lists work, then education, newest first, with highlights unfolded', async ({ page }) => {
    await page.goto('/experience');
    await expect(page.locator('main section h2')).toHaveText([/Work/, /Education/]);
    await expect(page.locator('#work h3')).toHaveText([
      'Software Engineer I',
      'Software Engineer (Contract)',
      'Web Developer Intern',
    ]);
    await expect(page.locator('#education h3')).toHaveText(['Bachelor of Science in Computer Science']);
    await expect(page.locator('#work [data-id="current"]')).toContainText('Apr 2026 – present');
    await expect(page.locator('#work [data-id="eduksine"]')).toContainText('Sep – Dec 2025');
    await expect(page.locator('#education')).toContainText('Aug 2021 – Aug 2025');
    await expect(page.locator('#education')).toContainText('Magna Cum Laude');
    for (const details of await page.locator('main details').all()) {
      await expect(details).toHaveAttribute('open');
    }
    await expect(page.locator('#education li li')).toHaveCount(6);
  });

  test('entries with a write-up link to it', async ({ page }) => {
    await page.goto('/experience');
    await page.getByRole('link', { name: 'Practicum write-up' }).click();
    await expect(page).toHaveURL(/\/experience\/amkor$/);
  });
});

test.describe('write-up page', () => {
  test('shows the entry and the sections its file lays out', async ({ page }) => {
    await page.goto('/experience/amkor');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Web Developer Intern');
    await expect(page.getByRole('img', { name: 'Amkor Technology Philippines logo' })).toBeVisible();
    await expect(page.locator('main header dl')).toContainText('May – Jul 2025');
    await expect(page.locator('main section').evaluateAll((s) => s.map((x) => x.id))).resolves.toEqual([
      'host-company',
      'role',
      'highlights',
      'what-i-learned',
    ]);
    // The highlights come from the frontmatter, the same list the timeline shows.
    await expect(page.locator('#highlights li')).toHaveCount(3);
    await expect(page.locator('#what-i-learned li')).toHaveCount(3);
    // Each section is in the offset map.
    await expect(page.locator('aside nav li')).toHaveText([
      /host company/,
      /role/,
      /highlights/,
      /what i learned/,
    ]);
  });

  test('the breadcrumb leads back to the timeline', async ({ page }) => {
    await page.goto('/experience/amkor');
    await page.getByRole('link', { name: 'back to experience' }).click();
    await expect(page).toHaveURL(/\/experience$/);
  });

  test('entries without a body have no page', async ({ page }) => {
    const response = await page.goto('/experience/mcl');
    expect(response?.status()).toBe(404);
  });
});
