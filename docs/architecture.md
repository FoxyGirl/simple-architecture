# Architecture

The current project follows a **Simple Architecture** pattern.
Architecture documentation MUST define the rules and principles governing code organization, implementation, and placement.
All code MUST comply with the documented architecture.

## VIPER pattern (View/Interactor/Presenter/Entity/Router)

Components follow the View/Presenter pattern when presentation logic is encapsulated in the custom hook usePresenter (`use<Component>.ts`).

### View

The View rules are written in React terms (component, JSX). In another project following Simple Architecture, the View MAY be a component of an equivalent UI framework (Vue SFC, Svelte component, Angular component): the JSX-specific wording maps onto that framework's template syntax, while the responsibilities and every MUST/MUST NOT rule stay identical. In this repository, React is mandatory.

- MUST be responsible for rendering JSX.
- MUST NOT contain business logic, manage application state, perform side effects, fetch data, validate input, transform data, etc.
- MUST receive prepared data, derived values, handlers and actions from the corresponding hook usePresenter (`use<Component>.ts`) when it's needed.
- MUST NOT perform business-level data processing, including filtering, sorting, aggregating, mapping API responses.
- MUST NOT access Redux Store directly or use application-level hooks for data fetching, state management, or side effects. It MUST delegate these responsibilities to its Presenter.
- MAY import child components, UI primitives from ui-kit, shared constants (route paths and display constants), formatting-only utils, its own Presenter hook and other presentational hooks.
- MAY use .map() to render prepared data, as well as conditional rendering and early returns to control the UI.
- MAY be purely presentational and does not require a usePresenter(`use<Component>.ts`) hook when no behavior or data preparation is needed.

### Presenter

Presenter is responsible for presentation logic, application state coordination, and orchestrating interactions between the View and Tasks.

The Presenter rules are written in React terms (custom hook, effects, component lifecycle). In another project, the Presenter MAY use that framework's equivalent composition mechanism — a Vue composable, Svelte reactive state, an Angular service bound to the component — and references to Redux selectors map onto the chosen store's read API. The Presenter's responsibilities and its boundary with the View do not change with the framework. In this repository, a React custom hook (`use<Component>.ts`) is mandatory.

- MUST be implemented as a custom React hook.
- MUST have a descriptive name reflecting the component it serves: `use<Component>.ts`.
- MUST be placed inside the component's `logic` folder.
- MUST be imported only by its associated View. A Presenter MUST NOT import another component's Presenter.
- MUST encapsulate all presentation logic required by its associated View.
- MUST prepare and expose all data, derived values, event handlers, and actions needed by the View.
- MUST manage component-level state required for presentation purposes, such as loading, submitting, and UI interaction states.
- MUST coordinate application state by consuming data from the Redux Store through selectors.
- MUST orchestrate business operations and data fetching by invoking Tasks.
- MUST determine when and under which conditions Tasks should be executed, based on component lifecycle and user interactions.
- MUST handle the presentation-related consequences of Task execution, including loading states, error states, and updating the View. A request error the Entity stores MAY be read through a selector; the decision whether it becomes a panel, a toast or nothing stays with the Presenter.
- MUST NOT implement business logic or duplicate business rules encapsulated in Tasks.
- MUST NOT perform data fetching directly or make HTTP requests. All data fetching MUST be initiated through Tasks.
- MUST NOT dispatch Redux actions directly. Redux state mutations MUST be performed by Tasks using `store.dispatch`.
- MAY delegate specific responsibilities to smaller, specialized hooks and pure utility functions.
- MUST expose a minimal, explicit interface containing only what the View needs to render and handle user interactions.
- MUST use the Router for navigation. Navigation decisions and programmatic actions MUST be handled at the Presenter level; a View may render a declarative `Link` only for a fixed in-app destination (see Router).
- MUST NOT read URL query parameters to carry selection state — the Redux
  store is the single source of truth, and requests start only from explicit
  Task calls. The URL is a write-only mirror of the applied selection: a
  page Presenter mirrors its route's applied selection into the query string
  with an effect (`history.replaceState` — no history entry, no navigation)
  after every selection change, and the store hydrates itself from the
  mirror once at boot, before the first render.
- MUST pass the data the interaction provides to Tasks explicitly through
  function arguments.
