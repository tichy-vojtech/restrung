<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui';
import UiIcon from './UiIcon.vue';

withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** Accessible name of the close button. Pass a translated string. */
    closeLabel?: string;
  }>(),
  { closeLabel: 'Close' },
);

const open = defineModel<boolean>('open', { default: false });
</script>

<template>
  <!-- Focus trapping, Escape, scroll locking and focus return come from Reka UI. -->
  <DialogRoot v-model:open="open">
    <DialogTrigger v-if="$slots.trigger" as-child>
      <slot name="trigger" />
    </DialogTrigger>

    <DialogPortal>
      <DialogOverlay class="fixed inset-0 bg-overlay" />
      <DialogContent
        class="fixed top-1/2 left-1/2 w-[min(32rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-line bg-surface p-6 text-fg shadow-raised"
        v-bind="description ? {} : { 'aria-describedby': undefined }"
      >
        <div class="flex items-start justify-between gap-4">
          <DialogTitle class="text-lg font-semibold">{{ title }}</DialogTitle>
          <DialogClose
            :aria-label="closeLabel"
            class="-mt-1 -mr-1 inline-flex size-8 items-center justify-center rounded-md text-fg-muted hover:bg-surface-muted hover:text-fg"
          >
            <UiIcon name="close" />
          </DialogClose>
        </div>

        <DialogDescription v-if="description" class="mt-1 text-sm text-fg-muted">
          {{ description }}
        </DialogDescription>

        <div class="mt-4 text-sm">
          <slot />
        </div>

        <div v-if="$slots.footer" class="mt-6 flex justify-end gap-2">
          <slot name="footer" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
