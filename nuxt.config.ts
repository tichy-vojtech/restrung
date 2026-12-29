import tailwindcss from '@tailwindcss/vite';

const strictCompilerOptions = {
  noUncheckedIndexedAccess: true,
};

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  modules: ['@nuxt/eslint', '@nuxtjs/color-mode'],

  devtools: { enabled: true },

  // No usage data leaves the machine. Storybook's telemetry is off as well.
  telemetry: false,

  app: {
    head: {
      title: 'Restrung',
      htmlAttrs: { lang: 'en' },
    },
  },

  css: ['~/assets/css/main.css'],

  // Only .vue files are components. Stories and helpers live next to them.
  components: [{ path: '~/components', extensions: ['vue'] }],

  colorMode: {
    // The theme is a plain "dark" class on <html>, which is what tokens.css expects.
    classSuffix: '',
    preference: 'system',
    fallback: 'light',
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    strict: true,
    tsConfig: { compilerOptions: strictCompilerOptions },
  },

  nitro: {
    typescript: {
      tsConfig: { compilerOptions: strictCompilerOptions },
    },
  },

  eslint: {
    config: {
      // Formatting is Prettier's job.
      stylistic: false,
    },
  },
});
