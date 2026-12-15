import { expect, test } from '@playwright/test';
import { axe, sitemapPages } from './pages';

// The not-found page, link previews, the sitemap and robots.txt.

test('an unknown address gets the not-found page', async ({ page }) => {
  const response = await page.goto('/projects/no-such-project');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveTitle('Page not found — MemDbg');
  await expect(page.locator('head meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('head link[rel="canonical"]')).toHaveCount(0);

  // Root-relative links work from any depth.
  await page.locator('#pages').getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL('/projects');
});

test('the not-found page has no accessibility violations', { tag: '@layout' }, async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
  expect((await axe(page).analyze()).violations).toEqual([]);
});

test("pages ship no developer comments, only the islands' hydration markers", async ({ request }) => {
  for (const path of [...sitemapPages(), '/404']) {
    const html = await (await request.get(path)).text();
    const comments = [...html.matchAll(/<!--([\s\S]*?)-->/g)].map(([, text]) => text);
    // Svelte's markers ([, ], [-1, empty) and Astro's (astro:end) are needed to hydrate the islands.
    expect(
      comments.filter((text) => !/^[[\]\d-]*$|^astro:end$/.test(text ?? '')),
      path,
    ).toEqual([]);
  }
});

test('pages name their canonical address and a preview image', async ({ page, request }) => {
  for (const [url, canonical] of [
    ['/', 'https://memdbg.dev/'],
    ['/projects/geco', 'https://memdbg.dev/projects/geco'],
    ['/projects?topic=gamedev', 'https://memdbg.dev/projects'],
  ]) {
    await page.goto(url!);
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', canonical!);
    await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute('content', canonical!);
    await expect(page.locator('head meta[property="og:type"]')).toHaveAttribute('content', 'website');
    await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute(
      'content',
      'summary_large_image',
    );
  }
  const image = await page.locator('head meta[property="og:image"]').getAttribute('content');
  expect(image).toBe('https://memdbg.dev/social-card.png');
  const png = await request.get('/social-card.png');
  expect(png.headers()['content-type']).toBe('image/png');
});

test('the sitemap lists every public page, and robots.txt points to it', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap: https://memdbg.dev/sitemap-index.xml');

  const index = await (await request.get('/sitemap-index.xml')).text();
  expect(index).toContain('<loc>https://memdbg.dev/sitemap-0.xml</loc>');
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  for (const path of ['/', '/projects', '/projects/geco', '/experience/amkor', '/credentials', '/blog']) {
    expect(sitemap).toContain(`<loc>https://memdbg.dev${path}</loc>`);
  }
  expect(sitemap).not.toContain('404');
});
