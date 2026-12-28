// Stop hook: runs the type check and the unit tests when source files changed.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { projectRoot, readHookInput } from './lib/hook-input.mjs';

const SOURCE_FILE = /\.(ts|vue|mjs|js)$/;
const OUTPUT_TAIL_LINES = 60;

const input = readHookInput();
const root = projectRoot(input);
const tool = (/** @type {string} */ name) => path.join(root, 'node_modules', '.bin', name);

// The agent is already continuing because of this hook. Do not loop.
if (input.stop_hook_active || !existsSync(tool('vitest')) || !hasSourceChanges()) {
  process.exit(0);
}

const checks = [
  { name: 'Type check', command: tool('nuxt'), args: ['typecheck'] },
  {
    name: 'Tests',
    command: tool('vitest'),
    args: ['run', '--project', 'unit', '--project', 'nuxt'],
  },
];

for (const check of checks) {
  const result = spawnSync(check.command, check.args, { cwd: root, encoding: 'utf8' });

  if (result.status !== 0) {
    const output = `${result.stdout}${result.stderr}`.trim().split('\n').slice(-OUTPUT_TAIL_LINES);
    process.stderr.write(`${check.name} failed. Fix it before finishing.\n${output.join('\n')}\n`);
    // Exit code 2 keeps the agent working and passes the message to it.
    process.exit(2);
  }
}

function hasSourceChanges() {
  // List untracked files one by one. By default git collapses a new directory into one line.
  const status = spawnSync('git', ['status', '--porcelain', '--untracked-files=all'], {
    cwd: root,
    encoding: 'utf8',
  });

  return status.stdout.split('\n').some((line) => SOURCE_FILE.test(line.trim()));
}
