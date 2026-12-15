/* The syntax colours for code blocks, as a Shiki theme whose colours are CSS variables
   (--code-*, defined in global.css for both themes). It follows the design's five kinds of token;
   everything else, operators and punctuation included, keeps the text colour. */
import type { ShikiConfig } from 'astro';

const color = (name: string) => `var(--code-${name})`;

export const codeTheme = {
  name: 'memdbg',
  colors: { 'editor.foreground': color('text') },
  tokenColors: [
    { settings: { foreground: color('text') } },
    {
      scope: ['keyword', 'storage.type', 'storage.modifier', 'support.type'],
      settings: { foreground: color('keyword') },
    },
    { scope: ['keyword.operator'], settings: { foreground: color('text') } },
    { scope: ['string', 'constant.character'], settings: { foreground: color('string') } },
    { scope: ['constant.numeric'], settings: { foreground: color('number') } },
    // Preprocessor lines (#include <stdio.h>) are one colour, the file name included.
    {
      scope: ['meta.preprocessor', 'meta.preprocessor string', 'keyword.control.directive'],
      settings: { foreground: color('preprocessor') },
    },
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: color('comment'), fontStyle: 'italic' },
    },
  ],
} satisfies ShikiConfig['theme'];
