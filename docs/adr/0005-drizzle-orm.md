# 0005: Drizzle as the ORM

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The server needs a typed way to define the schema, write queries and manage migrations on PostgreSQL ([0004](0004-postgresql.md)). Most endpoints are plain create, read, update and delete. The charts are different: they are built on joins and aggregations over reviews.

One goal of the project is to show that the database is understood, not hidden.

## Decision

Restrung uses Drizzle ORM with `drizzle-kit` for migrations.

- The schema is TypeScript, and row types are inferred from it without a generation step.
- Queries follow the shape of SQL, so joins and aggregations are written directly.

## Consequences

- Drizzle is still below version 1.0, so a minor release may change its API. The version range in `package.json` allows patch updates only.
- The move to 1.0 will need some work. Its size is not known yet.
- That work stays in one place. Only `server/db/`, `server/repositories/` and the composition root import Drizzle, and lint rules keep it out of services and handlers ([0001](0001-backend-inside-nuxt.md)).
- Reading related records takes a little more code than with a higher-level ORM.

## Alternatives considered

- **Prisma.** More mature, better known and more convenient for nested reads and writes. Its query API hides SQL, and aggregations across joined tables fall back to raw SQL, which is the part this project wants to show. It also adds a client generation step to CI, Docker and the agent workflow.
- **Plain SQL through the database driver.** Full control, but no inferred types and no migration tooling.
