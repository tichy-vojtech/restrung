// @ts-check
import eslintConfigPrettier from 'eslint-config-prettier';
import withNuxt from './.nuxt/eslint.config.mjs';

/**
 * Layer boundaries. See docs/adr/0001-backend-inside-nuxt.md.
 *
 *   handler (server/api) -> service (server/services) -> repository (server/repositories)
 *
 * Only server/utils/container.ts wires the layers together.
 */

const framework = {
  group: [
    'h3',
    'nitropack',
    'nitropack/*',
    'nuxt',
    'nuxt/*',
    '#imports',
    '#nitro*',
    'vue',
    'vue-router',
  ],
  message: 'This layer must not depend on the framework.',
};

const persistence = {
  group: ['drizzle-orm', 'drizzle-orm/*', 'postgres', '**/db/**', '**/repositories/**'],
  message: 'Only repositories talk to the database. Other layers go through a service.',
};

const container = {
  group: ['**/utils/container', '**/utils/container.*'],
  message: 'Services receive their dependencies as arguments.',
};

const serverCode = {
  group: ['**/server/**', '~~/server/**', '#server/**'],
  message: 'Server code is reachable over HTTP only. Share types through the shared directory.',
};

const appCode = {
  group: ['**/app/**', '~/**', '@/**', '#app', '#app/**'],
  message: 'Shared code must not depend on the client application.',
};

// Nitro auto-imports are not import statements, so they are restricted as globals.
const frameworkGlobals = [
  'defineEventHandler',
  'createError',
  'getQuery',
  'getRouterParam',
  'readBody',
  'readValidatedBody',
  'getValidatedQuery',
  'setResponseStatus',
  'setResponseHeader',
  'useRuntimeConfig',
  'useStorage',
  'useNitroApp',
  'useContainer',
].map((name) => ({ name, message: 'Services must not depend on the framework or the container.' }));

export default withNuxt(
  {
    name: 'restrung/boundaries/services',
    files: ['server/services/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [framework, persistence, container] }],
      'no-restricted-globals': ['error', ...frameworkGlobals],
    },
  },
  {
    name: 'restrung/boundaries/handlers',
    files: ['server/api/**/*.ts', 'server/routes/**/*.ts', 'server/middleware/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [persistence] }],
    },
  },
  {
    name: 'restrung/boundaries/app',
    files: ['app/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [serverCode, persistence] }],
    },
  },
  {
    name: 'restrung/boundaries/shared',
    files: ['shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [framework, persistence, serverCode, appCode] },
      ],
    },
  },
  eslintConfigPrettier,
);
