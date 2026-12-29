<script setup lang="ts">
import { Label } from 'reka-ui';
import { computed, provide, useId } from 'vue';
import { formFieldKey } from './form-field';

const props = defineProps<{
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
}>();

const id = useId();
const controlId = `${id}-control`;
const hintId = `${id}-hint`;
const errorId = `${id}-error`;

const describedBy = computed(() => {
  const ids = [props.hint ? hintId : undefined, props.error ? errorId : undefined].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
});

// The control inside the default slot picks these up, so the label, the hint
// and the error are linked to it without any wiring in the page.
provide(formFieldKey, {
  controlId,
  describedBy,
  invalid: computed(() => Boolean(props.error)),
  required: computed(() => Boolean(props.required)),
});
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <Label :for="controlId" class="text-sm font-medium text-fg">
      {{ label }}
      <span v-if="required" aria-hidden="true" class="text-danger-fg">*</span>
    </Label>
    <slot />
    <p v-if="hint" :id="hintId" class="text-sm text-fg-muted">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="text-sm text-danger-fg">{{ error }}</p>
  </div>
</template>
