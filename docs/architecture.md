# Architecture

ScreenScout follows a **Simple Architecture** pattern.
Architecture documentation MUST define the rules and principles governing code organization, implementation, and placement.
All code MUST comply with the documented architecture.

## VIPER pattern (View/Interactor/Presenter/Entity/Router)

Components follow the View/Presenter pattern when presentation logic is encapsulated in the custom hook usePresenter (`use<Component>.ts`).

### View

- MUST be responsible for rendering JSX.
- MUST NOT contain business logic, manage application state, perform side effects, fetch data, validate input, transform data, etc.
- MUST receive prepared data, derived values, handlers and actions from the corresponding hook usePresenter (`use<Component>.ts`) when it's needed.
- MUST NOT perform business-level data processing, including filtering, sorting, aggregating, mapping API responses.
- MUST NOT access Redux Store directly or use application-level hooks for data fetching, state management, or side effects. It MUST delegate these responsibilities to its Presenter.
- MAY import child components, UI primitives from ui-kit, shared constants, utils, the API client library and hooks.
- MAY use .map() to render prepared data, as well as conditional rendering and early returns to control the UI.
- MAY be purely presentational and does not require a usePresenter(`use<Component>.ts`) hook when no behavior or data preparation is needed.

### Presenter

Presenter is responsible for presentation logic, application state coordination, and orchestrating interactions between the View and Tasks.

- MUST be implemented as a React custom hook.
- MUST have a descriptive name reflecting the component it serves: `use<Component>.ts`.
- MUST be placed inside the component's `logic` folder.
- MUST be imported only by its associated View. A Presenter MUST NOT import another component's Presenter.
- MUST encapsulate all presentation logic required by its associated View.
- MUST prepare and expose all data, derived values, event handlers, and actions needed by the View.
- MUST manage component-level state required for presentation purposes, such as loading, submitting, and UI interaction states.
- MUST hold the request-scoped metadata of a fetched page — for example its
  page and page count for pagination — as component-level state.
- MUST coordinate application state by consuming data from the Redux Store through selectors.
- MUST orchestrate business operations and data fetching by invoking Tasks.
- MUST determine when and under which conditions Tasks should be executed, based on component lifecycle and user interactions.
- MUST handle the presentation-related consequences of Task execution, including loading states, error states, and updating the View. A request error the Entity stores MAY be read through a selector; the decision whether it becomes a panel, a toast or nothing stays with the Presenter.
- MUST NOT implement business logic or duplicate business rules encapsulated in Tasks.
- MUST NOT perform data fetching directly or make HTTP requests. All data fetching MUST be initiated through Tasks.
- MUST NOT dispatch Redux actions directly. Redux state mutations MUST be performed by Tasks using `store.dispatch`.
- MUST NOT contain low-level implementation details of business operations.
- MAY delegate specific responsibilities to smaller, specialized hooks and pure utility functions.
- SHOULD expose a minimal, explicit interface containing only what the View needs to render and handle user interactions.
- MUST use the Router for navigation. Navigation decisions and programmatic actions MUST be handled at the Presenter level; a View may render a declarative `Link` only for a fixed in-app destination (see Router).
- MUST NOT read URL query parameters to carry selection state — the Redux
  store is the single source of truth, and requests start only from explicit
  Task calls. The URL is a write-only mirror of the applied selection: a
  page Presenter mirrors its route's applied selection into the query string
  with an effect (`history.replaceState` — no history entry, no navigation)
  after every selection change, and the store hydrates itself from the
  mirror once at boot, before the first render.
- MUST obtain application data from Entity through Redux selectors.
- MUST pass the data the interaction provides to Tasks explicitly through
  function arguments.
- MAY invoke Tasks that derive the next applied state from the store's
  current state; the Presenter then passes only the
  changed value. Reading state the View renders MUST NOT be delegated to a
  Task — that data arrives through selectors.

### Interactor / Task

Task is an implementation of a business operation or user-system interaction scenario. It encapsulates business logic and executes operations independently of React and the View layer. A Task is the only place where a business operation meets the shared request layer and the Entity: the Presenter decides when an operation runs, the Task decides how it completes.

