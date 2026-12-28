# Product brief

Working document from the initial design phase. It describes what Restrung is and what the first version contains. Technical decisions are recorded separately in the [architecture decision records](adr/README.md).

## Goals

Restrung solves a real problem: a player who tries many strings, brands and combinations cannot remember how each of them sounded.

It is also a portfolio project. It should demonstrate:

- a finished front end in Vue and Nuxt (components, custom visualizations, accessibility, tests),
- working knowledge of the back end (data model, authorization, migrations, API tests),
- an agent-assisted way of working (repository setup, specifications, checks).

## What it does

A user records which strings were on which instrument and rates each such setup. The ratings feed charts that show which strings are brighter, warmer or more powerful, and how they behaved on a specific instrument.

Ratings are personal. Every user has an account and sees only their own data. The string catalog is shared.

## Domain model

### Why the unit is not a single string

- Strings are often mixed, for example three strings from one line and a different E.
- The same string sounds different on every instrument.

The core entity is therefore a **setup**: four strings on a specific instrument over a period of time.

### Entities

| Entity | Main attributes | Note |
|---|---|---|
| User | email, password hash (empty for OAuth), GitHub ID, name, locale | |
| Instrument | owner, type, name, note | the instrument type defines the string positions |
| Brand | name | shared catalog |
| Line | brand, name, owner (empty = shared catalog) | a user can add a private line |
| Catalog string | line, position, core material, winding, silk colors at both ends | 4–6 rows per line |
| Setup | instrument, mounted on, removed on | |
| Setup slot | setup, position, catalog string, tension, end type | tension and end type are chosen per slot, not stored in the catalog |
| Review | setup (1:1), parameters, note | see the rating model |

### Enumerations

- **Position (violin):** G, D, A, E. Defined by instrument type configuration, not by a table.
- **Core:** gut, synthetic, steel.
- **Winding:** aluminum, silver, gold and others. The exact list will be settled while filling the catalog.
- **Tension:** light, medium, heavy.
- **End type:** ball, loop, removable ball. Used only where it applies (the E string on a violin).

Brand and line names are not translated. Enumeration labels are translated on the client.

### Other instruments

Viola, cello and double bass share the same structure and differ only in positions. The model supports them through the instrument type. The first version fills the catalog for violin only. Guitar is not planned.

## Rating model

One review per setup, written once. For mixed sets the differing string is described in the note. There is no per-string rating.

| Group | Parameter | Scale |
|---|---|---|
| Tonal character | warm ↔ brilliant | bipolar, −3 to +3 |
| Tonal character | focused ↔ broad | bipolar, −3 to +3 |
| Tonal character | projection | 1–5 |
| On the instrument | response | 1–5 |
| On the instrument | soft ↔ hard under the fingers | bipolar, −3 to +3 |
| On the instrument | tuning stability | 1–5 |
| Summary | overall impression | 1–5 |
| Summary | note | text |

The scale ranges are an initial proposal. Parameters are defined as configuration, so adding one does not require rewriting the form or the charts.

### Visualizations

- **Tone map:** a cross of warm/brilliant against focused/broad. Each setup is a bubble. Its size shows projection and its color shows the overall impression. The map can be filtered by instrument.
- **Cross input:** the same plane used as a form control. The point can be dragged with a mouse or a finger, operated from the keyboard, and it exposes correct ARIA attributes.
- **Radar:** the profile of one setup.
- **Comparison:** two or three setups side by side.

## Scope

### First version

- registration, sign-in, GitHub OAuth and a one-click demo account,
- a shared catalog with 20–30 violin lines, plus private lines,
- instrument management,
- setups (pick a whole set in one step, then adjust individual strings),
- reviews, including the cross input,
- tone map, radar and comparison,
- a string badge generated from silk colors, and an optional user photo of the packaging,
- Czech and English.

### Second version

- reviews over time and string lifetime, with a reminder to change strings,
- cost overview,
- a public shareable profile,
- password reset (requires sending email),
- PWA.

### Ideas for later

- the position of a line according to its manufacturer, compared with the user's own impression,
- recognizing the packaging from a photo and prefilling the form,
- recommending strings based on past reviews,
- community averages,
- other bowed instruments.

## Screens in the first version

1. Public landing page with a demo button
2. Registration and sign-in
3. Overview: what is on each instrument, latest reviews
4. Catalog of lines and line detail with the user's own reviews
5. Instrument management
6. New setup
7. Review form
8. Tone map
9. Setup comparison

## Accounts and security

- email with password, and GitHub OAuth,
- session in an encrypted httpOnly cookie,
- authorization on the server: every query is scoped to the signed-in user,
- rate limiting on sign-in and security headers,
- a demo account whose data is reset regularly.

## Images

There is no public API for a string catalog, and manufacturer photos are protected by copyright, so they are not stored in this repository.

- The default image is an SVG badge generated from the silk colors, which are part of the catalog.
- A user can optionally upload their own photo of the packaging.

## Delivery plan

1. **Skeleton:** repository, CI, lint, type checking, agent instructions, database with migrations, Docker
2. **Component foundation:** design tokens, a base component set on Reka UI, Storybook
3. **Accounts:** registration, sign-in, OAuth, demo
4. **Catalog** and its initial data
5. **Instruments and setups**
6. **Reviews**, including the cross input
7. **Tone map and comparison**
8. **Finishing:** translations, accessibility, tests, README with screenshots

## Open questions

- **Hosting:** a serverless platform or a container host. To be decided at deployment time.
- **Packaging photo:** whether it belongs to a line (per user) or to a specific setup.
- **Exact material enumerations** and scale ranges.
- **The list of lines** for the initial catalog.
