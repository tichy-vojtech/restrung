import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, within } from 'storybook/test';
import UiAlert from './UiAlert.vue';

const meta = {
  title: 'UI/Alert',
  component: UiAlert,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A message about the state of the page or the result of an action. A `danger` alert interrupts the screen reader. The other variants wait until it finishes speaking.',
      },
    },
  },
  args: {
    title: 'Setup saved',
  },
  render: (args) => ({
    components: { UiAlert },
    setup: () => ({ args }),
    template: '<UiAlert v-bind="args" class="w-96">The strings are now on your violin.</UiAlert>',
  }),
} satisfies Meta<typeof UiAlert>;

export default meta;
type Story = StoryObj<typeof meta>;

// Overviews are galleries, not usage examples, so they show no code snippet.
const withoutCode = { docs: { canvas: { sourceState: 'none' } } } as const;

/*
 * Documentation stories. Each one shows a state of the component.
 */

/** Neutral information. This is the default variant. */
export const Info: Story = {
  args: { variant: 'info', title: 'Demo account' },
};

/** An action succeeded. */
export const Success: Story = {
  args: { variant: 'success' },
};

/** Something needs attention but nothing failed. */
export const Warning: Story = {
  args: { variant: 'warning', title: 'Strings are 9 months old' },
};

/** An action failed. */
export const Danger: Story = {
  args: { variant: 'danger', title: 'Could not save the setup' },
};

/** The title is optional. */
export const WithoutTitle: Story = {
  args: { variant: 'info', title: undefined },
};

const overview = {
  components: { UiAlert },
  template: `
    <div class="flex w-96 flex-col gap-3">
      <UiAlert variant="info" title="Demo account">Data is reset every night.</UiAlert>
      <UiAlert variant="success" title="Setup saved">The strings are now on your violin.</UiAlert>
      <UiAlert variant="warning" title="Strings are 9 months old">Consider a new set.</UiAlert>
      <UiAlert variant="danger" title="Could not save the setup">Try again in a moment.</UiAlert>
    </div>
  `,
};

/** All four variants. */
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

export const TestInfoWaitsItsTurn: Story = {
  ...Info,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Demo account');
  },
};

export const TestDangerInterrupts: Story = {
  ...Danger,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('alert')).toHaveTextContent(
      'Could not save the setup',
    );
  },
};
