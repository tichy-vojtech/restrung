import { mountSuspended } from '@nuxt/test-utils/runtime';
import { describe, expect, it } from 'vitest';
import IndexPage from './index.vue';

describe('index page', () => {
  it('shows the application name as the main heading', async () => {
    const page = await mountSuspended(IndexPage);

    expect(page.get('h1').text()).toBe('Restrung');
  });
});
