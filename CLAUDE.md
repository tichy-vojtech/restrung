@AGENTS.md

## Claude Code

The shared instructions above apply to every agent. This section covers what is specific to Claude Code.

- `.claude/settings.json` holds the project permissions and hooks.
- After each file edit a hook formats the file and runs ESLint on it. Fix what it reports instead of working around it.
- Before a turn ends, a hook runs the type check and the unit tests if source files changed. A failure sends you back to fix it.
- A hook blocks edits to `.env` files, `pnpm-lock.yaml`, generated migration metadata and committed migrations.
