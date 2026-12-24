# Component Organization and Ownership

Readability, maintainability, and clear component ownership MUST take priority over minimizing the number of files.

The directory structure MUST reflect the UI component hierarchy and component ownership.

## Directory Structure

- Every application component MUST have its own directory.
- Component directories MUST follow the UI hierarchy and reflect component ownership.
- Component-specific hooks, utilities, styles, and assets SHOULD be colocated with their owning component.
- MUST NOT introduce unnecessary directory nesting that does not reflect component ownership or logical organization.

## Component Reuse and Placement

The `components/` directory at each level is reserved for reusable application components on the current level. Component placement MUST reflect its actual reuse scope.

- Components used exclusively by a single parent MUST reside directly in that parent's directory.
- Components shared within a UI subtree SHOULD reside in the `components/` directory of their nearest common ancestor.
- Components shared across unrelated UI subtrees MAY reside in the global `src/ui-kit/` directory.
- Components MUST be placed at the lowest level of the directory hierarchy that satisfies their reuse requirements.
- MUST NOT introduce shared abstractions or broaden component scope without a concrete reuse requirement.
- Reusable application components MUST follow the same View/Presenter principles as other components.

## Component File Structure

Every component outside `src/ui-kit/` — a page, a feature component or a subcomponent — MUST follow the same predictable file layout, mirroring the layout documented for `src/ui-kit/`.

- MUST reside in its own directory, named after the component.
- MUST expose the component through `index.ts`.
- MUST keep its styles in `<Component>.module.css` next to the component (CSS Module).
- MUST include usePresenter (`use<Component>.ts`) only when the component needs behavior or data preparation; a purely presentational component MUST NOT have one.
- MAY colocate additional component-specific files (`constants.ts`, `types.ts`, assets) in the same directory.

### `src/ui-kit/` — shared UI components

The global `src/ui-kit/` directory is reserved for common UI components that are reused across the whole project — `Button`, `Tooltip`, `IconButton`, form controls and similar primitives.

- MUST contain only such project-wide reusable UI components.
- MUST NOT contain application-specific components — those stay with the page or feature that owns them.
- MUST NOT be used as a place to park code without an owner; a component moves to `src/ui-kit/` only when it has a concrete cross-project reuse requirement.
- MUST follow the same View/Presenter principles as any other component: its own directory with `<Component>.tsx` + `<Component>.module.css`, and a `use<Component>.ts` only when it needs behavior or data preparation.
- MUST stay presentational: no business rules and no knowledge of a specific page or feature — content, state and handlers come in through props.

### Nested components

Every additional component needed by a component MUST live inside that component's own directory, each one in its own directory named after it.

- MUST NOT group component-owned children into a `components/` folder.
- MUST NOT place a single-owner child in a `components/` folder — it belongs directly in its owner's directory.
- The `components/` folder is reserved for components reused by multiple descendants of the current folder.

## Component Exports — `index.ts`

Every component directory MUST publish its component through an `index.ts`
barrel file. The barrel is the public surface of the directory.

- Every component directory MUST contain an `index.ts` that re-exports the
  component: `export { ItemCard } from './ItemCard.tsx';`.
- The barrel file MUST be named `index.ts` — not `index.tsx`.
- Consumers MUST import a component from its directory
  (`import { ItemCard } from './ItemCard';`) and MUST NOT reach into the files
  inside it (`./ItemCard/ItemCard`).
- Utility folders (`utils/`, `logic/utils/`) and task folders (`logic/tasks/`
  or a shared `tasks/`) are the exception to the directory-import rule: they
  MUST NOT contain an `index.ts`, and consumers import their files directly:
  `import { resolveSelection } from '../utils/selection';`,
  `import { fetchItemsPage } from './tasks/fetchItemsPage';`.
- The barrel of a component directory MUST export the component only.
  Presenters (`use<Component>.ts`), styles, constants and helper modules stay
  private to their directory.
- A barrel MUST contain re-exports only — it MUST NOT hold logic.
- A parent barrel MUST export the parent's component only. Siblings are still
  imported through their own barrels, never through the parent's.

### File Structure Example

