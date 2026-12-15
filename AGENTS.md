# Agent instructions

Guidance for AI coding agents working in this repository. Setup and commands are in [README.md](README.md). How the code is organised, and the rules for commits, are in [CONVENTIONS.md](CONVENTIONS.md): read it before changing code, and update it in the same commit when the code stops matching it.

## Commands

- Use pnpm through Corepack (`corepack pnpm <command>`) when `pnpm` isn't on the PATH. `pnpm verify` calls `pnpm` itself, so without a global pnpm run its steps one by one: `format:check`, `lint`, `check`, `test`, `build`, `test:e2e`.
- The browser tests (`pnpm test:e2e`) take about 5 minutes and test the built site, so run `pnpm build` first. They reuse servers already running on their ports (4322 for `astro preview`, 4321 for `astro dev`), and Astro allows one preview server per project: stop any preview you started on another port before running them.
- To run part of the browser tests, pass a file or `--grep`, e.g. `pnpm test:e2e tests/e2e/home.spec.ts`.

## Workflow

- Finish a change with every check passing, then commit it, following the commit rules in CONVENTIONS.md.
- Don't push, open pull requests or rewrite history unless asked.

## Content

The site is a portfolio, so everything on it must be true.

- Never invent projects, experience, dates or numbers. Leave a gap and ask instead.
- Never add an email address, phone number or location. Visitors get in touch through the GitHub and LinkedIn links in `src/data/site.ts`.
- The writing and images are all rights reserved (CONTENT-LICENSE.md), not MIT. An icon or image from elsewhere needs its license in THIRD-PARTY-NOTICES.md.
- Use straight quotes (`"` and `'`), never curly ones. Smart punctuation is turned off in `astro.config.mjs`.

## Accessibility and motion

- Pages meet WCAG 2.2 AA. The browser tests run axe on every page, and new pages need the same.
- Animation respects reduced motion: see Styling in CONVENTIONS.md.
