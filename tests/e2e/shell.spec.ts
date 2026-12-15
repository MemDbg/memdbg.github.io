import { expect, test, type Page } from '@playwright/test';
import { gotoInteractive } from './helpers';

const mapLink = (page: Page, name: string) => page.locator('aside nav a', { hasText: name });

test.describe('layout', { tag: '@layout' }, () => {
  test('shows the sidebar on wide screens and the location bar on narrow ones', async ({ page }) => {
    await page.goto('/');
    const wide = (page.viewportSize()?.width ?? 0) >= 901;
    await expect(page.locator('aside nav[aria-label="Sections"]')).toBeVisible({ visible: wide });
    await expect(page.locator('#locbar')).toBeVisible({ visible: !wide });
    // Exactly one theme switch is visible at any width.
    await expect(page.locator('[data-theme-toggle]:visible')).toHaveCount(1);
  });

  test('loads the code for only the navigation it shows', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (request) => requested.push(request.url()));
    // networkidle: nothing more arrives, so a script that wasn't requested by then never will be.
    await page.goto('/', { waitUntil: 'networkidle' });
    const wide = (page.viewportSize()?.width ?? 0) >= 901;
    const loaded = (island: string) => requested.some((url) => url.includes(`/_astro/${island}.`));
    expect(loaded('SectionMap')).toBe(wide);
    expect(loaded('LocationBar')).toBe(!wide);
  });
});

test('sections get real offsets, and the footer ends the page at the total', async ({ page }) => {
  await page.goto('/');
  const offsets = await page.locator('[data-offset-for]').allTextContents();
  expect(offsets[0]).toBe('0x0000');
  expect(offsets.every((o) => /^0x[0-9A-F]{4,}$/.test(o))).toBe(true);
  const numbers = offsets.map((o) => parseInt(o, 16));
  expect([...numbers].sort((a, b) => a - b)).toEqual(numbers);
  const eof = parseInt((await page.locator('footer header span').first().textContent())!, 16);
  expect(eof).toBeGreaterThan(numbers.at(-1)!);
});

test('the offset map marks the section being read', async ({ page }) => {
  await page.goto('/');
  await page.locator('#blog').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(mapLink(page, 'blog')).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('aside nav a[aria-current]')).toHaveCount(1);
});

test('the offset map works as plain links without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(mapLink(page, 'stack')).toHaveAttribute('href', '#stack');
  await expect(mapLink(page, 'about')).toContainText('0x0000');
  await context.close();
});

test('the theme switch sits just below the offset map', async ({ page }) => {
  await page.goto('/');
  const map = (await page.locator('aside nav').boundingBox())!;
  const toggle = (await page.locator('aside [data-theme-toggle]').boundingBox())!;
  const gap = toggle.y - (map.y + map.height);
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThanOrEqual(32);
});

// Browsers put a space before the visually hidden part; screen readers don't voice it.
test('the theme switch flips the theme, and its name always includes the visible label', async ({ page }) => {
  await page.goto('/?theme=light');
  const toggle = page.locator('aside [data-theme-toggle]');
  await expect(toggle).toHaveAccessibleName(/^Theme: Light\s*\. Switch to dark$/);
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAccessibleName(/^Theme: Dark\s*\. Switch to light$/);
  await expect(toggle.getByText(/^Dark/)).toBeVisible();
  await expect(toggle.getByText(/^Light/)).toBeHidden();
});

