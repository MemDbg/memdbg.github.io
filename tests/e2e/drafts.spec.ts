import { expect, test } from '@playwright/test';
import { axe } from './pages';

// Runs against `astro dev` (see playwright.config.ts): drafts show only while developing.
// The placeholder draft uses every part of a post, so it is the post page's test fixture.

const POST = '/blog/placeholder';

test('the blog lists the draft, tagged', async ({ page }) => {
  await page.goto('/blog');
  const row = page.locator('main article', { hasText: 'Placeholder post: template preview' });
  await expect(row).toContainText('draft');
  await row.getByRole('link').click();
  await expect(page).toHaveURL(POST);
});

test('the feed links to posts without a trailing slash', async ({ request }) => {
  const xml = await (await request.get('/rss.xml')).text();
  expect(xml).toContain(`<link>https://memdbg.dev${POST}</link>`);
});

test('a post says it is a draft and lists its details', async ({ page }) => {
  await page.goto(POST);
  await expect(page.locator('main header').first()).toContainText(
    'Placeholder content. Drafts never publish.',
  );
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Placeholder post: template preview');
  const details = page.locator('main header dl');
  await expect(details).toContainText('2026-12-13');
  // Link previews show it as an article with its date.
  await expect(page.locator('head meta[property="og:type"]')).toHaveAttribute('content', 'article');
  await expect(page.locator('head meta[property="article:published_time"]')).toHaveAttribute(
    'content',
    '2026-12-13',
  );
  await details.getByRole('link', { name: 'Systems' }).click();
  await expect(page).toHaveURL('/blog?topic=systems');
});

test('each ## heading is a section in the offset map, and footnotes are a Notes section', async ({
  page,
}) => {
  await page.goto(POST);
  await expect(page.locator('main section').evaluateAll((s) => s.map((x) => x.id))).resolves.toEqual([
    'introduction',
    'code-blocks',
    'byte-listings',
    'figures',
    'notes',
  ]);
  await expect(page.locator('aside nav li')).toHaveText([
    /0x0000\s+introduction/,
    /code blocks/,
    /byte listings/,
    /figures/,
    /notes/,
  ]);
});

test('a footnote and its reference link to each other', async ({ page }) => {
  await page.goto(POST);
  await page.locator('#introduction [data-footnote-ref]').click();
  await expect(page.locator('#notes li:target')).toContainText('Footnotes collect at the end of the post');
  await page.locator('#notes [data-footnote-backref]').click();
  await expect(page.locator('#introduction [data-footnote-ref]')).toBeInViewport();
});

test('code blocks name their language and copy their code', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(POST);
  const block = page.locator('#code-blocks figure');
  await expect(block).toContainText('C');
  await expect(block.locator('pre')).toHaveAttribute('aria-label', 'C code');
  await block.getByRole('button', { name: 'Copy C code' }).click();
  await expect(block.getByRole('button')).toContainText('Copied');
  await expect(block.getByRole('status')).toHaveText('Copied');
  // Windows' clipboard stores line breaks as CRLF.
  const copied = (await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n');
  expect(copied).toMatch(/^#include <stdio.h>\n\n/);
  expect(copied).toContain('printf("%02x ", c);');
  await expect(block.getByRole('button')).toContainText('Copy');
});

test('hex dumps and figures render', async ({ page }) => {
  await page.goto(POST);
  const dump = page.locator('#byte-listings pre');
  await expect(dump).toHaveAttribute('aria-label', 'Hex dump, 42 bytes');
  expect((await dump.textContent())!.split('\n')[0]).toBe(
    '00000000  50 6c 61 63 65 68 6f 6c  64 65 72 20 62 79 74 65  |Placeholder byte|',
  );
  await expect(page.getByRole('img', { name: 'Figure placeholder' })).toBeVisible();
  await expect(page.locator('#figures figcaption')).toHaveText(/^Figure 1\./);
});

test(
  'the post page fits the screen and has no accessibility violations',
  { tag: '@layout' },
  async ({ page }) => {
    await page.goto(POST);
    // Code and hex dumps scroll inside their own box instead of widening the page.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect((await axe(page).analyze()).violations).toEqual([]);
  },
);
