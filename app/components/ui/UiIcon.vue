<script setup lang="ts">
/**
 * Decorative icon. It is always hidden from assistive technology,
 * so the meaning must come from adjacent text or an aria-label on the parent.
 */
const CIRCLE = 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z';

const PATHS = {
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  info: [CIRCLE, 'M12 11v5', 'M12 7.5v.5'],
  warning: ['M12 4l9.5 16h-19L12 4z', 'M12 10v4', 'M12 17v.5'],
  error: [CIRCLE, 'M12 7.5v5.5', 'M12 16v.5'],
  spinner: ['M12 3a9 9 0 1 0 9 9'],
  sun: [
    'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
    'M12 2v2',
    'M12 20v2',
    'M2 12h2',
    'M20 12h2',
    'M4.9 4.9l1.4 1.4',
    'M17.7 17.7l1.4 1.4',
    'M4.9 19.1l1.4-1.4',
    'M17.7 6.3l1.4-1.4',
  ],
  moon: ['M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'],
} as const;

export type IconName = keyof typeof PATHS;

defineProps<{ name: IconName }>();
</script>

<template>
  <svg
    aria-hidden="true"
    class="size-4 shrink-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <path v-for="d in PATHS[name]" :key="d" :d="d" />
  </svg>
</template>
