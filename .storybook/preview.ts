import { type Preview, setup } from '@storybook/vue3-vite';
import '../app/assets/css/main.css';

/*
 * A Vue warning is a defect: an unresolved component, a missing required prop,
 * a wrong prop type. Stories run as tests, so a warning fails the test.
 *
 * The handler only records the warning and the story fails afterwards. Throwing
 * inside the handler would leave Vue's warning state locked and silence every
 * later warning on the page.
 */
const vueWarnings: string[] = [];

setup((app) => {
  app.config.warnHandler = (message, _instance, trace) => {
    vueWarnings.push(`${message}${trace}`);
  };
});

const preview: Preview = {
  parameters: {
    layout: 'centered',
    // An accessibility violation fails the story test instead of only showing in the panel.
    a11y: { test: 'error' },
  },

  globalTypes: {
    theme: {
      description: 'Color theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },

  initialGlobals: {
    theme: 'light',
  },

  beforeEach: () => {
    vueWarnings.length = 0;
  },

  afterEach: () => {
    if (vueWarnings.length > 0) {
      throw new Error(`Vue warned while the story ran:\n${vueWarnings.join('\n')}`);
    }
  },

  decorators: [
    (story, context) => {
      const theme = context.globals.theme === 'dark' ? 'dark' : 'light';

      // A story shown on its own owns the document, so the theme goes on <html>, exactly
      // as the application does it. Content rendered in a portal, such as a dialog,
      // follows it. A documentation page shows many stories in one document, so there
      // the theme must stay inside the wrapper below, or one dark story repaints them all.
      if (context.viewMode === 'story') {
        document.documentElement.classList.toggle('dark', theme === 'dark');
      }

      return {
        components: { story },
        setup: () => ({ theme }),
        template: '<div :class="theme" class="bg-canvas p-6 text-fg"><story /></div>',
      };
    },
  ],
};

export default preview;
