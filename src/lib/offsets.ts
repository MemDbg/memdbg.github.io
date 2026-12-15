import { ELEMENT_NODE, TEXT_NODE, parse, type Node } from 'ultrahtml';
import { hex } from './hex';

/* The "offset" of a section is where it starts in the page, counted in characters of text,
   like an address in a memory dump. Offsets are worked out at build time from the rendered HTML,
   so they are real, need no JavaScript, and never flicker in. */

export interface NavSection {
  id: string;
  /** Lowercase section title, shown as the "symbol" in the offset map. */
  name: string;
  /** Characters of text before this section. */
  at: number;
  /** Characters of text in this section. */
  size: number;
}

/** <Section> renders this attribute on the empty element that will show its offset. */
export const OFFSET_ATTR = 'data-offset-for';

const SKIP = new Set(['script', 'style', 'template']);
const decode = (s: string) =>
  s.replace(
    /&(amp|lt|gt|quot|#39);/g,
    (_, e: string) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[e]!,
  );

/** The text a reader sees in `node`: entities decoded, scripts and styles left out. */
const textOf = (node: Node): string => {
  if (node.type === TEXT_NODE) return decode(node.value);
  if (node.type === ELEMENT_NODE && SKIP.has(node.name)) return '';
  return 'children' in node ? node.children.map(textOf).join('') : '';
};

const findSections = (node: Node, out: { id: string; name: string; node: Node }[] = []) => {
  if (node.type === ELEMENT_NODE && node.attributes['data-section'] !== undefined) {
    out.push({
      id: node.attributes['id'] ?? '',
      name: decode(node.attributes['data-section']).toLowerCase(),
      node,
    });
    return out; // sections don't nest
  }
  if ('children' in node) node.children.forEach((c: Node) => findSections(c, out));
  return out;
};

/** Measures the sections in `html`, fills in their offsets, and returns the map entries and the end offset. */
export function addOffsets(html: string) {
  let at = 0;
  const sections: NavSection[] = findSections(parse(html)).map(({ id, name, node }) => {
    const size = textOf(node).replace(/\s+/g, ' ').length;
    const entry = { id, name, at, size };
    at += size;
    return entry;
  });
  let filled = html;
  for (const s of sections) {
    // Other attributes may follow ours: in `astro dev`, Astro adds data-astro-source-* to every element.
    const empty = new RegExp(`(${OFFSET_ATTR}="${RegExp.escape(s.id)}"[^>]*>)</span>`);
    filled = filled.replace(empty, `$1${hex(s.at)}</span>`);
  }
  return { html: filled, sections, end: at };
}
