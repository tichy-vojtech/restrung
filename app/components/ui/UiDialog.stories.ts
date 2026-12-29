import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import UiButton from './UiButton.vue';
import UiDialog from './UiDialog.vue';

const meta = {
  title: 'UI/Dialog',
  component: UiDialog,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A modal dialog. While it is open, the keyboard focus stays inside it, Escape closes it and the focus then returns to the element that opened it. This behavior comes from Reka UI.',
      },
    },
  },
  args: {
    title: 'Remove this setup?',
    description: 'The review written for it is removed as well.',
  },
  render: (args) => ({
    components: { UiButton, UiDialog },
    // Storybook args are reactive, so the dialog writes its state back into them.
    setup: () => ({ args }),
    template: `
      <UiDialog v-bind="args" v-model:open="args.open">
        <template #trigger><UiButton variant="danger">Remove setup</UiButton></template>
        Dominant G, D and A with a Gold Label E, mounted on 3 March.
        <template #footer>
          <UiButton variant="ghost" @click="args.open = false">Keep it</UiButton>
          <UiButton variant="danger" @click="args.open = false">Remove</UiButton>
        </template>
      </UiDialog>
    `,
  }),
} satisfies Meta<typeof UiDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// A dialog covers the whole page. On the documentation page an open one is shown in its own frame.
const framed = { inline: false, height: '22rem' } as const;

// The story template writes into Storybook args, which no page would do. The snippet
// on the documentation page shows the usage in an application instead.
const usage = (options: { description: boolean }) => `<UiDialog
  v-model:open="open"
  title="Remove this setup?"${
    options.description ? '\n  description="The review written for it is removed as well."' : ''
  }
>
  <template #trigger>
    <UiButton variant="danger">Remove setup</UiButton>
  </template>

  Dominant G, D and A with a Gold Label E, mounted on 3 March.

  <template #footer>
    <UiButton variant="ghost" @click="open = false">Keep it</UiButton>
    <UiButton variant="danger" @click="remove">Remove</UiButton>
  </template>
</UiDialog>`;

/*
 * Documentation stories. Each one shows a state of the component.
 */

/** Closed. Press the button to open the dialog and try it with the keyboard. */
export const Default: Story = {
  parameters: {
    docs: { source: { language: 'html', code: usage({ description: true }) } },
  },
};

/** Open, with a title, a description, content and footer actions. */
export const Open: Story = {
  args: { open: true },
  // Same usage as above, only in another state, so the snippet is not repeated.
  parameters: { docs: { story: framed, canvas: { sourceState: 'none' } } },
};

/** The same in the dark theme. */
export const OpenDark: Story = {
  ...Open,
  globals: { theme: 'dark' },
};

/** The description is optional. */
export const WithoutDescription: Story = {
  args: { open: true, description: undefined },
  parameters: {
    docs: {
      story: framed,
      source: { language: 'html', code: usage({ description: false }) },
    },
  },
};

/*
 * Behavior tests. They all start from the closed dialog above and differ only in the steps
 * of their `play` function, which is why they look the same until they run. They run in a
 * browser with `pnpm test:stories` and stay out of the documentation page. Open one and
 * look at the Interactions panel to watch it step by step.
 */

// The dialog is rendered in a portal, outside the story canvas.
const findDialog = () => screen.findByRole('dialog', { name: 'Remove this setup?' });

const openFromTrigger = async (canvasElement: HTMLElement) => {
  const trigger = within(canvasElement).getByRole('button', { name: 'Remove setup' });
  await userEvent.click(trigger);

  return { trigger, dialog: await findDialog() };
};

export const TestOpeningMovesFocusInside: Story = {
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const { dialog } = await openFromTrigger(canvasElement);

    await expect(dialog).toHaveAccessibleDescription(
      'The review written for it is removed as well.',
    );
    // Focus moves into the dialog, so the keyboard does not stay on the page behind it.
    await expect(dialog).toContainElement(document.activeElement as HTMLElement);
  },
};

export const TestEscapeClosesAndReturnsFocus: Story = {
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const { trigger } = await openFromTrigger(canvasElement);

    await userEvent.keyboard('{Escape}');

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    // Focus returns to where the user was.
    await expect(trigger).toHaveFocus();
  },
};

export const TestCloseButtonCloses: Story = {
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const { dialog } = await openFromTrigger(canvasElement);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  },
};

export const TestFocusStaysInside: Story = {
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const { dialog } = await openFromTrigger(canvasElement);

    // More presses than there are focusable elements: focus must wrap, not escape.
    for (let press = 0; press < 5; press += 1) {
      await userEvent.tab();
      await expect(dialog).toContainElement(document.activeElement as HTMLElement);
    }
  },
};

export const TestDarkThemeReachesThePortal: Story = {
  ...OpenDark,
  tags: ['!autodocs'],
  play: async () => {
    const dialog = await findDialog();

    // The dialog is rendered outside the story, directly in <body>. It is dark only
    // because the theme class sits on <html>.
    await expect(document.documentElement).toHaveClass('dark');
    await expect(getComputedStyle(dialog).backgroundColor).not.toBe('rgb(255, 255, 255)');
  },
};
