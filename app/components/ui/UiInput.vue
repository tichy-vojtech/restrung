<script setup lang="ts">
import { inject } from 'vue';
import { formFieldKey } from './form-field';

withDefaults(
  defineProps<{
    type?: 'text' | 'email' | 'password' | 'search' | 'url' | 'tel';
    /** Marks the input as invalid when it is used without a form field. */
    invalid?: boolean;
  }>(),
  { type: 'text' },
);

const model = defineModel<string>({ default: '' });

// Inside a UiFormField the id, the description and the state come from the field.
const field = inject(formFieldKey, undefined);
</script>

<template>
  <input
    :id="field?.controlId"
    v-model="model"
    :type="type"
    :required="field?.required.value ? true : undefined"
    :aria-invalid="invalid || field?.invalid.value ? 'true' : undefined"
    :aria-describedby="field?.describedBy.value"
    class="h-10 w-full rounded-md border border-line-strong bg-surface px-3 text-sm text-fg placeholder:text-fg-muted disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger"
  />
</template>