- We use the term `Task` to refer to an Interactor in the current architecture.
- MUST be implemented as an ordinary JavaScript/TypeScript function, not a React component or hook.
- MUST have a descriptive name reflecting the business operation or interaction scenario it implements.
- MUST start with a verb that names the operation — `fetchShowsPage`, `syncFavoritesSummary`, `toggleShowFavorite`. Noun and gerund phrases name Entities or Presenters, never Tasks.
- MUST live in a file named after the exported Task (`fetchShowsPage.ts`). A Task file MAY also export a tightly coupled control for the same operation (for example `abortShowsFetch`), but MUST NOT collect unrelated operations.
- MUST be placed inside a `tasks` folder within the `logic` folder. E.g. `/<Component>/logic/tasks`.
- Reusable Tasks shared across multiple components MUST be placed in a `tasks` directory at the nearest common ancestor level of those components.
- MUST encapsulate a single high-level business operation or user-system interaction scenario.
- MUST represent an operation at a high level of abstraction, hiding low-level implementation details from the Presenter.
- MUST contain all business logic required to execute its operation.
- MUST handle data fetching when it is part of the operation.
- MUST delegate HTTP requests and low-level network communication to the shared API library (`libs/api`).
- MUST compose the endpoint-specific request — path, query parameters, method and JSON body — inside the Task.
- MUST NOT add per-endpoint API modules: `libs/api/` contains only the common request plumbing plus the push-message stream (`core/configure.ts`, `core/errors.ts`, `core/request.ts`, `core/stream.ts`, `core/sseMessageSource.ts`).
- MUST use `store.dispatch` directly when application state needs to be updated.
- MUST store the payload the backend returned when the backend owns the data, instead of merging or recomputing it from client-side state.
- MUST NOT depend on Redux Hooks.
- MUST NOT use React Hooks or depend on React components, component lifecycle, or React Context.
- MUST receive the operation's input — the data the interaction provides —
  through explicit function arguments.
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
- MUST NOT depend on Views or Presenters.
- MUST NOT contain presentation logic, UI state, navigation, or UI-related side effects.
- MUST NOT call `fetch` directly; the shared request layer owns the transport, so a Task composes the request and delegates the call.
- MAY contain private helper functions (subtasks) to decompose its implementation; endpoint helpers MUST stay private to the Task file.
- MAY own non-application coordination state in module scope — for example the `AbortController` of the newest in-flight request. Such coordination state MUST NOT be stored in Redux.
- MUST treat a superseded or cancelled run as a distinct outcome (`status: 'aborted'`) and MUST NOT dispatch a stale response into the Entity.
- MAY be asynchronous.
- MUST catch expected failures and return them as part of the result instead of throwing across the Task boundary.
- MUST expose a clear function interface, accepting only the input data required to execute the operation.
- SHOULD return the result of the operation when it is needed by the Presenter.
- MUST return a discriminated outcome — `{ status: 'success', ... } | { status: 'error', message }` — when the Presenter reacts to the result, normalizing the caught error into `message` (`toErrorMessage`).
- MUST NOT translate an outcome into user feedback: the Task reports the message, the Presenter decides whether it becomes a toast, an error panel or a log.
- SHOULD declare the outcome type in the `types.ts` of the folder that owns the Task and reuse a shared type instead of redeclaring an identical shape.
- SHOULD be covered by a colocated suite that stubs the shared request boundary (`requestJson`), proving the Task runs without React and without a live server.

### Entity

Entity represents the application data layer and is implemented using Redux Toolkit.

It is responsible for storing, managing, and providing access to application data through the Redux Store.

- MUST use Redux Toolkit for application state management.
- MUST own and maintain the application data stored in the Redux Store.
- MUST own the applied selection state as application state — the applied
  search term, genre and page of the HomePage, and the favorites list page.
  The store is the single source of truth for these values; a fresh app
  starts from the documented default selection, and the store hydrates the
  applied selection once from the URL mirror when it is created — the only
  URL read of the whole app, performed before the first render.
- MUST NOT write the URL: mirroring the applied selection into the query
  string (`history.replaceState` — no history entry, no navigation) is owned
  by an effect of the page Presenter the route belongs to, so a mirror only
  ever exists while its page is mounted and a selection change can never
  rewrite the URL of another route. The mirror is write-only: nothing in
  the app reads it back after boot.
- MUST store backend-owned payloads verbatim (for example the favorite ids,
  and the shows and total count of the fetched favorites page), and MUST NOT
  store the request-scoped pagination metadata of a fetched envelope (the page
  and page count the backend returned) — the Presenter owns that.
