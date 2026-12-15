import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Section from '../../src/components/Section.astro';
import { hex } from '../../src/lib/hex';
import { addOffsets } from '../../src/lib/offsets';

describe('hex', () => {
  it('formats offsets as four-digit addresses', () => {
    expect(hex(0)).toBe('0x0000');
    expect(hex(462)).toBe('0x01CE');
    expect(hex(70000)).toBe('0x11170');
  });
});

describe('addOffsets', () => {
  const page = (body: string) =>
    `<section id="a" data-section="About"><span data-offset-for="a"></span><h2>About</h2><p>${body}</p></section>` +
    `<section id="b" data-section="Vision &amp; AI"><span data-offset-for="b"></span><h2>B</h2></section>`;

  it('measures sections in document order and fills in their offsets', () => {
    const { html, sections, end } = addOffsets(page('Hello   world'));
    // "About" + "Hello world" (whitespace collapsed) = 16; "B" = 1
    expect(sections).toEqual([
      { id: 'a', name: 'about', at: 0, size: 16 },
      { id: 'b', name: 'vision & ai', at: 16, size: 1 },
    ]);
    expect(end).toBe(17);
    expect(html).toContain('data-offset-for="a">0x0000</span>');
    expect(html).toContain('data-offset-for="b">0x0010</span>');
  });

  it('fills offsets when other attributes follow, as in astro dev', () => {
    const dev =
      '<section id="a" data-section="A"><span data-offset-for="a" data-astro-source-loc="17:89"></span>A</section>';
    expect(addOffsets(dev).html).toContain('data-astro-source-loc="17:89">0x0000</span>');
  });

  it('ignores scripts, styles and templates', () => {
    const plain = addOffsets(page('x')).end;
    expect(addOffsets(page('x<script>let y = 1</script><style>p{}</style>')).end).toBe(plain);
  });

  it('works on what <Section> actually renders', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Section, {
      props: { id: 'about', title: 'About' },
      slots: { default: '<p>Body text</p>' },
    });
    const { html: filled, sections } = addOffsets(html);
    expect(sections).toEqual([
      { id: 'about', name: 'about', at: 0, size: 'About'.length + 'Body text'.length },
    ]);
    expect(filled).toContain('>0x0000</span>');
  });
});
