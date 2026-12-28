# 0003: Hand-written form composable

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Without a styled component library ([0002](0002-custom-components-on-reka-ui.md)), forms need their own state handling. Validation rules already exist as Zod schemas shared with the server, so a form library would mainly contribute state management.

The application has a handful of forms: registration, sign-in, instrument, setup and review. The setup form has four slots, which produce nested validation errors.

## Decision

Form state is handled by a small composable written for this project. Zod does the validation.

The composable covers:

- values and per-field errors, with Zod issues mapped by their full path,
- touched state, with validation on blur and on submit,
- submitting state and mapping of server-side errors onto fields,
- reset.

Accessibility concerns (linking an error to its field, `aria-invalid`, focusing the first invalid field) belong to the form field component.

## Consequences

- No form library in the dependency tree.
- The same schema validates a request on the client and on the server.
- The composable needs its own unit tests.

## Limits

The composable does not provide generic management of dynamic field lists or asynchronous validation of single fields. If the application starts to need either, this decision is revisited.

## Alternatives considered

- **VeeValidate with Zod.** Mature and complete, but most of its features would stay unused here.