- MAY invoke Tasks that derive the next applied state from the store's current
  state, passing only the value the interaction changed; MUST NOT delegate
  reading state the View renders to a Task — that data arrives through
  selectors.

### Interactor / Task

Task is an implementation of a business operation or user-system interaction scenario. It encapsulates business logic and executes operations independently of React and the View layer. A Task is the only place where a business operation meets the shared request layer and the Entity: the Presenter decides when an operation runs, the Task decides how it completes.

The Task layer is framework-neutral by design: an ordinary TypeScript function is a Task in any stack. Where its rules name React or Redux (`store.dispatch`, `store.getState()`, "no React Hooks"), in another project they map onto the chosen store's write/read mechanisms and mean "no framework reactivity primitives inside a Task" — a Task stays plain, non-reactive code that any UI framework can call. In this repository, Tasks write to the Redux store directly, as documented.

- We use the term `Task` to refer to an Interactor in the current architecture.
- MUST be implemented as an ordinary JavaScript/TypeScript function, not a React component or hook.
- MUST have a descriptive name reflecting the business operation or interaction scenario it implements.
- MUST start with a verb that names the operation (E.g. `fetchItemsPage`, `syncSummary`, `toggleItemFavorite`). Noun and gerund phrases name Entities or Presenters, never Tasks.
- MUST live in a file with the same name as the Task (`fetchItemsPage` →
  `fetchItemsPage.ts`). The Task file MAY also export a tightly coupled control
  for the same operation (for example `abortItemsFetch`), but MUST NOT
  collect unrelated operations.
- MUST be placed inside a `tasks` folder within the `logic` folder. E.g. `/<Component>/logic/tasks`.
- Reusable Tasks shared across multiple components MUST be placed in a `tasks` directory at the nearest common ancestor level of those components.
- MUST encapsulate a single high-level business operation or user-system interaction scenario.
- MUST represent an operation at a high level of abstraction, hiding low-level implementation details from the Presenter.
- MUST contain all business logic required to execute its operation.
- MUST handle data fetching when it is part of the operation.
- MUST delegate HTTP requests and low-level network communication to the
  shared API library (`libs/api`) — never call `fetch` directly.
- MUST compose the endpoint-specific request — path, query parameters, method
  and JSON body — inside the Task, never in a per-endpoint API module:
  `libs/api/` contains only the common request plumbing plus the
  push-message stream (see [Shared Libraries](libs.md)).
- MUST use `store.dispatch` directly when application state needs to be updated.
- MUST store the payload the backend returned when the backend owns the data, instead of merging or recomputing it from client-side state.
- MUST NOT use React Hooks (including the Redux hooks) or depend on React
  components, component lifecycle, or React Context.
- MUST receive the operation's input — the data the interaction provides —
  through explicit function arguments, and only the data required to execute
  the operation.
- MAY read the current applied application state from the Redux Store
  (`store.getState()`) when the operation derives its next
  state from it — the initial-restore Tasks, the selection Tasks that
  transition the applied selection, the optimistic toggle that mirrors the
  current ids. The store stays the single source of truth: a Task MUST NOT
  keep its own copy of Entity data outside the store.
- MUST NOT write the URL: mirroring the applied selection into the query
  string is owned by the page Presenters' mirror effects, which rewrite it
  after every selection change (see Presenter). Tasks MUST NOT read the URL
  either: the boot hydration of the store is the only place the URL is
  read, so the store stays the single source of truth for the lifetime of
  the app and the mirror never feeds a Task.
- MUST NOT depend on Views or Presenters, and MUST NOT contain presentation
  logic, UI state, navigation or UI-related side effects.
- MAY contain private helper functions (subtasks) to decompose its implementation; endpoint helpers MUST stay private to the Task file.
- MAY own non-application coordination state in module scope — for example the `AbortController` of the newest in-flight request. Such coordination state MUST NOT be stored in Redux.
- MUST treat a superseded or cancelled run as a distinct outcome (`status: 'aborted'`) and MUST NOT dispatch a stale response into the Entity.
- MUST return the operation's result only when the Presenter consumes it —
  and then as a discriminated outcome
  (`{ status: 'success', ... } | { status: 'error', message }`, plus
  `'aborted'` for a superseded run): expected failures are caught and
  normalized into `message` (`toErrorMessage`), never thrown across the Task
  boundary.