```
<Page>/
├── <Page>.tsx                   # Page View
├── <Page>.module.css            # Page styles
├── constants.ts                 # Page-specific constants
├── types.ts                     # Page-specific types
├── index.ts                     # Public entry point; exports the Page View only
│
├── logic/
│   ├── use<Page>.ts             # Page Presenter; prepares data and handlers for the Page View
│   │
│   ├── tasks/                   # Tasks used by the Page and its components
│   │   ├── taskA.ts
│   │   └── taskB.ts
│   │
│   └── utils/                   # Pure helpers used exclusively by the Page
│       └── helperC.ts
│
├── utils/                       # Pure helpers shared by multiple components within the Page
│   ├── helperA.ts
│   └── helperB.ts
│
├── components/                  # Components shared by multiple components within the Page
│   │
│   └── <SharedComponent>/       # Shared by multiple descendants (<Component1> and <Component2>)
│       ├── <SharedComponent>.tsx
│       ├── <SharedComponent>.module.css
│       └── index.ts             # Exports the component View only
│
├── <Component1>/
│   ├── <Component1>.tsx         # Component1 View
│   ├── <Component1>.module.css  # Component1 styles
│   ├── constants.ts             # Component1-specific constants
│   ├── types.ts                 # Component1-specific types
│   ├── index.ts                 # Public entry point; exports the Component1 View only
│   │
│   ├── logic/
│   │   ├── use<Component1>.ts   # Component1 Presenter
│   │   │
│   │   ├── tasks/               # Tasks used exclusively by Component1
│   │   │   ├── taskA.ts
│   │   │   └── taskB.ts
│   │   │
│   │   └── utils/               # Pure helpers used exclusively by Component1
│   │       └── helperA.ts
│   │
│   └── components/              # Components used exclusively by Component1
│       │
│       ├── <SharedComponent>/
│       │   ├── <SharedComponent>.tsx
│       │   ├── <SharedComponent>.module.css
│       │   └── index.ts         # Presentational component; no Presenter required
│       │
│       ├── <SubComponent1>/
│       │   ├── <SubComponent1>.tsx
│       │   ├── <SubComponent1>.module.css
│       │   └── index.ts         # Presentational component; receives data and handlers through props
│       │
│       └── <SubComponent2>/
│           ├── <SubComponent2>.tsx
│           ├── <SubComponent2>.module.css
│           ├── index.ts
│           │
│           └── logic/
│               └── use<SubComponent2>.ts
│                                # SubComponent2 Presenter; added because this component has its own presentation logic
│
└── <Component2>/
    ├── <Component2>.tsx         # Component2 View
    ├── <Component2>.module.css  # Component2 styles
    ├── constants.ts
    ├── types.ts
    ├── index.ts                 # Public entry point; exports the Component2 View only
    │
    ├── logic/
    │   ├── use<Component2>.ts   # Component2 Presenter
    │   │
    │   └── tasks/               # Tasks used exclusively by Component2
    │       └── taskA.ts
    │
    └── components/              # Components used exclusively by Component2
        │
        └── <SubComponent>/
            ├── <SubComponent>.tsx
            ├── <SubComponent>.module.css
            └── index.ts         # Presentational component; no Presenter required
```

### Structure rules

