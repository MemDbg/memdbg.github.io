/* Content collections: every list of things on the site, one file per entry (interests are one file,
   because their order is the display order). Astro checks every file against these schemas when it
   builds, so a typo, a missing field or a topic that doesn't exist stops the build with a clear error. */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import interestList from './content/interests.json';

/** A month, as "2024-10". */
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, e.g. 2024-10');
/** Topics are interest ids; anything else fails the build. */
const topics = z.array(reference('interests'));

/** The site's areas of interest, in display order. Projects, experience and posts are tagged with them. */
const interests = defineCollection({
  // Collections don't keep their file's order, so the loader records each interest's position.
  loader: () => interestList.map((interest, order) => ({ ...interest, order })),
  schema: z.object({
    /** Full name, e.g. "Computer vision & AI". */
    label: z.string(),
    /** Short name for filters and lists, e.g. "Vision & AI". */
    short: z.string(),
    /** Position in interests.json: the display order. */
    order: z.number(),
  }),
});

/** One MDX file per project. The body is the Overview on the project's page.
    MDX, not plain Markdown: only MDX lets the page render `##` headings as section headers. */
const projects = defineCollection({
  loader: glob({ pattern: '*.mdx', base: 'src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      tagline: z.string(),
      /** One or two sentences for lists. */
      summary: z.string(),
      /** When the project started. Lists are newest first. */
      date: month,
      /** Featured projects lead the homepage preview. */
      featured: z.boolean().default(false),
      topics: topics.min(1),
      tech: z.array(z.string()).min(1),
      source: z.url(),
      demo: z.url().optional(),
      demoLabel: z.string().default('Live demo'),
      features: z.array(z.object({ name: z.string(), text: z.string() })).default([]),
      /** Gives the page a cover: the logo, the tagline, `context` and two screenshots. */
      caseStudy: z
        .object({
          logo: image(),
          /** A short line under the tagline, e.g. "Undergraduate thesis". */
          context: z.string(),
          screens: z.tuple([image(), image()]),
        })
        .optional(),
      /** The first image is the thumbnail in lists. */
      images: z.array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() })).min(1),
    }),
});

/** Work and education, one MDX file each. A file with a body gets its own write-up page. */
const experience = defineCollection({
  loader: glob({ pattern: '*.mdx', base: 'src/content/experience' }),
  schema: ({ image }) =>
    z.object({
      kind: z.enum(['work', 'education']),
      /** The role, or the degree. */
      title: z.string(),
      /** The company, or the school. */
      org: z.string(),
      orgUrl: z.url().optional(),
      logo: image().optional(),
      team: z.string().optional(),
      start: month,
      /** Leave out while it is ongoing. */
      end: month.optional(),
      summary: z.string().optional(),
      highlights: z.array(z.object({ text: z.string(), topics: topics.default([]) })).default([]),
      tech: z.array(z.string()).default([]),
      topics: topics.default([]),
      /** Extra subjects, shown as "Also covered". */
      alsoCovered: z.array(z.string()).default([]),
      /** Label for the link to the write-up page, e.g. "Practicum write-up". */
      writeupLabel: z.string().optional(),
    }),
});

/** One YAML file per credential. */
const credentials = defineCollection({
  loader: glob({ pattern: '*.yaml', base: 'src/content/credentials' }),
  schema: z.object({
    title: z.string(),
    issuer: z.string(),
    kind: z.enum(['Certification', 'Skill badge']),
    date: z.coerce.date(),
    /** Where anyone can verify it. */
    url: z.url(),
  }),
});

/** One MDX file per post. Drafts show in `pnpm dev` only and never in a build. */
const blog = defineCollection({
  loader: glob({ pattern: '*.mdx', base: 'src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    topics: topics.min(1),
    /** Hand-picked projects this post is about. They list the post under "Posts". */
    related: z.array(reference('projects')).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { interests, projects, experience, credentials, blog };
