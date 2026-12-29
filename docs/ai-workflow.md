# AI workflow

Restrung is built with AI coding agents. This document describes how they are used and what keeps their output in check.

## Principle

Whatever a machine can enforce does not belong in the instructions. Instructions are advice that an agent may overlook. A lint rule, a test or a hook is not.

The instructions therefore stay short and say what the checks cannot: where things go, why the architecture looks the way it does, and what a finished task means.

## Layers

| Layer | Where | What it does |
|---|---|---|
| Instructions | `AGENTS.md`, imported by `CLAUDE.md` | Commands, layout, architecture rules, conventions |
| Specification | `docs/product-brief.md`, `docs/adr/` | What to build and which decisions are settled |
| Permissions | `.claude/settings.json` | Check commands run without a prompt. Reading `.env` files and force pushes are denied. A push asks first. |
| Edit guard | `.claude/hooks/protect-files.mjs` | Refuses edits to `.env` files, the lockfile, migration metadata and committed migrations |
| Edit feedback | `.claude/hooks/format-and-lint.mjs` | Formats each edited file and returns lint errors to the agent immediately |
| Finish gate | `.claude/hooks/verify-before-stop.mjs` | Runs the type check and unit tests when source files changed. A failure keeps the agent working. |
| Skills | `.claude/skills/` | Step-by-step procedures for recurring tasks, each pointing at a reference implementation. So far: `new-component`. |
| Layer boundaries | `eslint.config.mjs` | Services cannot import the framework or Drizzle. Handlers cannot reach the database. Client code cannot import server code. UI kit components cannot depend on Nuxt or on the rest of the application. |
| Design tokens | `app/assets/css/`, `test/unit/design-tokens.test.ts` | The default color palette is removed, so only token colors compile. A unit test checks the contrast of every token pair in both themes. |
| Story tests | `.storybook/`, `*.stories.ts` | Every story renders in headless Chromium. It fails on a failed assertion, an accessibility violation or a Vue warning. |
| Types | TypeScript in strict mode | Includes `noUncheckedIndexedAccess` |
| Tests | Vitest | Unit tests with in-memory fakes, integration tests against PostgreSQL |
| Commit gate | `lefthook.yml` | Lint and format check on staged files, Conventional Commits |
| CI | `.github/workflows/ci.yml` | The same checks again, plus migrations, integration tests, the Storybook build, the application build and the Docker image |

## Limits

- Permission patterns for shell commands are not a security boundary. A command can be phrased so that a pattern misses it. They reduce prompts and stop honest mistakes. They do not contain a determined process.
- The hooks run only in Claude Code. Other agents are held by the lint rules, the commit hooks and CI.
- The accessibility check sees only what a story renders. A state that no story shows is not checked. Automated rules also cover only part of accessibility, so they do not replace trying a component with a keyboard and a screen reader.
- Passing checks do not prove that a component looks right. A human looks at it in Storybook.
- CI is the final gate. Nothing above replaces it.
- An agent does not push, merge or deploy. A human reviews every change and commits it.

## Who did what

| Part | Author |
|---|---|
| Product idea, scope and priorities | Human |
| Architecture and technology decisions | Human, after discussing the options with an agent. Recorded in `docs/adr/`. |
| Project skeleton: configuration, health endpoint, tests, Docker, CI, hooks | Agent, in one session. Verified by running lint, the type check, the tests and the full Docker stack. |
| Component foundation: design tokens, five UI kit components, stories, the story test setup | Agent, in one session. Verified by the story tests, by deliberately broken stories that the checks had to reject, and by looking at rendered screenshots in both themes. |
| Review and commits | Human |

This table is updated as the project grows.

## Guardrail log

Each entry records something that went wrong, or nearly did, and the check that now prevents it.

| Date | What happened | Guardrail |
|---|---|---|
| 2026-12-28 | The newest TypeScript major is not yet supported by the lint tooling. Installing the latest version would have broken linting. | TypeScript pinned to 6.0. Dependabot skips the major update until the tooling supports it. |
| 2026-12-28 | A dependency asked for permission to install its own agent skills during `pnpm install`. Third-party instructions would have been loaded into the agent. | Denied in `pnpm-workspace.yaml`. Agent instructions come only from this repository. |
| 2026-12-28 | The finish gate skipped its checks in a fresh checkout, because git lists a new directory as one line and no source file matched. | The hook lists untracked files one by one. |
| 2026-12-28 | Tool configuration, integration tests and hook scripts belonged to no TypeScript project. The type check passed without looking at them, and the editor flagged `process` as unknown. The agent reported the type check as green without noticing the gap. | `tsconfig.tooling.json` covers these files with Node types and is referenced from the root `tsconfig.json`, so `pnpm typecheck` includes them. |
| 2026-12-28 | The first version of the Vue warning check threw an error inside Vue's warning handler. That left Vue's warning state locked, so after one failing story the later stories in the same file passed silently. Found by running several deliberately broken stories in one file. | The handler only records warnings. The story fails in an `afterEach` step. |
| 2026-12-28 | The story tests passed on a warm cache and failed on a cold one: Vite discovered a dependency during the run and reloaded the page. CI always starts cold. | The dependencies are pre-bundled through `optimizeDeps.include`. The story tests were re-run twice from an empty cache. |
| 2026-12-28 | The story tests passed while `storybook build` failed, because the Vue plugin was configured only for the tests. | One Vite setup in `.storybook/main.ts` serves both. CI builds Storybook. |
| 2026-12-29 | On a Storybook documentation page one dark story turned every story dark, the code snippets showed test code, and several stories looked identical because they differed only in their test steps. All story tests were green. The author found it by reading the pages. | The theme is scoped to each story. Documentation stories and behavior tests are separate, and the `new-component` skill requires opening the documentation page. No automated check covers these pages, so a human still reads them. |
