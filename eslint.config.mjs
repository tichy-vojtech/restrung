// @ts-check
import eslintConfigPrettier from 'eslint-config-prettier';
import withNuxt from './.nuxt/eslint.config.mjs';

/**
 * Layer boundaries. See docs/adr/0001-backend-inside-nuxt.md.
 *
 *   handler (server/api) -> service (server/services) -> repository (server/repositories)
 *
 * Only server/utils/container.ts wires the layers together.
 *
 * The UI kit in app/components/ui is plain Vue and knows nothing about Nuxt or the
 * rest of the application. See docs/adr/0006-ui-kit-tested-through-stories.md.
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

const outsideUiKit = {
  group: [
    '../**',
    '~/**',
    '~~/**',
    '@/**',
    '#imports',
    '#app',
    '#app/**',
    '#components',
    '#shared/**',
    'nuxt',
    'nuxt/*',
    'vue-router',
  ],
  message: 'UI components are plain Vue. They import only their siblings, vue and reka-ui.',
};

// Nuxt auto-imports these. A UI component that relies on that breaks outside Nuxt (Storybook).
const autoImportedGlobals = [
  'ref',
  'shallowRef',
  'computed',
  'reactive',
  'readonly',
  'toRef',
  'toRefs',
  'watch',
  'watchEffect',
  'onMounted',
  'onBeforeUnmount',
  'onUnmounted',
  'nextTick',
  'provide',
  'inject',
  'useId',
  'useSlots',
  'useAttrs',
  'useTemplateRef',
  'useRoute',
  'useRouter',
  'useFetch',
  'useAsyncData',
  'useState',
  'useCookie',
  'useHead',
  'useNuxtApp',
  'useRuntimeConfig',
  'useColorMode',
  'navigateTo',
].map((name) => ({ name, message: 'Import it explicitly. UI components must work outside Nuxt.' }));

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
    name: 'restrung/vue',
    files: ['**/*.vue'],
    rules: {
      // Optional props are typed with TypeScript. An explicit `undefined` default adds nothing.
      'vue/require-default-prop': 'off',
    },
  },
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
    // Comes after the app block and replaces its rule for the UI kit.
    name: 'restrung/boundaries/ui-kit',
    files: ['app/components/ui/**/*.{ts,vue}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [outsideUiKit, serverCode, persistence] }],
      'no-restricted-globals': ['error', ...autoImportedGlobals],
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