- MAY store the message of the last failed request for the data it owns (for
  example the shows search error) as backend-owned outcome data, exposed
  through a selector, so any Presenter can read it without prop threading.
  Loading flags and the decision whether that message renders as a panel, a
  toast or nothing stay with the Presenter.
- MUST expose data to Presenters through Redux selectors.
- MUST provide actions and reducers for updating application state.
- MUST define and maintain the types of its state and data models.
- MUST encapsulate state-related logic, including reducers and selectors.
- MUST be independent of React components and the View layer.
- MUST NOT contain presentation logic or UI-related state.
- MUST NOT depend on Presenters, Views, or Tasks.
- MUST NOT perform navigation or UI-related side effects.
- MUST expose a clear public API for accessing and updating its data.

### Router

Router is navigation.

- Programmatic navigation and destination decisions MUST be initiated and
  coordinated at the Presenter level.
- Views MUST NOT call navigation APIs (`useNavigate`, `Navigate`) or compute
  destinations themselves.
- Views MAY render declarative router links (`Link`) when the destination is a
  fixed in-app route, such as the header brand pointing Home. The link itself
  carries no navigation logic.

### Listener

A Listener is a component that bridges an external event stream into the
application: it renders `null` and its Presenter subscribes to the api lib's
server message stream. A subscription is not data fetching — the component
requests nothing; the stream delivers normalized `{ type, data }` messages.

- MUST render `null` and MUST NOT own a CSS Module.
- MUST subscribe in its Presenter through `subscribeToServerMessages` and
  return the unsubscribe from its effect, so the shared connection is
  ref-counted and closes with the last listener.
- MUST route every message to the domain Task that owns its type
  (`sortMessages`); unknown message types are ignored.
- MUST mount once at the level that owns the subscription:
  `ServerMessageListener` lives in `App` and feeds the featureFlags store
  through `sortMessages` -> `saveFeatureFlags`.

### Public Contract

A View is published to its consumers through the `index.ts` barrel of its
component directory. Only the View crosses the directory boundary — its
presenter, styles and helper modules stay private, so the View/Presenter
separation stays visible in the import graph.

- The `index.ts` MUST re-export the View only.
- Consumers MUST import from the component directory (`./ShowCard`), never from
  the file inside it (`./ShowCard/ShowCard`).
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
     `isEmptyResponse`, …);
   - payloads narrowed to what actually renders (`frameData: SearchPage | null`), so the View never writes null guards, status comparisons or `.length` checks of its own.
4. The View MUST NOT derive presentation values: no comparisons against
   domain constants (`STATUS`), no membership or arithmetic checks on
   Presenter data, no re-combining of raw inputs. Derivation lives in the
   Presenter; the View only composes already prepared flags when one branch
   needs several of them (`isLoading && !isSelectionLoad`).
5. The View MUST NOT import domain constants or Redux selectors to interpret
   its inputs. Raw inputs such as `status` cross the View boundary only to
   be handed to the View's own Presenter untouched.
6. Handlers arrive named and ready (`onRetry`, `clearQuery`); the View wires
   them to DOM events and MUST NOT add behavior — no debouncing, aborting,
   navigation or state writes inside the View.
7. Rendering decisions stay in the View: conditional rendering, early
   returns, component composition and a11y attributes — built from the
   prepared interface and nothing else.

#### Presenter ↔ internal hooks

1. An internal (specialized) hook exposes ONLY the values and handlers its
   consuming Presenter needs. Coordination internals — mutable refs, timers,
   raw state setters, request bookkeeping — stay private to the hook.
2. A hook receives its inputs as ONE explicit typed parameter object and
   MUST NOT reach into any other state of the consuming Presenter.
3. Behavior owned by a hook is triggered through the hook's own API, never by
   the Presenter inspecting hook internals: rules fire via callbacks
   (`onToggleFailed`), skipped work reports through a documented result
   (`null` = no run started), and focus-on-clear and abort handling stay
   inside the hook.
4. The Presenter destructures only the fields it consumes from each hook;
   forwarding a hook's whole return object is a leak of its internals.
5. Hooks expose named handlers (`onQueryChange`, `clearQuery`), never raw
   setters (`setDraft`). A DOM handle (`inputRef`) is exposed only when the
   hook owns an effect that cannot attach it itself.
6. A Presenter-level hook MUST NOT import another component's Presenter.
   Behavior shared by several Presenters lives in a shared hook or Task at
   their nearest common ancestor.

