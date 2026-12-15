import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

/** Every public page of the build, read from its sitemap, so new projects and posts are tested
    without being listed here. Run after `pnpm build` (the tests serve that build anyway). */
export const sitemapPages = (): string[] =>
  [...readFileSync('dist/sitemap-0.xml', 'utf8').matchAll(/<loc>https:\/\/memdbg\.dev([^<]*)<\/loc>/g)].map(
    ([, path]) => path!,
  );

/** States a page can be in that the sitemap doesn't list: filters, including one that matches nothing. */
export const filterStates = [
  '/projects?topic=reversing',
  '/projects?topic=gamedev',
  '/credentials?kind=badge',
  '/credentials?kind=certification&issuer=google-cloud',
];

/** The WCAG 2.2 AA rules, which the site must pass. */
export const axe = (page: Page) =>
  new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .exclude('astro-dev-toolbar');
