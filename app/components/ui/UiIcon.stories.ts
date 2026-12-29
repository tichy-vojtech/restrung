import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect } from 'storybook/test';
import UiIcon from './UiIcon.vue';

const meta = {
  title: 'UI/Icon',
  component: UiIcon,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A decorative icon. It is hidden from assistive technology, so the meaning must come from the text next to it or from an `aria-label` on the parent. It takes the color of the surrounding text.',
      },
    },
  },
  args: {
    name: 'check',
  },
} satisfies Meta<typeof UiIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

// Overviews are galleries, not usage examples, so they show no code snippet.
const withoutCode = { docs: { canvas: { sourceState: 'none' } } } as const;

/*
 * Documentation stories. Each one shows a state of the component.
 */

/** One icon. Pick another with the `name` control. */
export const Default: Story = {};

const overview = {
  components: { UiIcon },
  setup: () => ({
    names: ['close', 'check', 'info', 'warning', 'error', 'spinner', 'sun', 'moon'] as const,
  }),
  template: `
    <ul class="grid grid-cols-4 gap-4 text-sm">
      <li v-for="name in names" :key="name" class="flex items-center gap-2">
        <UiIcon :name="name" /> {{ name }}
      </li>
    </ul>
  `,
};

/** Every icon with its name. */
export const Overview: Story = {
  render: () => overview,
  parameters: withoutCode,
};

/** The same in the dark theme. */
export const OverviewDark: Story = {
  ...Overview,
  globals: { theme: 'dark' },
};

/*
 * Behavior tests. They run in a browser with `pnpm test:stories` and stay out of the
 * documentation page. Open one and look at the Interactions panel to watch it step by step.
 */

export const TestHiddenFromAssistiveTechnology: Story = {
  ...Default,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  },
};
