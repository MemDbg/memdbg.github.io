# memdbg.dev

This is my personal website. Deployed at **[memdbg.dev](https://memdbg.dev)**.

**Built with** [Astro](https://astro.build), TypeScript, [Svelte](https://svelte.dev) and [Tailwind CSS](https://tailwindcss.com).

## Prerequisites

- [Node.js](https://nodejs.org) 24.19.0
- pnpm 12.29.0

## Run locally

```sh
pnpm install
pnpm dev
```

## Build and preview

```sh
pnpm build
pnpm preview
```

## Tests and checks

`pnpm verify` runs every check. Each one can also run on its own:

| Command                             | What it does                                            |
| ----------------------------------- | ------------------------------------------------------- |
| `pnpm format` / `pnpm format:check` | Formats the code with Prettier, or only checks it       |
| `pnpm lint`                         | ESLint, including accessibility rules                   |
| `pnpm check`                        | Type-checks the code                                    |
| `pnpm test`                         | Unit tests (Vitest)                                     |
| `pnpm test:e2e`                     | Browser and accessibility tests. Run `pnpm build` first |

## Deployment

- `.github/workflows/ci.yml` runs every check on each pull request.
- `.github/workflows/deploy.yml` runs on each push to `main`.

## License

- Code: [MIT](LICENSE)
- Content and images: all rights reserved ([CONTENT-LICENSE.md](CONTENT-LICENSE.md))