- MUST NOT translate an outcome into user feedback: the Task reports the message, the Presenter decides whether it becomes a toast, an error panel or a log.
- MUST declare the outcome type in the `types.ts` of the folder that owns the Task and reuse a shared type instead of redeclaring an identical shape.
- SHOULD be covered by a colocated suite that stubs the Task's external
  boundaries (the shared request layer — `requestJson` — for a network
  Task), proving the Task runs without React and without a live server.

### Entity

Entity represents the application data layer and is implemented using Redux Toolkit in the current project.

The rules below are written in Redux terms (store, slice, selector,
`store.dispatch`). In another project following Simple Architecture, the
Entity MAY be implemented with an alternative store (for example Zustand,
Jotai, MobX, Valtio) as long as it keeps the same responsibilities and the
same cross-layer contract: the store stays the single source of truth, Tasks
remain its only writers, Presenters read through the store's read API
(selectors or their equivalent), and the Entity stays independent of React.
In this repository, Redux Toolkit is mandatory.

It is responsible for storing, managing, and providing access to application data
through the Redux Store.

- MUST own the application data, including the applied selection state of
  each data-driven page (for example its query, filters and page). A fresh
  app starts from the documented default selection.
- MUST store backend-owned payloads verbatim, replacing the written region
  wholesale — never merged or recomputed from client-side state. When the
  backend serves a corrected value, the stored payload is the truth the
  selection follows. The store stays the only copy:
  Presenters read server-owned values through selectors or derive display
  values from the stored payload, never snapshotting them into component
  state.
- MAY own optimistic-overlay regions separate from the verbatim ones,
  written and settled by the Task that owns the operation.
- MAY store the message of the last failed request, exposed through a
  selector; a success for a region clears its error, and independently
  settling regions keep independent error regions. Loading flags and how the
  message surfaces stay with the Presenter.
- MUST hydrate the applied selection from the URL mirror once, when the store
  is created — the app's only URL read, performed before the first render.
  Afterwards the mirror is write-only and owned by the page Presenter's
  effect; the boot hydration and the Tasks' `store.dispatch` are the only
  writers of the store.
- MUST NOT duplicate what a shared lib owns through its own subscription (a
  live server-pushed snapshot); the Entity keeps only the data the app reads
  and mutates through Tasks.
- MUST own its state types in the slice; backend model shapes stay in the
  app-wide types module.
- MUST be independent of React, Presenters, Views and Tasks — the documented
  exception is the boot hydration's URL read — and MUST NOT contain
  presentation logic or UI state.

### Router

Router is navigation.

The Router rules are written in React Router terms (`useNavigate`, `Navigate`, `Link`). In another project following Simple Architecture, the Router MAY be an equivalent routing solution (vue-router, TanStack Router, Angular Router, SvelteKit routing): the named APIs map onto that router's programmatic-navigation, redirect and link primitives, while the responsibility split stays identical — the Presenter owns navigation decisions, the View never computes destinations. In this repository, React Router is mandatory.

- Programmatic navigation and destination decisions MUST be initiated and
  coordinated at the Presenter level.
- Views MUST NOT call navigation APIs (`useNavigate`, `Navigate`) or compute
  destinations themselves.
- Views MAY render declarative router links (`Link`) when the destination is a
  fixed in-app route, such as the header brand pointing Home. The link itself
  carries no navigation logic.

## Contracts between the parts

The five parts above are roles; the sections below are the contracts that bind them — what crosses a component's boundary, which side owns which decision, and how narrow the interface between them must be.

### Public Contract

A View is published to its consumers through the `index.ts` barrel of its
component directory. Only the View crosses the directory boundary — its
presenter, styles and helper modules stay private, so the View/Presenter
separation stays visible in the import graph.

- The `index.ts` MUST re-export the View only.
- Consumers MUST import from the component directory (`./ItemCard`), never from
  the file inside it (`./ItemCard/ItemCard`).
- Shared pure helpers are the exception: a `utils/` directory (including
  `logic/utils/`) MUST NOT contain an `index.ts`; consumers import the helper
  file directly (`../utils/resolveSelection`).