- A component MUST have a `logic/` folder only if it requires its own Presenter, component-specific Tasks or exclusive helpers.
- A Presenter MUST be located in the `logic/` folder of its associated component.
- Tasks used exclusively by a component MUST be placed in its `logic/tasks/` folder.
- Tasks shared by multiple components MUST be placed in the `tasks/` folder at their nearest common ancestor level.
- Pure utility functions used exclusively by a component MUST be placed in its `logic/utils/` folder.
- Pure utility functions shared by multiple components MUST be placed in the nearest appropriate `utils/` folder.
- Logic that qualifies as a pure utility MUST NOT remain inline in a component, Presenter or Task — it MUST be extracted to a `utils/` folder per the placement rules above (criteria: [Coding Conventions](coding-conventions.md#file-size-and-modularity)).
- Purely presentational components MUST NOT have an unnecessary `logic/` folder.
- Components without a Presenter MUST receive all required data, values, and handlers through props.
- A component's `index.ts` MUST export its View only. Internal implementation details MUST remain private.
- Utility functions MUST be imported directly from their files — a `utils/` folder MUST NOT contain an `index.ts`.

### Grouping levels (non-component directories)

A directory that only groups components — for example
`src/modules/<module>/` or its `routes/` level — is not a component itself:
it has no View, no Presenter and no barrel, so it MUST NOT contain a
`logic/` folder. The code shared below such a level is published through
flat, kind-named folders directly in that directory:

- `components/` — application components reused by several descendants;
- `hooks/` — Presenter-level hooks reused by several descendants;
- `tasks/` — Tasks reused by several descendants;
- `utils/` — pure helpers shared by several descendants, imported directly from their files.

`logic/` exists only inside a component directory, where it holds that
component's Presenter, Tasks and exclusive helpers. Exclusive code stays with
its owner (in the owner's `logic/`), shared code moves to the kind-named folder
of the nearest common ancestor level: a component ancestor keeps Tasks in
`<Component>/logic/tasks/`, a grouping ancestor in `<Group>/tasks/`, and
shared helpers in the nearest `utils/` folder. A Task MUST exist in exactly one
place — a copy left behind in an owning component is a duplicate and MUST be
removed.

### Module grouping (optional, for large monoliths)

When the app outgrows a single flat `routes/` + `components/` root, screens
and their reusable code MAY be grouped into domain modules under
`src/modules/<module>/` (e.g. `catalog`, `auth`, `admin`). A module is a
grouping level, not a component: the module folder itself has no View, no
Presenter, no `logic/` and no `index.ts`, and it is built from the same
kind-named folders:

- `routes/` — the module's screens, each one a component directory named
  after the route it serves;
- `components/` — components reused by several screens of the module;
- `hooks/` — Presenter-level hooks reused by several descendants;
- `tasks/` — Tasks reused by several descendants of the module;
- `features/` — self-contained cross-cutting functionalities (trigger API +
  behavior + optional UI outlet) consumed by several screens of the module,
  each published through its own `index.ts`; a mere reusable component
  belongs in `components/` instead;
- `utils/`, `constants.ts` — helpers and constants shared inside the module,
  imported directly from their files.

Ownership rules:

- The nearest-common-ancestor rule is evaluated inside the module first:
  code shared by two screens of one module belongs to the module's kind-named
  folder, not to the app root.
- A module MUST NOT import another module. Code needed by two modules is
  promoted to the app-level shared layer (`src/ui-kit/`, `src/tasks/`,
  `src/utils/`, …); conversely, app-root code used by a single module SHOULD
  move into it.
- Components reused across modules follow the existing scope rule: they move
  to `src/ui-kit/` only when they are presentational and project-wide.
- The route table (`App/Routes/`) is the only place outside a module that
  imports the barrels (`index.ts`) of the module's screens.

### Flows (multi-screen scenarios)

A module MAY group a multi-screen scenario — a purchase flow, an onboarding
sequence — under `src/modules/<module>/flows/<flowName>/`. A flow is a
grouping level like a module: it has no View, no Presenter, no barrel and no
`logic/` folder, and it is built from the same kind-named folders:

- `routes/` — the flow's screens, each one a component directory named after
  the route it serves;
- `components/` — components reused by several flow screens;
- `hooks/` — Presenter-level hooks reused by several flow screens;
- `tasks/` — Tasks reused by several flow screens;
- `utils/`, `constants.ts` — helpers and constants shared inside the flow,
  imported directly from their files.

Ownership rules:

- Screens that exist only inside a multi-screen scenario live in
  `flows/<flowName>/routes/`; standalone screens stay in the module's
  `routes/`.
- The nearest-common-ancestor rule is evaluated inside the flow first: code
  used by two flow screens belongs to the flow's kind-named folder, not to
  the module. Code shared between the flow and module-level screens stays at
  the module level.
- A flow follows the module boundary rule: it MUST NOT import another flow,
  and the module's screens MUST NOT import the flow's production code.
- The route table (`App/Routes/`) imports the flow screen barrels directly,
  next to the module's own screen barrels.

## Backend (`server/`) organization

The Express workspace mirrors the same ownership rules: every folder publishes
itself through an `index.ts` barrel, and consumers import from the directory,
never from a file inside it.

- Every HTTP route MUST live in its own folder under `routes/`, named after the
  route (e.g. `routes/search/`).
- A route folder MUST expose its Express router through `index.ts`; the router
  module (`<route>.ts`) and the route's private helpers stay inside the folder
  and MUST NOT be imported from outside it.
- Helpers used exclusively by one route MUST reside in that route's folder;
  helpers reused by several routes MUST move to the nearest common ancestor's
  folder.
- `routes/index.ts` MUST be a pure barrel re-exporting every route's router.
- `app.ts` is the single composition point: it creates the Express app and
  mounts the routers from `routes/` under `/api`. Route handlers MUST NOT be
  defined in `app.ts`.
- Backend modules shared by several routes (e.g. `cache/`, an upstream-API
  client) MUST have their own folder with an `index.ts` barrel exposing their
  public API.
- Shared upstream-API and response shapes stay in `server/types.ts`; types
  owned by a single route live in that route's folder.
- An import that leaves the importing file's own folder MUST use the
  `@server` alias for the `server/` root (`'@server/cache'`,
  `'@server/types'`), never a deep relative climb (`'../../cache'`). Imports
  inside the same folder stay `./<file>`, and the root composition files
  (`app.ts`, `index.ts`) reference their own children relatively
  (`'./routes'`, `'./app'`).
- Tests follow the frontend rule: each folder keeps the suite for its own code
  in a `tests/` subfolder (e.g. `server/routes/search/tests/`), and suites that
  drive the whole exported app live in `server/tests/`. A colocated suite MAY
  import the private files of the folder it covers (`'../helpers'`).
