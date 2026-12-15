/* Rules for blog posts. */

/** How many posts the homepage previews before "All posts". */
export const HOME_POSTS = 3;
const WORDS_PER_MINUTE = 200;

interface Post {
  body?: string | undefined;
  data: { date: Date; draft: boolean; related: { id: string }[] };
}

/** Drafts are shown while developing (`pnpm dev`) and never in a build. */
export const isShown = (post: Post, showDrafts: boolean) => showDrafts || !post.data.draft;

/** Newest first. */
export const newestFirst = <P extends Post>(posts: P[]) =>
  [...posts].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

/** Minutes to read at about 200 words a minute, never less than 1. Counts the words of the MDX source. */
export const readingTime = (body = '') =>
  Math.max(1, Math.round(body.split(/\s+/).filter((w) => /\w/.test(w)).length / WORDS_PER_MINUTE));

/** Posts that name this project in `related`. */
export const postsAbout = <P extends Post>(posts: P[], projectId: string) =>
  posts.filter((p) => p.data.related.some((r) => r.id === projectId));
