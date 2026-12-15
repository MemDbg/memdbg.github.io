import { expect, test, type Page } from '@playwright/test';
import { gotoInteractive } from './helpers';
import { axe, sitemapPages } from './pages';

// Accessibility checks beyond a page's first load (smoke.spec.ts): keyboard use, pages without
// JavaScript, reduced motion, text spacing, and the states a visitor can open.

const pages = sitemapPages();
const isNarrow = (page: Page) => page.viewportSize()!.width < 901;

/** What the keyboard reaches on each Tab press, with what a sighted keyboard user would see. */
async function tabThrough(page: Page) {
  const stops = [];
  // Enough for the longest page; stops early once focus leaves the page.
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // Rows that are whole links draw the focus ring on the row (global.css, .link-row).
      const ringed = [el, el.closest('.link-row')].some((e) => {
        if (!e) return false;
        const style = getComputedStyle(e);
        return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2;
      });
      const rect = el.getBoundingClientRect();
      // WCAG 2.4.11: the sticky location bar (narrow screens) must not cover the whole focused item.
      const bar = document.getElementById('locbar');
      const barBox =
        bar && getComputedStyle(bar).display !== 'none' && !bar.contains(el)
          ? bar.getBoundingClientRect()
          : null;
      return {
        name: `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 40) || el.getAttribute('aria-label')}"`,
        ringed,
        hidden:
          (barBox !== null && rect.top >= barBox.top && rect.bottom <= barBox.bottom) ||
          rect.top >= innerHeight ||
          rect.bottom <= 0,
      };
    });
    if (!stop) break;
    stops.push(stop);
  }
  return stops;
}

test.describe('keyboard', { tag: '@layout' }, () => {
  // Focus scrolls each stop into view; without smooth scrolling it is already there when measured.
  // Smooth scrolling ends in the same place.
  test.use({ reducedMotion: 'reduce' });

  for (const url of pages) {
    test(`${url}: every focus stop is visible and shows a focus ring`, async ({ page }) => {
      await gotoInteractive(page, url);
      const stops = await tabThrough(page);
      expect(stops.length).toBeGreaterThan(5);
      expect(stops.filter((s) => !s.ringed).map((s) => s.name)).toEqual([]);
      expect(stops.filter((s) => s.hidden).map((s) => s.name)).toEqual([]);
    });
  }

  test('the skip link is the first stop and moves focus to the content', async ({ page }) => {
    await gotoInteractive(page, '/projects');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });
});

test.describe('without JavaScript', { tag: '@layout' }, () => {
  for (const url of pages) {
    test(`${url} shows its content and has no accessibility violations`, async ({ page }) => {
      // The page's own scripts are blocked by a policy header rather than by turning JavaScript off,
      // which would stop axe too: Playwright's scripts aren't bound by the page's policy.
      await page.route('**/*', async (route) => {
        if (route.request().resourceType() !== 'document') return route.continue();
        const response = await route.fetch();
        await route.fulfill({
          response,
          headers: { ...response.headers(), 'content-security-policy': "script-src 'none'" },
        });
      });
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.classList.contains('js'))).toBe(false);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('main section').first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      expect((await axe(page).analyze()).violations).toEqual([]);
    });
  }
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('nothing animates and jumps are instant', async ({ page }) => {
    await gotoInteractive(page, '/');
    await page.mouse.wheel(0, 800);
    await page.getByRole('link', { name: 'Back to top' }).click();
    const moving = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running')
        // Fades of colour or opacity are allowed: they don't move anything.
        .filter((a) => !(a instanceof CSSTransition && /color|opacity/.test(a.transitionProperty)))
        .map((a) => (a instanceof CSSTransition ? a.transitionProperty : a.id)),
    );
    expect(moving).toEqual([]);
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  });
});

// WCAG 1.4.12: visitors may widen line, letter, word and paragraph spacing; nothing may be cut off.
test.describe('with wider text spacing', { tag: '@layout' }, () => {
  for (const url of pages) {
    test(`${url} still fits and cuts no text`, async ({ page }) => {
      await gotoInteractive(page, url);
      await page.addStyleTag({
        content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
                  p { margin-bottom: 2em !important; }`,
      });
      const problems = await page.evaluate(() => {
        const cut = [...document.querySelectorAll<HTMLElement>('main *, aside *')].filter((el) => {
          const style = getComputedStyle(el);
          if (!/hidden|clip/.test(style.overflowX + style.overflowY) || !el.textContent?.trim()) return false;
          if (el.closest('.sr-only, [hidden]') || style.position === 'absolute') return false;
          // The current page in the breadcrumb may end in "…": its full text is the page's <h1>.
          if (el.matches('[aria-current="page"]') && style.textOverflow === 'ellipsis') return false;
          return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
        });
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          cut: cut.map(
            (el) =>
              `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join('.')} "${el.textContent!.trim().slice(0, 30)}"`,
          ),
        };
      });
      expect(problems.overflow).toBeLessThanOrEqual(0);
      expect(problems.cut).toEqual([]);
    });
  }
});

test.describe('opened states', { tag: '@layout' }, () => {
  test('the location bar menu, open, has no accessibility violations', async ({ page }) => {
    test.skip(!isNarrow(page), 'The location bar shows on narrow screens only');
    await gotoInteractive(page, '/projects/geco');
    await page.locator('.loc-btn').click();
    await expect(page.locator('#loc-panel')).toBeVisible();
    // Only the bar and its menu: while it is open the page behind is covered (a tap there closes it),
    // which axe can't tell, so it would count links behind the menu as too-small targets.
    expect((await axe(page).include('#locbar').analyze()).violations).toEqual([]);
  });

  test('unfolded highlights and a marked interest have no accessibility violations', async ({ page }) => {
    await gotoInteractive(page, '/');
    for (const summary of await page.locator('#experience summary').all()) await summary.click();
    await page.locator('#about dd a').first().click();
    expect((await axe(page).analyze()).violations).toEqual([]);
  });
});
