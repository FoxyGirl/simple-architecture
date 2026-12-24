# App Structure

The app-level structure of the frontend: the composition root and its
headless Listener singleton, the grouping levels (domain modules,
multi-screen flows), the cross-cutting features and the shared libs. The
per-component rules — the VIPER parts and the contracts between them — live
in [Architecture](architecture.md).

## The App shell (`App/`)

The App shell is the composition root of the frontend; it owns no route
table and no presenter logic itself:

- `App` composes the shared libs once at boot — their `configure*` calls
  and the first boot analytics event — and renders the provider stack
  (state, router) around `Layout`, `Routes` and the app-wide singletons.
  The entry file only mounts `<App />` inside `StrictMode`.
- `Layout/` is the static chrome around every route — an app bar and the
  `<main>` slot — receiving the routed content as `children`; it knows
  nothing about the route table.
- `Routes/` owns the route table and its guards and is the only consumer of
  module screens. Its presenter restores the session once at boot through a
  boot Task and exposes the prepared flags the guards branch on
  (`isSessionReady`, `isAuthenticated`, role checks) plus the redirect
  states with a return path; page-view tracking and the boot tasks live in
  its `logic/`. A guarded route resolves through a role matrix: the
  authorized role renders the page, an authenticated user without the role
  goes to the default route, a guest to sign-in with the return path. A
  flag-gated route redirects home while its flag is off.
- App-wide singletons — the toast outlet (owned by the cross-cutting
  `notification` feature) and the server-message Listener (see below) — stay
  direct children of `App`, outside the `Layout`: they belong to the app,
  not to a route's chrome.

### Listener — headless app-wide singleton

A Listener is a component that bridges an external event stream into the
application: it renders `null` and its Presenter subscribes to the api lib's
server message stream. A subscription is not data fetching — the component
requests nothing; the stream delivers normalized `{ type, data }` messages.

- MUST render `null` and MUST NOT own a CSS Module.
- MUST subscribe in its Presenter through `subscribeToServerMessages` and
  return the unsubscribe from its effect, so the shared connection is
  ref-counted and closes with the last listener.
- MUST route every message to the domain Task that owns its type; unknown
  message types are ignored.
- MUST mount once at the level that owns the subscription: the app-level
  `ServerMessageListener` lives in `App` and feeds the live stores (for
  example a feature-flag store) through message-routing Tasks.

## Domain modules (`src/modules/`) — optional grouping level

> This layer is OPTIONAL. A small app may keep its screens directly in
> `src/routes/`; introduce `modules/` when the flat grouping level
> outgrows readability. It is the grouping of choice for large monolith
> frontends: it groups the app's screens by domain without changing any
> View/Presenter/Task rule.

A module is a grouping level that collects the screens of one domain (for
example `catalog`, `auth`, `admin`) and the code they share behind one import
boundary. Like every grouping level, it is not a component: the module folder
itself has no View, no Presenter, no `logic/` and no `index.ts` — it contains
only kind-named folders and component directories.

- A module publishes itself through kind-named folders:
  `modules/<module>/routes/` (its screens), `modules/<module>/components/`
  (components reused by several screens of the module),
  `modules/<module>/hooks/` (Presenter-level hooks reused inside the
  module), `modules/<module>/tasks/` (Tasks reused inside the module),
  `modules/<module>/features/` (self-contained cross-cutting functionalities
  consumed by several screens of the module — see Cross-cutting features
  below).
- The nearest-common-ancestor rules apply with the module as the ancestor:
  code and shared constants used by two screens of one module live in the
  module's kind-named folders, never at the app root.
- A module MUST be self-contained in the import graph: module code MAY
  import the app-level shared layer (`ui-kit/`, `store/`, `utils/`,
  `types/`, `libs/`, `features/`, and app-root `tasks/` when a Task is
  shared by several modules) and its own files, but MUST NOT import another
  module. Code needed by two modules is promoted to the app-level shared
  layer — a lateral module-to-module import is forbidden; conversely,
  app-root code used by a single module moves into it.
- `App/Routes/` is the routing layer — the route table and its guards — and
  the only consumer of module screens: it imports the screen Views as
  `~/modules/<module>/routes/<Page>` and mounts them under their URLs. A
  module MUST NOT own the route table, and the routing layer MUST NOT
  render screen markup itself.
