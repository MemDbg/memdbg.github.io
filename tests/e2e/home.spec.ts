import { expect, test, type Page } from '@playwright/test';

// The homepage with the real content. Layout at every width is covered by smoke.spec.ts.

const row = (page: Page, section: string, id: string) => page.locator(`#${section} [data-id="${id}"]`);

test('shows each part of the site in order, with previews of the real content', async ({ page }) => {
  await page.goto('/');
  const ids = await page.locator('main section').evaluateAll((sections) => sections.map((s) => s.id));
  expect(ids).toEqual(['about', 'projects', 'experience', 'stack', 'credentials', 'blog']);
  await expect(page.locator('aside')).toContainText('Software Engineer I');
  await expect(page.locator('#projects h3')).toHaveText(['GECO', 'Poker-Vision', 'Kawaii Dash']);
  await expect(page.locator('#experience h3')).toHaveText([
    'Software Engineer I',
    'Software Engineer (Contract)',
    'Bachelor of Science in Computer Science',
  ]);
  await expect(page.locator('#credentials tbody tr')).toHaveCount(4);
  await expect(page.locator('#credentials tbody th').first()).toContainText('CompTIA IT Fundamentals (ITF+)');
  // The only post is a draft, and drafts never reach a build.
  await expect(page.locator('#blog')).toContainText('No posts yet.');
});

test('shows the employer, and no email or location', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about')).toContainText('Microchip');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.locator('footer dt')).toHaveText(['github', 'linkedin']);
});

test("the About text's first paragraph is a larger introduction", async ({ page }) => {
  await page.goto('/');
  const [first, second] = await page
    .locator('#about .prose > p')
    .evaluateAll((ps) => ps.slice(0, 2).map((p) => parseFloat(getComputedStyle(p).fontSize)));
  expect(first).toBeGreaterThan(second ?? 0);
});

test('every image loads', async ({ page }) => {
  await page.goto('/');
  for (const img of await page.locator('main img').all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
  }
});

test.describe('interests', () => {
  const interest = (page: Page, name: string) => page.locator('#about dd a', { hasText: name });

  test('are listed in the interests order, without Reversing', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#about dd').nth(1)).toHaveText(
      'Systems · .NET · Vision & AI · Games · Web · Desktop · Mobile',
    );
  });

  test('mark the matching projects, and the mark can be cleared', async ({ page }) => {
    await page.goto('/');
    await interest(page, 'Vision & AI').click();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('#projects [data-marked]')).toHaveCount(2);
    await expect(row(page, 'projects', 'geco')).toHaveAttribute('data-marked');
    await expect(row(page, 'projects', 'poker-vision')).toHaveAttribute('data-marked');
    await expect(page.locator('#projects [data-mark-status]')).toHaveText(
      'Marked 2 projects for Computer vision & AI.',
    );
    await expect(interest(page, 'Vision & AI')).toHaveAttribute('aria-current', 'true');

    const clear = page.getByRole('button', { name: 'Clear marks for Computer vision & AI' });
    await clear.click();
    await expect(page.locator('[data-marked]')).toHaveCount(0);
    await expect(clear).toBeHidden();
    await expect(interest(page, 'Vision & AI')).toBeFocused();
  });

  test('without projects, mark the matching experience entries', async ({ page }) => {
    await page.goto('/');
    // Amkor is outside the preview, so Web leads to the full timeline.
    await expect(interest(page, 'Web')).toHaveAttribute('href', '/experience');
    await interest(page, 'Vision & AI').click();
    await interest(page, 'Desktop').click();
    await expect(page.locator('[data-marked]')).toHaveCount(1);
    await expect(row(page, 'experience', 'mcl')).toHaveAttribute('data-marked');
  });
});

test.describe('project rows', () => {
  test('the whole row opens the project, including its text', async ({ page }) => {
    await page.goto('/');
    await row(page, 'projects', 'geco').getByText('A mobile companion').click();
    await expect(page).toHaveURL(/\/projects\/geco$/);
  });

  test('selecting text in a row does not open it', async ({ page }) => {
    await page.goto('/');
    const box = (await row(page, 'projects', 'geco').getByText('A mobile companion').boundingBox())!;
    await page.mouse.move(box.x + 4, box.y + 8);
    await page.mouse.down();
    await page.mouse.move(box.x + 160, box.y + 8, { steps: 5 });
    await page.mouse.up();
    expect(await page.evaluate(() => String(getSelection()).length)).toBeGreaterThan(0);
    await expect(page).toHaveURL(/\/$/);
  });

  test('ctrl-click opens the project in a new tab', async ({ page }) => {
    await page.goto('/');
    const popup = page.waitForEvent('popup');
    await row(page, 'projects', 'poker-vision')
      .getByText('Card recognition')
      .click({ modifiers: ['Control'] });
    await expect(await popup).toHaveURL(/\/projects\/poker-vision$/);
    await expect(page).toHaveURL(/\/$/);
  });

  test('links inside a row act on their own and sit above the row link', async ({ page }) => {
    await page.goto('/');
    const source = row(page, 'projects', 'geco').getByRole('link', { name: /^Source for GECO/ });
    await expect(source).toHaveAttribute('href', 'https://github.com/MemDbg/Geco');
    const onTop = await source.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    });
    expect(onTop).toBe(true);
  });
});

test('experience highlights unfold', async ({ page }) => {
  await page.goto('/');
  const eduksine = row(page, 'experience', 'eduksine');
  await expect(eduksine.locator('li').first()).toBeHidden();
  await eduksine.getByText('3 highlights').click();
  await expect(eduksine.locator('li')).toHaveCount(3);
  await expect(eduksine.locator('li').first()).toBeVisible();
});

test('list rows sit next to each other, so every row after the first has its divider', async ({ page }) => {
  await page.goto('/');
  // A script tag between rows would break `.link-row + .link-row` (see Shell.astro).
  await expect(page.locator('#projects .link-row + .link-row')).toHaveCount(2);
});

test('small text keeps the design line height and item titles use the title size', async ({ page }) => {
  await page.goto('/');
  const style = (selector: string, property: 'lineHeight' | 'fontSize') =>
    page
      .locator(selector)
      .first()
      .evaluate((el, p) => getComputedStyle(el)[p], property);
  expect(await style('#experience details li', 'lineHeight')).toBe('22.4px'); // 14px × 1.6
  expect(await style('#projects article p.font-mono', 'lineHeight')).toBe('19.2px'); // 12px × 1.6
  expect(await style('#projects h3', 'fontSize')).toBe('16px');
});
