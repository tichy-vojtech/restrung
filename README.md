# Restrung

A personal journal for bowed-instrument strings. Record which strings were on which instrument, rate how they sounded and felt, and compare setups on a tone map.

> **Status: foundation.** The project structure, checks, database migrations, Docker setup, CI, design tokens and the first UI kit components are in place. Features are not implemented yet.

## Why

Violinists who like trying new strings, brands and combinations soon lose track of how each of them sounded. Manufacturer charts describe a string in general, not on a particular instrument under a particular player. Restrung keeps that record: what was mounted, when, and how it behaved.

## Planned features

- Accounts with email and password or GitHub sign-in, plus a one-click demo account
- A shared catalog of string lines with per-string details (core, winding, silk colors)
- Instruments and string setups, including mixed sets
- A rating for each setup: tonal character, projection, response, feel and tuning stability
- A tone map of all setups, a radar profile for each one and side-by-side comparison
- Czech and English interface

See the [product brief](docs/product-brief.md) for the full scope.

## Planned stack

| Area | Choice |
|---|---|
| Framework | Nuxt (Vue 3, TypeScript in strict mode) |
| UI | Custom components built on Reka UI, Tailwind CSS |
| Charts | ECharts, plus custom SVG for the tone map |
| Server | Nitro server routes inside the Nuxt app |
| Database | PostgreSQL with Drizzle ORM |
| Validation | Zod schemas shared between client and server |
| Component workshop | Storybook, where every story also runs as a browser test |
| Tests | Vitest, Playwright, automated accessibility checks |
| Tooling | pnpm, Docker, GitHub Actions |

The reasoning behind the main choices is recorded in [architecture decision records](docs/adr/README.md).

## Getting started

You need Node.js 26, pnpm and Docker.

```bash
cp .env.example .env
pnpm install
docker compose up -d db
pnpm db:migrate
pnpm dev
```

The application runs on http://localhost:3000. `GET /api/health` reports whether the database is reachable.

| Task | Command |
|---|---|
| Lint, format check, types and tests | `pnpm check` |
| Component workshop on http://localhost:6006 | `pnpm storybook` |
| Story tests in headless Chromium | `pnpm test:stories` |
| Integration tests against the database | `pnpm test:integration` |
| Full stack from the production image | `docker compose --profile app up --build` |

The story tests need a browser. Install it once with `pnpm exec playwright install chromium-headless-shell`.

## How it is built

Restrung is developed with AI coding agents working under explicit guardrails: written specifications, architecture decision records, lint-enforced layer boundaries, hooks, tests and CI. See [the AI workflow](docs/ai-workflow.md) for what each guardrail does and where its limits are.

## License

[MIT](LICENSE)
