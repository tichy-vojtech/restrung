// PostToolUse hook for Edit and Write: formats the edited file and reports lint errors.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { projectRelativePath, projectRoot, readHookInput } from './lib/hook-input.mjs';

const FORMATTED = new Set(['.js', '.mjs', '.ts', '.vue', '.json', '.yml', '.yaml', '.css']);
const LINTED = new Set(['.js', '.mjs', '.ts', '.vue']);
const SKIPPED = ['node_modules/', '.nuxt/', '.output/', 'server/db/migrations/'];

const input = readHookInput();
const root = projectRoot(input);
const filePath = input.tool_input?.file_path;
const relative = filePath ? projectRelativePath(root, filePath) : undefined;
const tool = (/** @type {string} */ name) => path.join(root, 'node_modules', '.bin', name);

if (
  !relative ||
  SKIPPED.some((directory) => relative.startsWith(directory)) ||
  !existsSync(path.join(root, relative)) ||
  !existsSync(tool('prettier'))
) {
  process.exit(0);
}

const extension = path.extname(relative);

if (FORMATTED.has(extension)) {
  spawnSync(tool('prettier'), ['--write', '--ignore-unknown', '--log-level', 'warn', relative], {
    cwd: root,
    stdio: 'ignore',
  });
}

if (LINTED.has(extension)) {
  const lint = spawnSync(tool('eslint'), ['--fix', relative], { cwd: root, encoding: 'utf8' });

  if (lint.status !== 0) {
    process.stderr.write(`ESLint reported problems in ${relative}:\n${lint.stdout}${lint.stderr}`);
    // Exit code 2 feeds the message back to the agent.
    process.exit(2);
  }
}
