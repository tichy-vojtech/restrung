const strictCompilerOptions = {
  noUncheckedIndexedAccess: true,
};

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',

  modules: ['@nuxt/eslint'],

  devtools: { enabled: true },

  app: {
    head: {
      title: 'Restrung',
      htmlAttrs: { lang: 'en' },
    },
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