#### Tests

A Presenter's unit suite asserts its public interface — the prepared flags
and narrowed payloads — not its internals: the interface IS the contract.

## The App shell (`web/src/App/`)

`App` is the composition root; it owns no route table and no presenter
logic itself:

- `App.tsx` composes the shared libs once at boot (`configureApi`,
  `configureAnalytics` and the first `trackAppBoot` event) and renders the
  provider stack — the Redux `Provider`, the `BrowserRouter` — around
  `Layout`, `Routes`, `Toaster` and `ServerMessageListener`. `main.tsx`
  only mounts `<App />` inside `StrictMode`.
- `Layout/` is the static chrome around every route: the sticky
  `AccountBar` and the `<main>` content slot (`Layout.module.css`); it
  receives the routed content as `children`.
- `Routes/` owns the route table and its guards: Home, sign-in, favorites,
  My Tickets, the purchase-flow steps, the admin page, the analytics viewer
  and the tickets funnel. Its presenter `useRoutes` restores the session once
  at boot and exposes the prepared flags (`isSessionReady`, `isAuthenticated`,
  `isAnalyticsViewer`, `signInReturnPath`) the guards branch on, plus the
  sign-in redirect states that carry each guarded route's return path;
  `usePageViewTracking` and the boot `tasks/` (`restoreSession`) live in its
  `logic/`. The two analytics routes share the viewer matrix — a viewer email
  renders the page, an authenticated non-viewer lands on Home and a guest is
  sent to sign-in with the route's return path — and the tickets funnel page
  itself redirects Home while the buy-ticket flag is off.
- `Toaster` (the sonner outlet, owned by the notification feature in
  `features/notification/`) and `ServerMessageListener` stay direct
  children of `App`, outside the `Layout`.

## Domain modules (`web/src/modules/`) — optional grouping level

> This layer is OPTIONAL. A small app may keep its screens directly in
> `web/src/routes/`; introduce `modules/` when the flat grouping level
> outgrows readability. It is the grouping of choice for large monolith
> frontends: it slices the app vertically by domain without changing any
> View/Presenter/Task rule.

A module is a domain-named vertical slice of the app (`shows`, `auth`,
`admin`). Like every grouping level, it is not a component: it has no View,
no Presenter, no barrel and no `logic/` folder.

- A module publishes itself through kind-named folders:
  `modules/<module>/routes/` (its screens), `modules/<module>/components/`
  (components reused by several screens of the module),
  `modules/<module>/hooks/` (Presenter-level hooks reused inside the
  module), `modules/<module>/tasks/` (Tasks reused inside the module).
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

## The analytics lib (`web/src/libs/analytics/`)

Event tracking is a shared lib composed once at boot in `App.tsx`
(`configureAnalytics` next to `configureApi`). Its `core/` owns the
write-only transport (queue/batching); its `adapters/` layer owns the
project-facing analytics domain — the event catalog, the visitor id, the
attribution rules and the typed helpers (see
[Shared Libraries](libs.md)).

- The event catalog (`adapters/events.ts`) is the single source of the event
  names — an event-name string literal MUST NOT appear anywhere else in
  `web/src` (the app-agnostic `core/` kernel excepted, where the names are
  arbitrary fixture strings).
- The typed helpers (`trackPageView`, `trackSearchSubmit`, …) delegate to
  the core's `trackEvent` and stamp attribution at track time. The session
  email arrives through the `getSessionEmail` reader injected in
  `configureAnalytics`, so the lib never imports the store; an event tracked
  before sign-in and flushed after it stays anonymous (`anonymousId` = the
  localStorage visitor id).
- Tracking is fire-and-forget: it MUST NOT affect operation outcomes, show
  toasts or block rendering — a failing transport changes no UI behavior.
- The `/analytics` viewer page reads the collected events back through the
  regular Task/Entity/Presenter flow; access is limited to signed-in emails
  containing `admin` (any case) — a client-side UX gate that the backend
  re-enforces as the source of truth.
- The `/analytics/tickets` funnel page reads the backend aggregate served by
  `GET /api/analytics/funnel` — per-stage attempts and identities, outcomes,
  stop stages, purchase error reasons and sign-in detours — through the same
  Task/Entity/Presenter flow and the same viewer guard. It additionally
  follows the buy-ticket flag and redirects Home while the flag is off; the
  aggregate endpoint itself does not depend on the flag.
