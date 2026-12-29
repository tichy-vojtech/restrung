import type { StorybookConfig } from '@storybook/vue3-vite';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { mergeConfig } from 'vite';

/**
 * Storybook runs the UI components as plain Vue, without Nuxt.
 * A component that works here does not depend on Nuxt auto-imports or modules.
 */
const config: StorybookConfig = {
  framework: '@storybook/vue3-vite',
  stories: ['../app/components/**/*.stories.ts'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  // The project has no vite.config of its own, because Nuxt owns the Vite setup.
  // This is the whole build configuration the components need.
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      plugins: [vue(), tailwindcss()],
      server: {
        watch: {
          // Vite watches the whole project root. Storybook only needs the application
          // sources, so build output and unrelated folders are left out to save file watchers.
          ignored: [
            '**/.output/**',
            '**/.nuxt/**',
            '**/.data/**',
            '**/storybook-static/**',
            '**/coverage/**',
            '**/server/**',
            '**/test/**',
            '**/docs/**',
            '**/.claude/**',
            '**/.github/**',
            '**/.idea/**',
            '**/.vscode/**',
          ],
        },
      },
    }),
};

export default config;
