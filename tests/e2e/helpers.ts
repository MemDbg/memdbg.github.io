import type { Page } from '@playwright/test';

/** Opens a page and waits until the Svelte islands it shows respond to input.
    Astro removes an island's `ssr` attribute once it has hydrated. The navigation islands load
    only when shown (client:visible), so the one CSS hides at this width keeps `ssr`. */
export async function gotoInteractive(page: Page, url: string) {
  await page.goto(url);
  await page.waitForFunction(() =>
    [...document.querySelectorAll('astro-island[ssr]')].every((island) =>
      [...island.children].every((child) => child.getClientRects().length === 0),
    ),
  );
}