- A screen follows the component rules like any other component: its View is
  published through the directory's `index.ts`, its Presenter lives in
  `logic/`, and its exclusive Tasks and helpers stay inside it (see
  [Component Organization](component-organization.md)).
- A module MAY group a multi-screen scenario under
  `modules/<module>/flows/<flowName>/`; the flow is a grouping level of its
  own (see Multi-screen flows below).

## Multi-screen flows (`src/modules/<module>/flows/`)

A flow is a multi-screen scenario inside a module — a stepped purchase,
booking or onboarding sequence (selection -> details -> review ->
confirmation) — grouped as a grouping level: no View, no Presenter, no
`logic/`, no route table; folder rules live in
[Component Organization](component-organization.md).

- Screens live in `routes/` (a shell page plus one screen per step); code
  shared by several screens lives in the flow's kind-named folders (`hooks/`,
  `tasks/`, `utils/`, `constants.ts`).
- The route table mounts the shell as the parent route with the steps nested
  under it; the shell renders the cross-step chrome around `<Outlet />`,
  resolves the mounted step from the pathname and owns the Presenter-driven
  step navigation — Next and step-rail jumps are gated by the selections made
  so far.
- The flow's draft state — the selections made so far — and any cached
  catalog data live in the Entity, in a dedicated slice, never in the flow
  folder or the URL: the draft survives step navigation and later selections
  clear downstream steps. The flow starts only through a store-writing Task
  owned by the module that launches it; the shell guard redirects home
  (`replace`) when the flow's feature flag is off or the draft is missing —
  a reload or a direct step link has no draft.
- The last step confirms through a Task: success navigates to the outcome
  screen and resets the draft on unmount; failure keeps the draft for a
  retry. A flow MUST NOT import another flow, and module screens MUST NOT
  import flow production code.

## Cross-cutting features (`src/features/`, `src/modules/<module>/features/`)

A feature is an application-specific cross-cutting concern owned by no
single screen. It is a complete, self-contained piece of functionality: the
API that triggers it, the behavior behind it and the UI outlet that renders
it if it's needed. It is not a simple reusable component.

A feature has a scope: an app-wide feature, consumed by several unrelated
modules or the App shell, lives in `src/features/` (`notification`: the
`notify` API + the `Toaster` outlet mounted once in `App`); a feature
consumed only inside one module lives in `src/modules/<module>/features/`.
It is neither a grouping level of screens (`modules/`) nor an infrastructure
capability (`libs/`).

- An app-wide feature MUST be consumed by several modules or the App shell;
  a module feature MUST be consumed by several screens/components of its
  module. A concern with a single owner stays in that owner's `logic/`. A
  module feature that gains a consumer in another module is promoted to
  `src/features/`; conversely, an app-wide feature whose consumers shrink to
  one module moves into it.
- A feature MUST package a finished functionality of its own — trigger API,
  behavior and an optional UI outlet. A reusable component with no such
  behavior is not a feature: it belongs in `components/` (of its module or
  owner) or `ui-kit/`, never in `features/`.
- Infrastructure stays in `libs/`: a feature MAY consume a lib or wrap a
  third-party UI library behind an app-specific API (`notify` over a toast
  library), never the reverse.
- MUST NOT own application data or domain rules — those stay in the store,
  Tasks and Presenters of the owning module.
- MUST publish only through its `index.ts` and MUST NOT import `App/` or
  route screens; an app-wide feature MUST NOT import `modules/`, while a
  module feature follows its module's import boundary — it MAY use the
  module's and the app-level shared code but MUST NOT touch another module.
- Owned components of an app-wide feature are mounted once in `App`, outside
  the `Layout`; a module feature's components are mounted by the screens of
  its module.
- Layout: API modules (`notify.ts`) and `types.ts` at the root, `components/`
  (each component follows the component rules), a colocated `tests/` suite;
  camelCase folder name, matching the lib naming.

## Shared libs (`src/libs/`)

A shared lib is a reusable infrastructure capability composed once at boot
in the App shell (its `configure*` call in `App.tsx`). The rules for
creating and organizing libs — what belongs in a lib, the core/adapters
split, the public barrel, the configuration seam, the dependency direction
and testing — live in [Shared Libraries](libs.md).

The analytics lib (`src/libs/analytics/`) is an example: a write-only
event-tracking capability whose core owns the queue and batching, while its
adapters hold the project-facing side — the event catalog, the visitor id,
the attribution rules and the typed `track*` helpers — composed at boot
through `configureAnalytics` next to `configureApi`.
