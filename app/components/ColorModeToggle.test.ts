import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import ColorModeToggle from './ColorModeToggle.vue';

describe('color mode toggle', () => {
  it('names the theme it switches to and flips it on click', async () => {
    const toggle = await mountSuspended(ColorModeToggle);
    const button = toggle.get('button');

    expect(button.attributes('aria-label')).toBe('Switch to dark theme');

    await button.trigger('click');

    expect(useColorMode().preference).toBe('dark');
  });
});
