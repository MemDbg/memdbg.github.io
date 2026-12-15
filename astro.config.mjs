// @ts-check
import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import { sections } from './src/markdown/sections';
import { codeTheme } from './src/markdown/code-theme';

export default defineConfig({
  site: 'https://memdbg.dev',
  trailingSlash: 'never',
  build: { format: 'file' },
  // Applies to Markdown and MDX alike (MDX extends this config).
  markdown: {
    processor: satteri({
      hastPlugins: [sections],
      // Keep quotes and apostrophes straight, as written: the site doesn't use curly quotes.
      features: { smartPunctuation: false },
    }),
    shikiConfig: { theme: codeTheme },
  },
  integrations: [mdx(), svelte(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
