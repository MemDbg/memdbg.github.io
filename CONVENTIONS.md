# Conventions

How this codebase is organised, so it stays easy to change. When something here stops matching the code, update this file in the same commit.

## Folders

| Folder                  | What goes there                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages/`            | One file per route. Pages fetch data and compose components; they hold little markup of their own.                                                                                                                                                                                                                                                                                       |
| `src/layouts/`          | `Shell.astro` is the page frame every page uses (sidebar, location bar, path row, footer); it wraps `Base.astro`, the HTML document.                                                                                                                                                                                                                                                     |
| `src/components/`       | Reusable Astro pieces. `shell/` holds the frame's parts, `home/` the homepage-only sections, `nav/` the offset map and location bar (Svelte), `filters/` the list filters (Svelte), `projects/` the project page's parts, `post/` the blog post's parts, `writeup/` components for MDX write-ups. List rows shared by several pages (ProjectRow, TimelineEntry, …) sit at the top level. |
| `src/data/`             | Single-entry data such as `site.ts` (alias, links, stack). Lists of things live in content collections.                                                                                                                                                                                                                                                                                  |
| `src/content/`          | Content collections: one file per project, experience entry, credential and post; `interests.json` lists the topics. Schemas: `src/content.config.ts`.                                                                                                                                                                                                                                   |
| `src/lib/`              | Plain TypeScript: rules, sorting, formatting. No markup, so it is easy to unit-test. Pages read content through `content.ts`. `section-tracker.svelte.ts` is the state the two navigation islands share.                                                                                                                                                                                 |
| `src/markdown/`         | Build-time Markdown plugins: `##` sections and the code theme.                                                                                                                                                                                                                                                                                                                           |
| `src/scripts/`          | Small browser scripts shared by components, imported from a component's `<script>` (Astro bundles each once).                                                                                                                                                                                                                                                                            |
| `src/styles/global.css` | Design tokens, the dark theme and the few element defaults utilities can't express.                                                                                                                                                                                                                                                                                                      |
| `tests/unit/`           | Vitest: content rules, `src/lib/` helpers, design tokens.                                                                                                                                                                                                                                                                                                                                |
| `tests/e2e/`            | Playwright + axe: how pages look and behave in a browser.                                                                                                                                                                                                                                                                                                                                |

## Pages and sections

- A page wraps its content in `<Shell>` and splits it into `<Section id title>`s. Each section becomes an entry in the offset map and the location bar, and gets its offset automatically (`src/lib/offsets.ts`).
- Show or hide a section with the `hidden` attribute (filters do this); the map and bar follow on their own.

## Content

- Add a project, credential or post by adding one file to its folder in `src/content/`; copy a neighbour for the fields. The build checks every file against `src/content.config.ts` and names the file and field when something is wrong.
- `topics` are ids from `interests.json`. An unknown id stops the build.
- Images live in `src/assets/` and are referenced by relative path, so Astro can optimise them.
- Projects, experience entries and posts are MDX (`.mdx`). Plain `.md` isn't loaded: pages render `##` headings through a component, and only MDX can do that.
- A project's body is its Overview. A long one can split itself into sections with `##` headings, starting with `## Overview`: each gets an offset and a map entry. Use `###` for subheadings within a section.
- MDX write-ups can use the components in `src/components/writeup/` (`IconList`, `Tally`, `Stats`, `Highlights`) and `src/components/post/` (`Figure`, `HexDump`). Keep them general: content-specific text goes in props.
- `caseStudy` in a project's frontmatter (logo, context, two screenshots) gives its page a cover.
- An experience entry with text below its front matter gets its own write-up page.
- Link to pages through `urls` in `src/lib/urls.ts`, so a route can move in one place.
- Pages get content from `src/lib/content.ts`, never `getCollection` directly, so ordering and draft rules live in one place.

## Astro or Svelte

- **Astro by default.** Most of the site is static HTML with no JavaScript.
- **Svelte only for the islands,** which need state that changes while you use the page:
  - **Navigation:** the offset map (wide screens) and the location bar (narrow screens). They share the current section through `src/lib/section-tracker.svelte.ts`, and use `client:visible`, so the one CSS hides at a width never loads.
  - **List filters** (projects, posts, credentials), with `client:load`.
- **Small behaviours** (theme toggle, copy button, banner pause) are a few lines of `<script>` in the Astro component that renders them.
- Everything must still work, or degrade sensibly, without JavaScript. For example, filters show every item.
- Comment Astro markup with `{/* */}`. An HTML comment (`<!-- -->`) ships in the page, and a browser test fails on it.

## Styling

- **Utilities first** (Tailwind classes in the markup). Add a rule in `global.css` only for element defaults (links, focus) or things utilities can't express.
- **Only design tokens:** colours, fonts, radii and the content width come from `@theme` in `global.css`. Tailwind's default palette is switched off on purpose. A new colour is a new token, with light and dark values and a contrast check in `tests/unit/tokens.test.ts`.
- **Dark mode:** tokens change under `[data-theme='dark']`, so most components need no `dark:` classes. Use `dark:` only for real one-offs.
- **Motion:** wrap animation in `motion-safe:` (or `prefers-reduced-motion`).

## TypeScript

- Strictest settings (`astro/tsconfigs/strictest`). Avoid `any` and non-null `!`, except in tests where a missing element should fail the test anyway.
- Name things for what they are (`homeProjects`, not `getData2`). Comments explain _why_, not _what_.
- Add tokens, options and helpers only when something uses them.

## Tests

- **Unit tests** check rules and data: no DOM, fast.
- **Browser tests** check behaviour and accessibility. Tag a test `@layout` when screen size can affect it. Tagged tests run at 5 widths × 2 themes, and untagged ones run once per theme.
- Open a page with `gotoInteractive` (`tests/e2e/helpers.ts`) before using an island, so the test doesn't click before Svelte has hydrated.
- `pnpm verify` runs everything in CI order. Run it before committing.

## Commits

- One commit per finished step, with every check passing. The message says what changed and why.
- Messages follow [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope): summary`, with a lowercase, imperative summary of at most 72 characters and no full stop, e.g. `feat(blog): add the RSS feed`.
  - Types: `feat` (something a visitor can see or use), `fix` (a bug or a mismatch with the design), `refactor` (same behaviour, clearer code), `test`, `docs`, `build` (dependencies, Astro config), `ci`, `chore` (anything else).
  - The scope is optional: the page or part it touches, such as `home`, `blog`, `nav`, `shell` or `content`.
