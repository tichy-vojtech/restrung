<script setup lang="ts">
const colorMode = useColorMode();

const isDark = computed(() => colorMode.value === 'dark');

function toggle() {
  colorMode.preference = isDark.value ? 'light' : 'dark';
}
</script>

<template>
  <!-- The theme is known only in the browser, so the server renders a placeholder of the same size. -->
  <ClientOnly>
    <UiButton
      variant="ghost"
      size="sm"
      :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
      @click="toggle"
    >
      <UiIcon :name="isDark ? 'sun' : 'moon'" />
    </UiButton>
    <template #fallback>
      <span class="inline-block h-8 w-10" />
    </template>
  </ClientOnly>
</template>
