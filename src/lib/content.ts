/* The one place pages read collections from. Each function applies the site's rules (src/lib/*.ts),
   so pages never sort or filter content themselves. */
import { getCollection } from 'astro:content';
import { isShown, newestFirst as newestPosts } from './blog';
import { newestFirst as newestCredentials } from './credentials';
import { timeline } from './experience';
import { newestFirst as newestProjects } from './projects';

export const getInterests = async () =>
  (await getCollection('interests')).sort((a, b) => a.data.order - b.data.order);
export const getProjects = async () => newestProjects(await getCollection('projects'));
export const getTimeline = async () => timeline(await getCollection('experience'));
export const getCredentials = async () => newestCredentials(await getCollection('credentials'));
export const getPosts = async () =>
  newestPosts(await getCollection('blog', (post) => isShown(post, import.meta.env.DEV)));

/** The ongoing job (work with no end), if there is one. */
export const getCurrentJob = async () =>
  (await getTimeline()).find((entry) => entry.data.kind === 'work' && !entry.data.end);
