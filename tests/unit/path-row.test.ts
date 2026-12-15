import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import PathRow from '../../src/components/shell/PathRow.astro';

const render = async (crumbs: { label: string; href?: string }[]) => {
  const container = await AstroContainer.create();
  return container.renderToString(PathRow, { props: { crumbs } });
};

describe('PathRow', () => {
  it('goes back one level, and tells screen readers where', async () => {
    const html = await render([
      { label: 'memdbg', href: '/' },
      { label: 'projects', href: '/projects' },
      { label: 'GECO' },
    ]);
    expect(html).toMatch(/<a href="\/projects"[^>]*>[\s\S]*back<span class="sr-only"> to projects<\/span>/);
    expect(html).toContain('aria-current="page"');
    expect(html).toMatch(/aria-current="page"[^>]*>GECO</);
  });

  it('says "home" when one level up is the homepage', async () => {
    const html = await render([{ label: 'memdbg', href: '/' }, { label: 'projects' }]);
    expect(html).toContain('<span class="sr-only"> to home</span>');
  });
});
