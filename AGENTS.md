# Restrung: instructions for coding agents

Restrung is a personal journal for bowed-instrument strings, built with Nuxt, PostgreSQL and Drizzle. Read these before you start:

- `docs/product-brief.md`: what the product is and what the first version contains
- `docs/adr/`: decisions that are already made. Do not reopen them without being asked.
- `docs/ai-workflow.md`: how agents work in this repository

## Commands

| Task | Command |
|---|---|
| Install dependencies | `pnpm install` |
| Start the database | `docker compose up -d db` |
| Start the dev server | `pnpm dev` |
| Lint, format check, types and tests in one go | `pnpm check` |
| Lint / fix | `pnpm lint` / `pnpm lint:fix` |
| Format | `pnpm format` |
| Type check | `pnpm typecheck` |
| Unit and component tests | `pnpm test` |
| Integration tests (need the database) | `pnpm test:integration` |
| Create a migration from schema changes | `pnpm db:generate` |
| Apply migrations | `pnpm db:migrate` |
| Full local stack from the production image | `docker compose --profile app up --build` |

Run `pnpm check` before you report a task as done.

## Layout

```
app/                  Vue application (pages, components, composables)
server/api/           HTTP handlers
server/services/      business logic, plain TypeScript
server/repositories/  Drizzle implementations of the interfaces that services define
server/db/            schema, client and generated migrations
server/utils/         container.ts, the composition root
shared/               code used by both sides, mainly Zod schemas
test/integration/     tests that need a running database
docs/                 product brief, decision records, workflow
```

## Architecture rules

The server has three layers: handler → service → repository.

- **Handlers** deal with HTTP only: read and validate input, call one service, set the status code.
- **Services** hold the logic. They do not import the framework, Drizzle or the container. They define the interfaces they need and receive implementations as arguments.
- **Repositories** implement those interfaces with Drizzle. Nothing else talks to the database.
- **`server/utils/container.ts`** is the only place that wires implementations to services.
- **Client code** never imports from `server/`. Types and schemas that both sides need live in `shared/`.

ESLint enforces these boundaries. If a rule blocks you, the design is wrong, not the rule. Do not disable it.

## Conventions

- TypeScript in strict mode. No `any`, no non-null assertions to silence the compiler.
- Every TypeScript file must belong to a project. Nuxt generates the projects for `app/`, `server/` and `shared/`. Root config files, integration tests and hook scripts are covered by `tsconfig.tooling.json`. Extend its `include` when you add a file elsewhere.
- Validate every input at the API boundary with a Zod schema from `shared/schemas/`.
- Every query for user data is scoped to the signed-in user. A new endpoint needs an integration test proving that one user cannot read another user's data.
- Unit tests sit next to the code as `*.test.ts`. Service tests use in-memory fakes, not mocks of Drizzle.
- Code, comments, commit messages and documentation are in English.
- Commit messages follow Conventional Commits.
- Formatting is Prettier's job. Do not hand-format.

## Do not

- Do not edit a migration that is already committed. Change the schema and generate a new one.
- Do not edit `pnpm-lock.yaml` by hand. Use `pnpm add` and `pnpm remove`.
- Do not read or write `.env` files. Document new variables in `.env.example`.
- Do not add a dependency without saying why in your summary.
- Do not push, merge or deploy. A human does that.

## Working on a feature

1. Read the relevant part of the product brief and any decision records it touches.
2. If the task changes a recorded decision or adds a significant one, write a new record in `docs/adr/` first.
3. Write the tests together with the code.
4. Run `pnpm check`, and `pnpm test:integration` if you touched the server.
5. Summarize what changed, what you verified and what you could not verify.
