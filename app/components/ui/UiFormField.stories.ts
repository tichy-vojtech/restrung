import type { Meta, StoryObj } from '@storybook/vue3-vite';
import { expect, userEvent, within } from 'storybook/test';
import UiFormField from './UiFormField.vue';
import UiInput from './UiInput.vue';

const meta = {
  title: 'UI/FormField',
  component: UiFormField,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Wraps one control with its label, hint and error. The control inside picks up the `id`, the description and the invalid and required state on its own, so the page does not wire them together.',
      },
    },
  },
  args: {
    label: 'Email',
  },
  render: (args) => ({
    components: { UiFormField, UiInput },
    setup: () => ({ args }),
    template: `
      <UiFormField v-bind="args" class="w-80">
        <UiInput type="email" autocomplete="email" />
      </UiFormField>
    `,
  }),
} satisfies Meta<typeof UiFormField>;

export default meta;
type Story = StoryObj<typeof meta>;

// Overviews are galleries, not usage examples, so they show no code snippet.
const withoutCode = { docs: { canvas: { sourceState: 'none' } } } as const;

/*
 * Documentation stories. Each one shows a state of the component.
 */

/** A label and a control. */
export const Default: Story = {};

/** The hint is read out together with the label when the control gets focus. */
export const WithHint: Story = {
  args: { hint: 'Used only to sign you in.' },
};

/** Passing `error` marks the control as invalid and links the message to it. */
export const WithError: Story = {
  args: { hint: 'Used only to sign you in.', error: 'Enter a valid email address.' },
};

/** The asterisk is decorative. Assistive technology gets the state from the control. */
export const Required: Story = {
  args: { required: true },
};

/** `UiInput` also works on its own. It then needs its own accessible name. */
export const StandaloneInput: Story = {
  render: () => ({
    components: { UiInput },
    template:
      '<UiInput class="w-80" type="search" aria-label="Search the catalog" placeholder="Dominant, Evah Pirazzi…" />',
  }),
  parameters: {
    docs: {
      source: {
        language: 'html',
        code: '<UiInput v-model="query" type="search" aria-label="Search the catalog" placeholder="Dominant, Evah Pirazzi…" />',
      },
    },
  },
};

const overview = {
  components: { UiFormField, UiInput },
  template: `
    <div class="grid w-[40rem] grid-cols-2 gap-6">
      <UiFormField label="Instrument name"><UiInput model-value="Guarneri copy, 2015" /></UiFormField>
      <UiFormField label="Instrument name" hint="Shown in your setup history."><UiInput placeholder="My violin" /></UiFormField>
      <UiFormField label="Instrument name" required><UiInput /></UiFormField>
      <UiFormField label="Instrument name" error="Enter a name."><UiInput /></UiFormField>
      <UiFormField label="Instrument name"><UiInput disabled model-value="Read only" /></UiFormField>
    </div>
  `,
};

/** Filled, with a hint, required, invalid and disabled. */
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

export const TestLabelIsLinkedToTheControl: Story = {
  ...Default,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    // Finding the input by its label proves the two are linked.
    const input = within(canvasElement).getByLabelText('Email');

    await userEvent.type(input, 'ada@example.com');
    await expect(input).toHaveValue('ada@example.com');
    await expect(input).not.toHaveAttribute('aria-invalid');
  },
};

export const TestHintDescribesTheControl: Story = {
  ...WithHint,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Email');

    await expect(input).toHaveAccessibleDescription('Used only to sign you in.');
  },
};

export const TestErrorMarksTheControlInvalid: Story = {
  ...WithError,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText('Email');

    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription(
      'Used only to sign you in. Enter a valid email address.',
    );
  },
};

export const TestRequiredStateIsOnTheControl: Story = {
  ...Required,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    // The asterisk is not part of the accessible name.
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' });

    await expect(input).toBeRequired();
  },
};

export const TestStandaloneInputTakesText: Story = {
  ...StandaloneInput,
  tags: ['!autodocs'],
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('searchbox', { name: 'Search the catalog' });

    await userEvent.type(input, 'Obligato');
    await expect(input).toHaveValue('Obligato');
  },
};
