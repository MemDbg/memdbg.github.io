/* Turns each `##` heading of a Markdown or MDX file, and everything up to the next one, into a
   <section> of the page, so it gets an offset and an entry in the offset map like a <Section>.
   GFM footnotes become a "Notes" section the same way.

   The heading stays an <h2>, marked with the section it belongs to; pages render it as a
   section header by mapping h2 to SectionHeading.astro. Text before the first `##` is left as it is. */
import type { Element, ElementContent, RootContent } from 'hast';
import { defineHastPlugin } from 'satteri';
import { slug } from '../lib/slug';

const section = (id: string, title: string, headingId: string, heading: Element): Element => ({
  type: 'element',
  tagName: 'section',
  properties: { id, dataSection: title, ariaLabelledBy: [headingId] },
  children: [heading],
});

/** The section for GFM's footnotes block. Its heading keeps its id: the footnote references point to it. */
const notesSection = (footnotes: Element): Element => ({
  ...footnotes,
  properties: {
    ...footnotes.properties,
    id: 'notes',
    dataSection: 'Notes',
    ariaLabelledBy: ['footnote-label'],
  },
  children: footnotes.children.map((child) =>
    child.type === 'element' && child.tagName === 'h2'
      ? {
          ...child,
          properties: { id: 'footnote-label', dataSectionId: 'notes' },
          children: [{ type: 'text', value: 'Notes' }],
        }
      : child,
  ),
});

export const sections = defineHastPlugin({
  name: 'memdbg-sections',
  after(root, ctx) {
    const children: RootContent[] = [];
    let current: Element | undefined;
    for (const node of root.children) {
      if (node.type === 'element' && node.tagName === 'h2') {
        const title = ctx.textContent(node);
        const id = slug(title);
        current = section(id, title, `${id}-h`, {
          ...node,
          properties: { ...node.properties, id: `${id}-h`, dataSectionId: id },
        });
        children.push(current);
      } else if (
        node.type === 'element' &&
        node.tagName === 'section' &&
        'dataFootnotes' in node.properties
      ) {
        current = undefined;
        children.push(notesSection(node));
      } else if (current) {
        // MDX nodes (JSX, expressions) are valid children too; hast's own types don't list them.
        current.children.push(node as ElementContent);
      } else {
        children.push(node as RootContent);
      }
    }
    ctx.setField(root, 'children', children);
  },
});
