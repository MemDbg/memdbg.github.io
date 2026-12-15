import { expect, test } from '@playwright/test';

// The blog in the built site. The only post is a draft, and drafts never reach a build;
// the post page itself is tested on the dev server (drafts.spec.ts).

test('the blog says there are no posts yet, without a filter', async ({ page }) => {
  await page.goto('/blog');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Blog');
  await expect(page.locator('#posts')).toContainText('No posts yet.');
  await expect(page.getByRole('group', { name: 'Filter by topic' })).toHaveCount(0);
});

test('drafts have no page', async ({ page }) => {
  const response = await page.goto('/blog/placeholder');
  expect(response?.status()).toBe(404);
});

test('the feed is valid RSS, linked from every page, and leaves drafts out', async ({ page, request }) => {
  const feed = await request.get('/rss.xml');
  expect(feed.ok()).toBe(true);
  const xml = await feed.text();
  expect(xml).toMatch(/^<\?xml[^>]*\?><rss version="2.0">/);
  expect(xml).toContain('<title>MemDbg</title>');
  expect(xml).not.toContain('<item>');

  await page.goto('/projects');
  await expect(page.locator('head link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
    'href',
    '/rss.xml',
  );
});
