# 0002: Custom components on Reka UI

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

The application needs about 15–18 UI components. Some are simple (button, input, card, badge). Others are hard to get right: searchable select, dialog, dropdown menu, tooltip, toast, tabs, slider. Their difficulty lies in focus management, keyboard control, positioning and screen-reader support.

A styled component library would give a decent result quickly, but the front end would then be mostly assembled from ready-made parts.

## Decision

Restrung has its own component set built on Reka UI primitives and styled with Tailwind CSS.

- **Reka UI** supplies the behavior and accessibility of the complex components.
- **The component API, variants, design tokens, dark mode and states** are written for this project.
- **Domain components** (cross input, tone map, string badge) are custom, including their behavior.

## Consequences

- Storybook becomes a required part of the project. It documents the component set.
- Automated accessibility checks and keyboard tests guard the components, because much of the styling layer is written by an agent.
- Features that a styled library would bundle need their own solution: icons, color mode, toasts and form handling (see [0003](0003-hand-written-form-composable.md)).
- Visual consistency is the author's responsibility. Design tokens are defined before the first components.
- VueUse arrives as a dependency of Reka UI. It is used selectively, for composables over browser APIs with server-rendering edge cases.

## Alternatives considered

- **Nuxt UI.** Faster and well designed, and built on the same primitives. Rejected because it shows little component design.
- **Components written entirely from scratch.** Weeks of extra work with worse accessibility than a maintained library.
