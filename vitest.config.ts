import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineVitestProject } from '@nuxt/test-utils/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Integration tests read DATABASE_URL. Variables already set in the environment win.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const fromRoot = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const alias = {
  '#shared': fromRoot('./shared'),
};

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: 'unit',
          environment: 'node',
          include: ['server/**/*.test.ts', 'shared/**/*.test.ts', 'test/unit/**/*.test.ts'],
        },
      },
      {
        resolve: { alias },
        test: {
          name: 'integration',
          environment: 'node',
          include: ['test/integration/**/*.test.ts'],
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          environment: 'nuxt',
          include: ['app/**/*.test.ts'],
        },
      }),
      {
        // Every story is a test: it renders in a real browser, runs its play function
        // and is checked for accessibility violations.
        // The plugin applies the Vite setup from .storybook/main.ts (Vue and Tailwind).
        plugins: [storybookTest({ configDir: fromRoot('./.storybook') })],
        // Pre-bundle these up front. If Vite discovers them during a run, it reloads
        // the page and the run fails, which happens on every cold cache such as CI.
        optimizeDeps: {
          include: ['vue', 'reka-ui', '@storybook/vue3-vite'],
        },
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
