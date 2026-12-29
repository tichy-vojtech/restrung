---
name: new-component
description: Add a reusable component to the Restrung UI kit in app/components/ui, together with its stories. Use when asked to create a UI component such as a select, tabs, a tooltip, a badge or a switch.
---

# New UI kit component

A UI kit component is plain Vue. It lives in `app/components/ui/`, is named `Ui<Name>.vue` and ships with `Ui<Name>.stories.ts`. The stories are its documentation and its tests.

Read these before you write anything. Follow their shape instead of inventing a new one.

| Pattern | Reference |
|---|---|
| Variants and sizes as typed class maps | `app/components/ui/UiButton.vue` |
| Wrapping Reka UI primitives | `app/components/ui/UiDialog.vue` |
| Passing state to child controls with provide and inject | `app/components/ui/UiFormField.vue`, `UiInput.vue`, `form-field.ts` |
| Stories with play functions and theme overviews | `app/components/ui/UiDialog.stories.ts`, `UiButton.stories.ts` |

Decisions behind these rules: `docs/adr/0002-custom-components-on-reka-ui.md` and `docs/adr/0006-ui-kit-tested-through-stories.md`.

## Steps

1. **Check Reka UI first.** If the component has behavior (focus management, keyboard control, positioning, open and closed state), build it on the matching Reka UI primitive. Do not write that behavior by hand.
2. **Write the component.**
   - Import everything explicitly from `vue`, `reka-ui` and sibling files. Nothing from Nuxt, nothing from outside `app/components/ui/`.
   - Type the props with TypeScript. Variants are a union type and a `Record<Variant, string>` of classes.
   - Use only token utilities for color (`bg-surface`, `text-fg`, `border-line`, ...). The default Tailwind palette does not exist in this project.
   - Take every visible or spoken text as a prop or a slot. The UI kit does not translate.
   - Do not style focus. One global `:focus-visible` rule covers every element.
3. **Write the stories.** A stories file has two parts, in this order.
   - **Documentation stories** show the states of the component. They have no `play` function. Put a JSDoc comment above each one: it becomes the description on the documentation page. Keep the render function to `setup: () => ({ args })` and a template whose root is the component, so that Storybook can generate the usage snippet.
   - An `Overview` story that shows all variants, and an `OverviewDark` story with `globals: { theme: 'dark' }`. Both hide the code snippet with the `withoutCode` parameters.
   - **Behavior tests** are separate stories named `Test…`, tagged `['!autodocs']` and built on a documentation story with a spread (`...Disabled`). Their `play` function asserts the behavior a user relies on. Query by role and accessible name.
   - If a state appears only after interaction (an open menu, a visible tooltip), make it reachable through args and add a light and a dark documentation story in that state. The accessibility check runs on what is on screen when the story finishes. A component that covers the page is shown in its own frame, see `framed` in the dialog stories.
   - Do not set the theme yourself. The decorator in `.storybook/preview.ts` scopes it to the story.
4. **Add tokens only if needed.** A new color goes into both themes in `app/assets/css/tokens.css`, is mapped in `main.css`, and gets its contrast pairs in `test/unit/design-tokens.test.ts`.
5. **Run the checks.**
   - `pnpm test:stories` renders every story in a real browser. It fails on a failed assertion, an accessibility violation or a Vue warning.
   - `pnpm check` before you report the task as done.
6. **Look at the result.** Start `pnpm storybook` or build it with `pnpm storybook:build`. Open the documentation page of the component, not only single stories: check that both themes render side by side, that every story has a description and that "Show code" shows how to use the component. The story tests do not cover the documentation page, and passing checks do not prove that it looks right.

## Do not

- Do not disable an accessibility rule or a lint rule to make a story pass. Fix the component.
- Do not put a component that needs Nuxt (routing, color mode, data fetching, translations) into the UI kit. It belongs in `app/components/` and is tested with `@nuxt/test-utils`.
- Do not add a dependency for something Reka UI or a few lines of code already cover.
