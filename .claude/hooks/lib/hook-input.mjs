import { readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * The part of the hook input these scripts use.
 *
 * @typedef {object} HookInput
 * @property {string} [cwd]
 * @property {boolean} [stop_hook_active]
 * @property {{ file_path?: string }} [tool_input]
 */

/**
 * Parses the JSON that Claude Code sends to a hook on standard input.
 *
 * @returns {HookInput}
 */
export function readHookInput() {
  return JSON.parse(readFileSync(0, 'utf8'));
}

/**
 * @param {HookInput} input
 * @returns {string}
 */
export function projectRoot(input) {
  return process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
}

/**
 * Returns the path relative to the project root with forward slashes,
 * or undefined when the file lies outside the project.
 *
 * @param {string} root
 * @param {string} filePath
 * @returns {string | undefined}
 */
export function projectRelativePath(root, filePath) {
  const relative = path.relative(root, path.resolve(root, filePath));

  if (relative === '' || relative.startsWith('..') || path.isAbsolute(relative)) {
    return undefined;
  }

  return relative.split(path.sep).join('/');
}
