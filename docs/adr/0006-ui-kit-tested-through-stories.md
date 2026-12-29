# 0006: The UI kit is plain Vue and is tested through its stories

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The components built on Reka UI ([0002](0002-custom-components-on-reka-ui.md)) need documentation and tests. Much of their code is written by an agent, so the checks have to catch what a quick look does not: broken keyboard behavior, missing accessible names, unreadable colors.

Storybook can run the components in two ways: through the Nuxt integration, which boots Nuxt inside Storybook, or as plain Vue.

## Decision

- **The UI kit in `app/components/ui/` is plain Vue.** A component imports only `vue`, `reka-ui` and its siblings. It does not use Nuxt auto-imports, routing, data fetching or translations. Lint rules enforce this.
- **Storybook runs the plain Vue setup**, without the Nuxt integration.
- **Stories are the component tests.** Vitest renders every story in headless Chromium. A story fails on a failed assertion in its `play` function, on an accessibility violation found by axe, and on any Vue warning.
- **Colors come only from semantic tokens.** The default Tailwind palette is removed, so a color outside the tokens does not compile. A unit test checks the contrast of the token pairs that are used together, in both themes.
- **Icons are a small component with inline paths**, not an icon library.

## Consequences

- Text is passed to UI kit components as props and slots. Translation stays in the application.
- Components that need Nuxt, such as the color mode toggle, live outside the UI kit and are tested with `@nuxt/test-utils`.
- Behavior is tested where it actually runs. Focus trapping and focus return in the dialog are checked in a real browser, not in a simulated DOM.
- Each component needs a light and a dark overview story, because the accessibility check sees only what a story renders.
- A stories file holds two kinds of stories. Documentation stories show states and appear on the documentation page. Behavior tests carry the `play` functions and are hidden from it.
- CI needs a browser. It installs headless Chromium before the story tests.
- The icon set is small on purpose. An icon library is reconsidered when the application needs many more icons.

## Alternatives considered

- **The Nuxt integration for Storybook.** Components could use auto-imports, but Storybook would depend on a working Nuxt build and the UI kit would be free to couple itself to the framework.
- **Component tests in a simulated DOM.** Faster to set up, but focus handling and color contrast cannot be trusted there.
- **An icon library.** More icons than the project needs so far, and one more thing to make work outside Nuxt.