test.describe('banner', () => {
  test('the page loads the still frame, and the animation replaces it after load', async ({ page }) => {
    const html = await (await page.request.get('/')).text();
    expect(html).toMatch(/<img src="[^"]*banner-still[^"]*"/);
    await page.goto('/');
    await expect(page.locator('[data-banner] img')).toHaveAttribute('src', /\/banner\.[\w-]+\.webp$/);
  });

  test('pauses and plays', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Pause banner animation' });
    await button.click();
    await expect(page.getByRole('button', { name: 'Play banner animation' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('[data-banner] img')).toHaveAttribute('src', /banner-still/);
  });

  test('starts paused for visitors who prefer reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Play banner animation' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

test('back to top returns to the top of the page', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect(page).toHaveURL(/#top$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test.describe('location bar', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  const button = (page: Page) => page.locator('.loc-btn');
  const entries = (page: Page) => page.locator('#loc-panel a');

  test('the compact theme switch has its icon centred', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('#locbar [data-theme-toggle]');
    const button = (await toggle.boundingBox())!;
    const icon = (await toggle.locator('svg:visible').boundingBox())!;
    expect(Math.abs(icon.x + icon.width / 2 - (button.x + button.width / 2))).toBeLessThanOrEqual(0.5);
    expect(Math.abs(icon.y + icon.height / 2 - (button.y + button.height / 2))).toBeLessThanOrEqual(0.5);
  });

  test('the compact theme switch is named for what it does', async ({ page }) => {
    await page.goto('/?theme=dark');
    await expect(page.locator('#locbar [data-theme-toggle]')).toHaveAccessibleName('Switch to light theme');
  });

  test('shows the current section and opens the map as a menu', async ({ page }) => {
    await gotoInteractive(page, '/');
    await expect(button(page)).toContainText('memdbg!about');
    await expect(button(page)).toContainText('1/6');
    await button(page).click();
    await expect(button(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(entries(page)).toHaveCount(6);
    await expect(entries(page).first()).toHaveAttribute('aria-current', 'location');
  });

  test('works from the keyboard', async ({ page }) => {
    await gotoInteractive(page, '/');
    await button(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await expect(entries(page).first()).toBeFocused();
    await page.keyboard.press('ArrowUp'); // wraps to the last entry
    await expect(entries(page).last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(entries(page).first()).toBeFocused();
    await page.keyboard.press('End');
    await expect(entries(page).last()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(button(page)).toBeFocused();
  });

  test('closes when keyboard focus leaves the bar', async ({ page }) => {
    await gotoInteractive(page, '/');
    await button(page).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#loc-panel')).toBeVisible();
    const inBar = () => page.evaluate(() => Boolean(document.activeElement?.closest('#locbar')));
    // Tab through the entries and the theme switch until focus reaches the page.
    for (let tabs = 0; tabs < 20 && (await inBar()); tabs++) await page.keyboard.press('Tab');
    expect(await inBar()).toBe(false);
    await expect(button(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#loc-panel')).toBeHidden();
  });

  test('jumping to a section moves focus there and updates the bar', async ({ page }) => {
    await gotoInteractive(page, '/');
    await button(page).click();
    await entries(page).filter({ hasText: 'stack' }).click();
    await expect(page).toHaveURL(/#stack$/);
    await expect(page.locator('#stack')).toBeFocused();
    await expect(page.locator('#loc-panel')).toBeHidden();
    await expect(button(page)).toContainText('memdbg!stack');
  });

  test('a tap outside closes the menu, without following a link underneath', async ({ page }) => {
    await gotoInteractive(page, '/projects/geco');
    await button(page).click();
    // Tap the middle of a link that is in view and clear of the menu.
    const target = await page.evaluate(() => {
      const panel = document.getElementById('loc-panel')!.getBoundingClientRect();
      for (const link of document.querySelectorAll('main a')) {
        const r = link.getBoundingClientRect();
        const clear = r.top >= panel.bottom || r.bottom <= panel.top;
        if (clear && r.top >= 0 && r.bottom <= innerHeight && r.width > 0)
          return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      }
      return null;
    });
    expect(target).not.toBeNull();
    await page.mouse.click(target!.x, target!.y);
    await expect(page.locator('#loc-panel')).toBeHidden();
    await expect(page).toHaveURL('/projects/geco');
  });

  test('the progress line follows the scroll position', async ({ page }) => {
    await gotoInteractive(page, '/');
    const scale = () =>
      page
        .locator('#locbar [aria-hidden="true"] > span.origin-left')
        .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
    expect(await scale()).toBe(0);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect.poll(scale).toBe(1);
  });
});
