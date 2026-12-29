<script setup lang="ts">
import { Primitive } from 'reka-ui';
import { type Component, computed } from 'vue';
import UiIcon from './UiIcon.vue';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md';

interface Props {
  /** Visual weight. Use one primary button per view. */
  variant?: Variant;
  size?: Size;
  /** Native button type. Ignored when the button renders as another element. */
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  /** Shows a spinner and ignores activation. The button stays focusable. */
  loading?: boolean;
  /**
   * The HTML element to render instead of `<button>`, for example `"a"`.
   * The button keeps its look and you add the attributes of that element, such as `href`.
   * For a component such as `NuxtLink`, use `asChild`.
   */
  as?: string | Component;
  /**
   * Renders no element of its own. The look and behavior are applied to the single
   * child you put inside, so a link component can look like a button:
   * `<UiButton as-child><NuxtLink to="/catalog">Catalog</NuxtLink></UiButton>`.
   */
  asChild?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  as: 'button',
  variant: 'secondary',
  size: 'md',
  type: 'button',
});

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors select-none ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-fg hover:bg-surface-muted',
  ghost: 'text-fg hover:bg-surface-muted',
  danger: 'bg-danger text-on-danger hover:bg-danger-hover',
};

const SIZES: Record<Size, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
};

// `type` and `disabled` are button attributes. With `as` or `as-child` the element may be a link.
const isNativeButton = computed(() => props.as === 'button' && !props.asChild);
const isInactive = computed(() => props.disabled || props.loading);

function blockWhenInactive(event: MouseEvent) {
  if (isInactive.value) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
}
</script>

<template>
  <Primitive
    :as="as"
    :as-child="asChild"
    :type="isNativeButton ? type : undefined"
    :disabled="isNativeButton && disabled ? true : undefined"
    :aria-disabled="isInactive && !(isNativeButton && disabled) ? 'true' : undefined"
    :aria-busy="loading ? 'true' : undefined"
    :class="[BASE, VARIANTS[variant], SIZES[size]]"
    @click.capture="blockWhenInactive"
  >
    <UiIcon v-if="loading" name="spinner" class="animate-spin" />
    <slot />
  </Primitive>
</template>