- The barrel MUST contain re-exports only — it MUST NOT hold logic.
- See [Component Organization](component-organization.md) for the full barrel
  rules.

### Separation of Responsibilities

Presentation logic MUST be handled by the Presenter, while UI rendering decisions MUST remain in the View.

- The Presenter prepares data, computes derived values, and provides event handlers.
- The View determines how to render the prepared data, including conditional rendering, component composition, and UI states.

### Minimal Interface Contract

The rules below govern two contracts: the View ↔ its Presenter
(`use<Component>.ts`), and the Presenter ↔ the internal hooks it composes.

#### View ↔ Presenter

1. The Presenter exposes ONE explicit object; the View destructures from it
   only the fields it renders or wires to the DOM. A field no consumer reads
   MUST NOT be part of the interface.
2. The Presenter accepts the values it needs from the View's props as ONE
   typed parameter object; the View forwards its props verbatim and never
   pre-processes them for the Presenter.
3. Every value the View branches on MUST arrive prepared:
   - a named flag per UI state (`isIdle`, `isLoading`, `isError`,
     `isEmptyRows`, …) — emptiness arrives as a flag, never as a `.length`
     test;
   - payloads narrowed to what actually renders (`rows: Row[]`); a genuinely
     optional payload MAY stay nullable and be guarded by an early return.
     Rendering a prepared list's size as text is display, not branching.
4. The View MUST NOT derive presentation values: no comparisons against
   domain constants (`STATUS`), no membership or arithmetic checks on
   Presenter data, no re-combining of raw inputs. Derivation lives in the
   Presenter; the View only composes prepared flags for a branch
   (`isLoading && !isSelectionLoad`) and MAY format prepared values for
   display (`formatYear`) — formatting never changes which branch renders.
5. The View MUST NOT import domain constants or Redux selectors to interpret
   its inputs. Raw inputs such as `status` cross the View boundary only to
   be handed to its own Presenter untouched. Exception: a presentational
   leaf MAY map a domain value to display tokens through its own display
   constants, with no Presenter.
6. Handlers arrive named and ready (`onRetry`, `clearQuery`); the View wires
   them to DOM events and MUST NOT add behavior — no debouncing, aborting,
   imperative navigation or state writes. A declarative `Link` stays allowed
   (see Router).
7. Rendering decisions stay in the View: conditional rendering, early
   returns, component composition and a11y attributes — built from the
   prepared interface and nothing else.

#### Presenter ↔ internal hooks

The rules below govern the project's internal hooks;
lib adapter hooks follow their contract in [Shared Libraries](libs.md).

1. An internal (specialized) hook exposes ONLY the values and handlers its
   consuming Presenter needs. Coordination internals — mutable refs, timers,
   raw state setters, request bookkeeping — stay private to the hook.
2. A hook receives its inputs as ONE explicit typed parameter object and
   MUST NOT reach into any other state of the consuming Presenter.
3. Behavior owned by a hook is triggered through the hook's own API, never by
   the Presenter inspecting hook internals: rules fire via callbacks
   (`onToggleFailed`), outcomes report through a documented result (a failed
   toggle resolves `null`), and focus-on-clear and abort handling stay
   inside the hook.
4. The Presenter destructures only the fields it consumes from each hook;
   forwarding a hook's whole return object is a leak of its internals.
5. Hooks expose named handlers (`onQueryChange`, `clearQuery`), never raw
   setters (`setDraft`). A DOM handle (`inputRef`) is exposed only when the
   hook owns a DOM-side effect (focus) but cannot attach the ref itself —
   the View does.
6. A Presenter-level hook MUST NOT import another component's Presenter.
   Behavior shared by several Presenters lives in a shared hook or Task at
   their nearest common ancestor.

#### Tests

A Presenter's unit suite asserts its public interface — the prepared flags
and narrowed payloads — not its internals: the interface IS the contract.
An internal hook is covered either directly (`renderHook`) or through its
consuming Presenter's suite.

## App-level structure

The structure beyond a single component — the App shell composition root
and its headless Listener singleton, the optional domain modules
(`src/modules/`), multi-screen flows, the cross-cutting features
(`src/features/` and module `features/`), and the shared libs (`src/libs/`)
— lives in [App Structure](app-structure.md).
