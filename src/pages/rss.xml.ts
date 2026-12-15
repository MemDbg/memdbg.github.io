/* /rss.xml: the blog's feed, newest first. Drafts never appear (they never reach a build). */
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/content';
import { urls } from '../lib/urls';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: 'MemDbg',
    description: 'Posts by MemDbg on systems programming, reverse engineering and the projects behind them.',
    site: context.site!,
    // Post pages are /blog/name (trailingSlash: 'never'); by default the feed would add a slash.
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: urls.post(post.id),
    })),
  });
}
