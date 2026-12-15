import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { hexdump } from '../../src/lib/hexdump';
import { sections } from '../../src/markdown/sections';

const render = (md: string) => markdownToHtml(md, { features: { gfm: true }, hastPlugins: [sections] }).html;

describe('sections', () => {
  it('puts each ## heading and what follows it in its own section', () => {
    const html = render('Lead-in.\n\n## What I learned\n\nOne.\n\n## Role\n\n- a');
    expect(html).toMatch(/^<p>Lead-in\.<\/p>/);
    expect(html).toContain(
      '<section id="what-i-learned" data-section="What I learned" aria-labelledby="what-i-learned-h"><h2 id="what-i-learned-h" data-section-id="what-i-learned">What I learned</h2>',
    );
    expect(html).toMatch(/<section id="role"[^>]*><h2[^>]*>Role<\/h2>\s*<ul>/);
    expect(html.match(/<section/g)).toHaveLength(2);
  });

  it('turns footnotes into a visible Notes section', () => {
    const html = render('## Text\n\nA claim.[^1]\n\n[^1]: The source.');
    expect(html).toMatch(/<section [^>]*id="notes"[^>]*data-section="Notes"/);
    expect(html).toContain('<h2 id="footnote-label" data-section-id="notes">Notes</h2>');
    // The reference still points at the heading.
    expect(html).toContain('aria-describedby="footnote-label"');
  });

  it('leaves text without headings alone', () => {
    expect(render('Just a paragraph.').trim()).toBe('<p>Just a paragraph.</p>');
  });
});

describe('hexdump', () => {
  it('lays out sixteen bytes a row in two groups, with the printable characters', () => {
    const { rows, length } = hexdump('Placeholder bytes for the hex-dump style.\n');
    expect(length).toBe(42);
    expect(rows[0]).toEqual({
      offset: '00000000',
      bytes: '50 6c 61 63 65 68 6f 6c  64 65 72 20 62 79 74 65',
      ascii: 'Placeholder byte',
    });
    // The last row is padded so its characters line up, and a newline shows as ".".
    expect(rows[2]).toEqual({
      offset: '00000020',
      bytes: '6d 70 20 73 74 79 6c 65  2e 0a                  ',
      ascii: 'mp style..',
    });
  });

  it('counts UTF-8 bytes, not characters', () => {
    expect(hexdump('é').length).toBe(2);
    expect(hexdump('é').rows[0]!.ascii).toBe('..');
  });
});
