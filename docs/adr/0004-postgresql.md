# 0004: PostgreSQL as the database

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The data is relational: users, instruments, a catalog of brands, lines and strings, setups with slots, and reviews. The charts need aggregations over reviews. Several users share one catalog while their own data stays private.

## Decision

Restrung uses PostgreSQL with Drizzle ORM. Schema changes are versioned migrations generated with `drizzle-kit`. The catalog is filled by a seed script.

Locally the database runs in Docker next to the application.

## Consequences

- Aggregations for the charts are written in SQL and tested against a real database.
- Integration tests need a PostgreSQL instance, locally and in CI.
- A serverless deployment would need a pooled or HTTP-based connection. This depends on the hosting choice, which is still open.

## Alternatives considered

- **SQLite.** It would be enough functionally and is simpler to run. PostgreSQL was chosen because it is closer to what production projects use and costs nothing extra here.
