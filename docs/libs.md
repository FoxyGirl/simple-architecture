# Shared Libraries (`src/libs/`)

A **lib** is a reusable infrastructure capability that owns a transport or
browser-API detail so the application never touches it directly. Its `core/`
is app-agnostic; its `adapters/` layer adapts the capability to the current
project. Every lib in `src/libs/` MUST comply with the rules below.

Each project documents its own lib inventory in this section — one row per
lib with its name, the capability it owns and its public API — so consumers
find the entry points without reading the source. The rules that follow are
project-agnostic.

| Lib                 | Capability                                                                      | Public API                                                                                                                                       |
| ------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `api`               | All server communication: HTTP requests, the beacon send and the message stream | `subscribeToServerMessages`, `requestJson`, `sendBeaconJson`, `ApiError`, `toErrorMessage`, `configureApi`, `resetApi`                           |
| `analytics`         | Write-only event transport + the project's event adapter                        | `trackEvent`, `flushAnalytics`, `configureAnalytics`, `resetAnalytics` + the adapter: `ANALYTICS_EVENT`, the `track*` helpers, `createDebouncer` |
| `featureFlags`      | Live feature-flag store fed by server messages                                  | `useFeatureFlag`, `applyFeatureFlags`                                                                                                            |
| `keyboardManager`   | Global keydown handling (last-mounted wins)                                     | `useKeyboard`                                                                                                                                    |
| `breakpointManager` | Responsive breakpoints over `matchMedia`                                        | `useIsDesktop`, `useCurrentWidthLabel`, `getCurrentWidth`, `configureBreakpoints`, `getBreakpoints`, `resetBreakpoints`                          |

Project rules that extend the generic contract for a specific lib are
documented under the table — for `analytics`:

- The event catalog (`adapters/events.ts`) is the single source of the event
  names — an event-name string literal MUST NOT appear anywhere else in the
  app source (the app-agnostic `core/` kernel excepted, where the names are
  arbitrary fixture strings).
- Tracking is fire-and-forget: it MUST NOT affect operation outcomes, show
  toasts or block rendering — a failing transport changes no UI behavior.
- Analytics viewer pages — the raw-event viewer and the aggregate funnels —
  read the collected data back through the regular Task/Entity/Presenter
  flow; access is limited to the authorized viewer role, a client-side UX
  gate that the backend re-enforces as the source of truth.
- A funnel page of a flag-gated scenario additionally follows that flag and
  redirects home while the flag is off; the aggregate endpoint itself does
  not depend on the flag.

## What belongs in a lib

- MUST encapsulate a general-purpose capability that several unrelated parts
  of the app can consume.
- MUST keep `core/` app-agnostic: no knowledge of pages, features, routes,
  business rules or the app environment. Project-specific knowledge lives
  only in `adapters/`.
- MUST NOT hold application state — the Redux store stays the single source
  of truth (see [Architecture](architecture.md)). Lib state is limited to its
  own coordination internals (config, snapshot, listeners, queues).
- MUST NOT contain deep domain logic — page flows, navigation scenarios and
  business rules belong to Tasks. `adapters/` MAY hold the basic business
  logic that adapts the capability to the project (an event catalog,
  attribution rules, payload shapes).
- MUST NOT contain UI — presentational primitives belong to `src/ui-kit/`.
- MUST NOT be created for a single consumer: a helper used by exactly one
  owner stays in that owner's `logic/utils/` (see
  [Component Organization](component-organization.md)). A lib appears only
  when there is a concrete cross-cutting reuse requirement.

## Directory structure

Every lib lives in its own folder under `web/src/libs/`, named in camelCase
after the capability (`api`, `keyboardManager`,`analytics`).

