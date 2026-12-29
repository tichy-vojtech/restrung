<script setup lang="ts">
import UiIcon, { type IconName } from './UiIcon.vue';

type Variant = 'info' | 'success' | 'warning' | 'danger';

withDefaults(
  defineProps<{
    variant?: Variant;
    title?: string;
  }>(),
  { variant: 'info' },
);

const SURFACES: Record<Variant, string> = {
  info: 'border-info-line bg-info-surface',
  success: 'border-success-line bg-success-surface',
  warning: 'border-warning-line bg-warning-surface',
  danger: 'border-danger-line bg-danger-surface',
};

const ACCENTS: Record<Variant, string> = {
  info: 'text-info-fg',
  success: 'text-success-fg',
  warning: 'text-warning-fg',
  danger: 'text-danger-fg',
};

const ICONS: Record<Variant, IconName> = {
  info: 'info',
  success: 'check',
  warning: 'warning',
  danger: 'error',
};
</script>

<template>
  <!-- A failure interrupts the screen reader. Everything else waits its turn. -->
  <div
    :role="variant === 'danger' ? 'alert' : 'status'"
    class="flex gap-3 rounded-md border p-4 text-sm text-fg"
    :class="SURFACES[variant]"
  >
    <UiIcon :name="ICONS[variant]" class="mt-0.5" :class="ACCENTS[variant]" />
    <div class="flex flex-col gap-1">
      <p v-if="title" class="font-medium" :class="ACCENTS[variant]">{{ title }}</p>
      <div><slot /></div>
    </div>
  </div>
</template>
