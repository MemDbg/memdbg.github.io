import { readFileSync } from 'node:fs';
import postcss, { type Container } from 'postcss';
import { describe, expect, it } from 'vitest';

// Reads the colour tokens from global.css with a real CSS parser, so the test checks what ships
// and keeps working however the file is formatted or reordered.
const root = postcss.parse(readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8'));

const colours = (node: Container | undefined) => {
  const out: Record<string, string> = {};
  node?.walkDecls(/^--color-/, (d) => {
    out[d.prop.slice('--color-'.length)] = d.value;
  });
  return out;
};
let themeBlock: Container | undefined;
let darkBlock: Container | undefined;
root.walkAtRules('theme', (r) => void (themeBlock = r));
root.walkRules("[data-theme='dark']", (r) => void (darkBlock = r));

const light = colours(themeBlock);
const dark = { ...light, ...colours(darkBlock) };

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

const tokens = [
  'bg',
  'panel',
  'sunk',
  'line',
  'line-2',
  'text',
  'muted',
  'accent',
  'accent-soft',
  'focus',
  'on-accent',
];

// [foreground, background, minimum]: 4.5 for text (WCAG 1.4.3), 3 for focus rings and icons (1.4.11).
const pairs: [string, string, number][] = [
  ...['bg', 'panel', 'sunk'].flatMap((bg): [string, string, number][] => [
    ['text', bg, 4.5],
    ['muted', bg, 4.5],
    ['accent', bg, 4.5],
    ['focus', bg, 3],
  ]),
  ['accent', 'accent-soft', 4.5],
  ['on-accent', 'accent', 4.5],
];

describe.each([
  ['light', light],
  ['dark', dark],
])('%s theme', (_, theme) => {
  it.each(tokens)('defines %s as a hex colour', (name) => {
    expect(theme[name]).toMatch(/^#[0-9a-f]{6}$/i);
  });
  it.each(pairs)('%s on %s meets %d:1', (fg, bg, min) => {
    expect(contrast(theme[fg]!, theme[bg]!)).toBeGreaterThanOrEqual(min);
  });
});