```
libs/
└── <libName>/
    ├── index.ts                    # Public barrel — the ONLY public surface
    ├── types.ts                    # Public types of the lib
    │
    ├── core/                       # Framework-agnostic kernel (no React runtime)
    │   ├── configure.ts            # Config seam: configure/reset/get (when configurable)
    │   ├── <store>.ts              # Module-scope snapshot + subscribe/getSnapshot
    │   ├── <detail>.ts             # Transport / browser-API plumbing (fetch, EventSource, matchMedia, listeners)
    │   └── tests/                  # Core suites + harnesses; run without React
    │       └── <name>Harness.ts
    │
    └── adapters/                   # Project adapter layer — only when the project needs one
        ├── use<Name>.ts            # React binding (when the lib exposes hooks)
        ├── <helper>.ts             # Helper functions / project catalogs
        └── tests/
            ├── use<Name>.test.tsx
            ├── <helper>.test.ts
            └── use<Name>Harness.ts # MAY be a published test seam
```

- `core/` MUST exist in every lib that has logic;
- `adapters/` MUST exist only when the project needs an adapter surface —
  React hooks, helper functions or project-specific catalogs
  (`api` has no adapters).
- Files are named after their primary export; the naming conventions of
  [Coding Conventions](coding-conventions.md) apply.

## Public contract — `index.ts`

The barrel at the lib root is the public surface of the library.

- MUST contain re-exports only — never logic.
- MUST export everything consumers need and nothing more: internal building
  blocks stay private — a generic hook that a specific published hook composes
  from, a listener-registration helper behind the hook's API (E.g. `breakpointManager` publishes `useIsDesktop` but keeps
  `useMatches` internal; `keyboardManager` publishes `useKeyboard` and keeps
  `addCallback` private).
