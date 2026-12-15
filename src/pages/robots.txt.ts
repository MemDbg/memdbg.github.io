/* /robots.txt: lets every crawler in and points it to the sitemap (made by @astrojs/sitemap). */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`);
