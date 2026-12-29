import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import UiButton from './UiButton.vue';

// The button has no click event of its own: a native click falls through to the element.
const onClick = fn();

const meta = {
  title: 'UI/Button',
  component: UiButton,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Triggers an action. To navigate, render it as a link with `as` or `asChild`, so that it stays a real link for the keyboard, the screen reader and "open in new tab".',
      },
    },
  },
  beforeEach: () => {
    onClick.mockClear();
  },
  render: (args) => ({
    components: { UiButton },
    setup: () => ({ args }),
    template: '<UiButton v-bind="args">Save changes</UiButton>',
  }),
} satisfies Meta<typeof UiButton>;

export default meta;
type Story = StoryObj<typeof meta>;

// Overviews are galleries, not usage examples, so they show no code snippet.
const withoutCode = { docs: { canvas: { sourceState: 'none' } } } as const;

// The same button with a listener attached, for the tests that count clicks.
const withClickSpy: Story['render'] = (args) => ({
  components: { UiButton },
  setup: () => ({ args, onClick }),
  template: '<UiButton v-bind="args" @click="onClick">Save changes</UiButton>',
});

/*
 * Documentation stories. Each one shows a state of the component.
 */

/** The main action of a view. */
export const Primary: Story = {
  args: { variant: 'primary' },
};

/** The native `disabled` state. The button leaves the tab order. */
export const Disabled: Story = {
  args: { variant: 'primary', disabled: true },
};

/**
 * Use while the action is running. Unlike a disabled button, it keeps the focus,
 * so a keyboard user is not thrown back to the start of the page.
 */
export const Loading: Story = {
  args: { variant: 'primary', loading: true },
};

/**
 * `as` swaps the rendered HTML element. Here the button is an `<a>` and takes `href`.
 * Use it for plain HTML elements.
 */
export const AsAnchorElement: Story = {
  render: (args) => ({
    components: { UiButton },
    setup: () => ({ args }),
    template: '<UiButton v-bind="args" as="a" href="#catalog">Open catalog</UiButton>',
  }),
  args: { variant: 'secondary' },
};

/**
 * `asChild` renders no element of its own and styles the child you pass in.
 * Use it when the element is a component with its own props, typically `NuxtLink`:
 * `<UiButton as-child><NuxtLink to="/catalog">Open catalog</NuxtLink></UiButton>`.
 */
export const AsChild: Story = {
  render: (args) => ({
    components: { UiButton },
    setup: () => ({ args }),
    template: '<UiButton v-bind="args" as-child><a href="#catalog">Open catalog</a></UiButton>',
  }),
  args: { variant: 'secondary' },
};

const overview = {
  components: { UiButton },
  template: `
    <div class="grid grid-cols-4 items-center gap-3">
      <template v-for="size in ['md', 'sm']" :key="size">
        <UiButton v-for="variant in ['primary', 'secondary', 'ghost', 'danger']" :key="variant" :variant="variant" :size="size">
          {{ variant }}
        </UiButton>
      </template>
      <UiButton v-for="variant in ['primary', 'secondary', 'ghost', 'danger']" :key="variant" :variant="variant" loading>
        Saving
      </UiButton>
    </div>
  `,
};

/** Every variant in both sizes, and the loading state. */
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

export const TestClickReachesTheListener: Story = {
  ...Primary,
  render: withClickSpy,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Save changes' }));

    await expect(onClick).toHaveBeenCalledOnce();
  },
};

export const TestDisabledIgnoresClicks: Story = {
  ...Disabled,
  render: withClickSpy,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' });

    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(onClick).not.toHaveBeenCalled();
  },
};

export const TestLoadingKeepsFocusAndIgnoresActivation: Story = {
  ...Loading,
  render: withClickSpy,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' });

    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-busy', 'true');

    await userEvent.keyboard('{Enter}');
    await expect(onClick).not.toHaveBeenCalled();
  },
};

export const TestAsRendersTheGivenElement: Story = {
  ...AsAnchorElement,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Open catalog' });

    await expect(link).toHaveAttribute('href', '#catalog');
    // Button attributes must not leak onto an anchor.
    await expect(link).not.toHaveAttribute('type');
  },
};

export const TestAsChildStylesTheChild: Story = {
  ...AsChild,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: 'Open catalog' });

    // One element only: the child itself, with the look of a button and no button around it.
    await expect(canvas.queryByRole('button')).not.toBeInTheDocument();
    await expect(link).toHaveClass('bg-surface');
    await expect(link).not.toHaveAttribute('type');
  },
};