- MUST re-export the public types with `export type { ... } from './types'`
  — a type owned by an adapter module is re-exported from there
  (`AnalyticsEventName`, see [Types](#types)).
- Consumers MUST import from the lib directory
  (`import { requestJson } from '~/libs/api';`) and MUST NOT reach into
  files inside it (`~/libs/api/core/request`).
- The single documented exception is a published test harness
  (a `use<Name>Harness` under `adapters/tests/`): a harness that
  consumers' suites need MAY be imported by its full path.

## `core/` — framework-agnostic kernel

- MUST NOT import React runtime values (hooks, components). Type-only React
  imports are allowed (`import type { RefObject } from 'react'`).
- MUST keep its state in module scope — a singleton per lib: the config, the
  snapshot, the listener set, the queues. This state MUST NOT be stored in
  Redux.
- MUST expose the external-store shape its adapters bind to:
  `subscribe(listener)` returning an unsubscribe function, plus a
  `getSnapshot()`-style getter.
- A write-only lib is the documented exception (`analytics`): with no read
  surface there is no `subscribe`/`getSnapshot` pair — its core owns a
  bounded event queue and the batching around it (threshold + interval
  flushes through the injected transport, the page-teardown flush through
  the injected beacon transport), and transport errors are swallowed instead
  of being normalized into a readable state. It owns no network detail at
  all: both transports arrive through the configuration seam and the app
  wires them to the `api` lib at boot. Reaching the queue bound flushes the
  accumulated batch and starts a fresh queue, so an overflow costs an extra
  send instead of dropped events; while the transport is inert the bound
  drops the incoming event instead, and nothing is ever evicted from the
  queue. Its `adapters/` still exist and hold the project-facing event
  catalog, attribution and typed helpers.
- MUST own every low-level detail of its domain: `fetch`,
  `navigator.sendBeacon`, URL building and the message-stream transport
  (`api`), the `window` keydown listener (`keyboardManager`), `matchMedia`
  (`breakpointManager`).
- MUST ref-count shared browser resources: the resource is acquired on the
  first subscription and released on the last unsubscribe — one keydown
  listener, one message-source connection, one `MediaQueryList` store per
  query.
- SHOULD validate configuration input and fail loudly on misuse — a
  `configure<Lib>` call throws on values that would silently break the lib
  (an empty endpoint, a non-positive batching value, a non-ascending numeric
  range).
- Malformed external input MUST be ignored, never thrown into consumers: the
  last good state survives a bad payload (a parser returns `null` on
  invalid JSON, and the snapshot is untouched).
- MAY expose an internal barrel for its own adapters
  (`<libName>/core/index.ts`); that barrel is still private to the lib.

## `adapters/` — project adapter layer

Adapters adapt the app-agnostic core to the current project: they bind the
lib to React, to the project's composition seams and to its conventions.
They are the only lib layer that MAY know project specifics.

The adapter rules are written in React terms (hooks, `useSyncExternalStore`).
In another project following Simple Architecture, the adapters layer MAY bind
the core to that project's framework instead — Vue composables, Svelte
reactive state, Angular services over signals or RxJS — mapping the hook
rules onto that framework's subscription and reactivity primitives, while
the contract stays identical: adapters are the only layer that knows the
project, and the core stays framework-neutral. In this repository, React is
mandatory.

- MAY contain React hooks named `use<Name>`, one per file, when the lib
  exposes a React surface.
- A store-facing hook MUST bind the core store to React with
  `useSyncExternalStore`: a stable `subscribe` (module-level or wrapped in
  `useCallback`), a snapshot getter delegating to core, and a
  `getServerSnapshot` for safe hydration.
- A listener-style hook — a lib with no read surface — uses
  `useSyncExternalStore` purely as a subscription-lifecycle primitive: a
  stable `subscribe` around the core registration and a constant snapshot
  that never triggers a re-render. The server getter MAY be omitted — there
  is no read surface to hydrate; add it back if server rendering is ever
  introduced. React owns subscribe/cleanup, so the core's ref-counted
  resource is released exactly on unmount or when a subscription input
  changes (`keyboardManager`'s `useKeyboard`).
- MAY contain non-hook helpers and project catalogs next to the hooks
  (a display-label formatter, a debouncer factory, the event catalog).
- An adapter only binds, defaults, narrows and shapes what core provides
  (a flag hook maps undefined to false; a track* helper stamps
  attribution and delegates to the core's trackEvent).
- MUST NOT touch browser APIs directly — browser plumbing stays in core
  (`matchMedia`, keydown, `sendBeacon`); an adapter consumes it.
- MUST NOT import app code (`store/`, `routes/`, `components/`,
  `src/types.ts`) or another lib: the project-dependent parts arrive through
  configuration seams — the app injects a session-identity reader into
  `configureAnalytics`, and the adapter reads it through the internal config
  getter, so the lib stays testable without the store.
- MUST NOT hold state that core owns — no adapter-local `useState` copy of
  the core snapshot, config or listener set; the adapter reads core only
  through `subscribe`/`getSnapshot`.
- SHOULD keep a consumer callback that is recreated on every render in a
  `useRef`, updated each render, and subscribe through a stable wrapper
  reading `ref.current` — otherwise the effect re-subscribes every render
  and the core releases and re-acquires its ref-counted browser resource
  (the `useKeyboard` listener-style hook does exactly this).
- MAY compose another adapter of the same lib (a specific hook builds on a
  generic internal one); MUST NOT import adapters of other libs.

## Configuration seam

A lib whose behavior depends on environment values or transport choices MUST
expose a configuration seam instead of reading the environment itself.

- MUST provide `configure<Lib>(overrides: Partial<<Lib>Config>)` and
  `reset<Lib>()` in `core/configure.ts`, over a module-scope
  `let config = DEFAULT_CONFIG`.
- The `get<Lib>Config()` getter is exported from the configure module for the
  lib's own code but MUST NOT appear in the public barrel.
- Defaults MUST be app-agnostic and safe out of the box: the empty base URL
  keeps requests same-origin relative, an empty messages path keeps the push
  stream inert, a missing browser API falls back to a no-op transport so
  consumers never crash outside a browser, and the analytics transports
  default to inert no-ops until the app injects the real senders.
- An inert default is the pre-boot state, not a supported mode: the
  configure call MUST reject the inert value when it is passed explicitly
  (`configureAnalytics` throws on an empty `endpoint`), so a mis-composed
  boot fails loudly instead of silently dropping every event.
- MUST NOT read `import.meta.env` or any app config. The app composes libs
  once at boot in `App.tsx` through a single
  `configureApi({ baseUrl, messagesPath, eventTypes })` call — the app owns
  the base URL, the stream path and its wire event names.
- An injectable factory in the config (`createMessageSource`) is the test
  seam: suites replace the transport (SSE, WebSocket, GraphQL) without
  touching the network.
- Reconfiguring after consumers have subscribed SHOULD warn when the
  mounted subscriptions captured the config at subscribe time — they keep
  the previous values until remount (`configureBreakpoints` logs exactly
  that). Values re-read at call time need no warning: the next call picks
  them up.

## Types

- Public types MUST live in the lib root's `types.ts`, each documented with a
  JSDoc comment stating its contract and defaults.
- A public type derived from an adapter-owned constant lives next to that
  constant in `adapters/` and is re-exported by the barrel
  (`AnalyticsEventName` from `ANALYTICS_EVENT`) — `types.ts` sits below the
  adapters and cannot import upwards.
- MUST be `type` aliases, never `interface`; unions MUST be derived from
  constants (a status union from its `STATUS` constant), per
  [Coding Conventions](coding-conventions.md).
- A transport contract MUST be declared as the minimal structural type the
  core actually uses (`ServerMessageSource`: one `subscribe`, one `close`),
  so a browser transport and a test fake both satisfy it and no DOM types
  leak into the core's contract. Every source normalizes its frames into
  `ServerMessage` (`{ type, data }`); payload parsing stays a domain concern.
- Types owned by a single internal module stay in that module.

## Dependency direction

- App code → lib barrel → `adapters/` → `core/` → `types.ts`. Nothing points
  the other way: core MUST NOT import adapters, and no lib file MUST import
  app code (`store/`, `routes/`, `components/`, `src/types.ts`) or another lib.
- Project-dependent values reach the lib only through configuration seams:
  the app injects a session-identity reader into `configureAnalytics` and
  the adapter reads it through the internal config getter — no lib
  file imports the store.
- MUST NOT depend on Redux, the Router or the notification layer.
- Imports inside a lib are relative (`../core/flagsStore`, `../types`);
  consumers reach the lib only through the `~/libs/<lib>` specifier.
- Libs do not import each other. The app supplies the app-specific
  composition at boot: `App.tsx` configures the API base URL, the message
  path and the event types in one `configureApi` call, injects the analytics
  transports built on the api lib (`requestJson`, `sendBeaconJson`) through
  `configureAnalytics`, and the live stores (for example a feature-flag
  store) are fed by the app's message-routing Tasks.

## Error handling

- Expected failures MUST be normalized at the lib boundary into a dedicated
  error type and a message reader: `ApiError` carries the HTTP `status` and
  the backend message; `toErrorMessage` reduces any caught `unknown` to a
  string for Tasks.
- Cancellation MUST NOT be normalized away: an aborted request keeps throwing
  its `AbortError` so callers still recognise a superseded run.
- Core SHOULD catch malformed input and fall back to a documented default
  instead of throwing across the lib boundary.

## Documentation

- Every public export MUST carry a JSDoc comment describing the contract, the
  defaults and the edge cases: behavior before the first snapshot, outside a
  browser, on abort, on a malformed payload.
- Test seams MUST be labeled as such in their comments
  (`/** Test seam: ... */`, `— the injectable test seam`).

## Testing

- Each folder keeps the suite for its own code in a colocated `tests/`
  subfolder (`core/tests/`, `adapters/tests/`), matching the repo-wide rule.
- Fakes and setup/teardown live in `<name>Harness.ts` files inside `tests/`;
  suites import the harness, never rebuild fakes inline.
- Module-scope state MUST be reset between tests through each lib's reset
  seam (`reset<Lib>` — `resetApi`, `resetAnalytics`, …) — a harness setup
  SHOULD call them before configuring.
- Core suites MUST run without React (plain calls against the happy-dom
  browser APIs); hook adapter suites use `renderHook` and flush updates
  inside `act`, helper adapter suites call the helpers directly.
- A harness consumers need MAY be published as a test seam — the only deep
  import allowed into a lib (a published `use<Name>Harness`).
- The 120-line file limit of [Coding Conventions](coding-conventions.md)
  applies to lib files as well.
