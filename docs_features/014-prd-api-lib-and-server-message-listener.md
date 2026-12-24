# PRD: api Lib and ServerMessageListener

**Date**: 2026-12-08
**Status**: Draft

## Purpose

The app must talk to the backend through a single library that hides every
transport protocol (REST and SSE today, WebSocket/GraphQL in the future)
behind one facade, and incoming server messages must be handled by a
dedicated Listener component whose only job is to subscribe to the message
stream and route each message to the domain Task that processes it. Today
the SSE transport and the connection lifecycle live inside
`libs/featureFlags`, coupling the flag domain to one transport, and the
request library (`apiClient`) is not the single owner of server
communication.

## User Scenarios

- User has the app open with show cards rendered -> an admin toggles
  `isNeonCardsEnabled` on the AdminPage (or via `PATCH`) -> the flag snapshot
  arrives as a `flags` server message through the api lib's stream, is routed
  by `ServerMessageListener` -> `sortMessages` -> `saveFeatureFlags` into the
  featureFlags store -> the neon styling of every rendered card updates live,
  without a reload (the observable behavior of PRD 013 is preserved).
- User opens any page of the app -> `App` mounts the `ServerMessageListener`
  once -> the single shared SSE connection opens and the server's snapshot on
  connect is applied immediately, so cards render with live server values.
- User's network drops and recovers -> the browser `EventSource` reconnects
  on its own -> the fresh snapshot on connect flows through the same message
  path and restores the correct flag values without user action.
- Admin turns `isShowDetailsEnabled` off -> the details interaction stops
  opening the dialog for every connected client live; turning it back on
  restores it.
- A malformed `flags` payload arrives -> it is ignored: the last good
  snapshot survives and no listener is notified.
- A developer later adds a new server message type -> they extend the boot
  `eventTypes` configuration and add one case plus one Task under
  `sortMessages`; no transport code is written outside the api lib.

## In scope

### Step 0 — rename the `apiClient` lib to `api` (behavior-preserving)

- Move `web/src/libs/apiClient/` to `web/src/libs/api/` with its whole
  structure (`index.ts`, `types.ts`, `core/configure.ts`, `core/errors.ts`,
  `core/request.ts`, `core/tests/`).
- Rename the public API per the `configure<Lib>` convention of `docs/libs.md`:
  `configureApiClient` -> `configureApi`, `resetApiClient` -> `resetApi`,
  `ApiClientConfig` -> `ApiConfig`; internals follow
  (`getApiClientConfig` -> `getApiConfig`,
  `DEFAULT_API_CLIENT_BASE_URL` -> `DEFAULT_API_BASE_URL`).
- Update every consumer: import specifiers and `vi.mock` paths
  `~/libs/apiClient` -> `~/libs/api` (~60 files: Tasks, Presenters, suites),
  `web/src/test/api-call.ts`, `main.tsx`, the comment reference in
  `web/src/vite-env.d.ts`, and the doc references (`docs/libs.md`,
  `docs/architecture.md`, `docs/coding-conventions.md`).
- No behavior change: `requestJson`, `ApiError`, `toErrorMessage`,
  `QueryParam` and the URL composition keep working identically;
  `resolveApiUrl` survives this step and is removed in Step 1.

### Step 1 — the api lib owns all server communication

- `libs/api/types.ts` gains a transport-agnostic push-channel contract:
  - `ServerMessage = { type: string; data: string }` — the normalized
    envelope every source produces; `data` stays the raw payload string —
    parsing it is a domain concern, not a transport one;
  - `ServerMessageHandler = (message: ServerMessage) => void`;
  - `ServerMessageSource` — the minimal transport contract
    (`subscribe(onMessage: ServerMessageHandler): () => void`, `close()`):
    a source owns its connection and normalizes its own frames into
    `ServerMessage`, so named SSE events, WebSocket frames and GraphQL
    subscription payloads all fit the same contract;
  - `CreateServerMessageSource` — the injectable source factory: the test
    seam and the extension point for a future WebSocket / GraphQL source;
  - `ApiConfig` becomes
    `{ baseUrl: string; messagesPath: string; eventTypes: string[];
createMessageSource: CreateServerMessageSource }`.
- `libs/api/core/sseMessageSource.ts` — the default source and the only
  SSE-aware module: it opens the browser `EventSource` (or a no-op source
  outside a browser, where the global is absent), listens to every
  `eventTypes` entry and forwards `{ type, data }`. `eventTypes` is an SSE
  concept owned by this source; other transports ignore it.
- `libs/api/core/configure.ts` keeps app-agnostic, safe-out-of-the-box
  defaults: `baseUrl: ''`, `messagesPath: ''`, `eventTypes: ['message']`
  (the standard unnamed SSE event) and `createMessageSource:
createSseMessageSource`.
- New `libs/api/core/stream.ts`: `subscribeToServerMessages(onMessage:
ServerMessageHandler): () => void` — transport-agnostic:
  - a module-scope ref-counted single shared connection: the first
    subscriber creates the source via
    `createMessageSource({ url: buildApiUrl(messagesPath), eventTypes })`
    and subscribes to it; the last unsubscribing listener closes it; a later
    subscribe opens a fresh source and connection;
  - with the default empty `messagesPath` the subscription is a documented
    no-op returning an inert unsubscribe — an unconfigured environment never
    opens a socket;
  - the module never references `EventSource` types; reconnection is the
    source implementation's job (the SSE source inherits the browser's
    auto-reconnect; the server's snapshot on connect self-heals state, so no
    resumption logic is added).
- Barrel: `subscribeToServerMessages` plus the `ServerMessage`,
  `ServerMessageHandler`, `ServerMessageSource` and
  `CreateServerMessageSource` types are exported (the public `ApiConfig`
  references the factory type, so it belongs to the public surface);
  `resolveApiUrl` is removed from the public surface (its only consumer —
  the boot-time stream URL composition — moves inside the lib).
- `libs/featureFlags` is reduced to a pure store:
  - `core/connection.ts` and `core/configure.ts` are deleted;
    `configureFeatureFlags` / `resetFeatureFlags` leave the barrel;
  - new public core function `applyFeatureFlags(rawData: string): void`:
    the JSON parsing and the boolean-map validation move here — a valid map
    replaces the snapshot and notifies listeners, a malformed payload is
    ignored so the last good snapshot survives;
  - `flagsStore.subscribe` becomes a plain listener registry with no
    connection management;
  - `types.ts` drops the EventSource contract types and keeps `FeatureFlags`
    and `FeatureFlagsListener`;
  - the barrel exports `useFeatureFlag` and `applyFeatureFlags`;
    `useFeatureFlag` itself is unchanged (`false` before the first snapshot
    and for unknown names).
- Boot composition in `main.tsx` (the app supplies all app-specific
  knowledge): `configureApi({ baseUrl: import.meta.env.VITE_API_URL ?? '',
messagesPath: '/api/feature-flags/events', eventTypes:
[SERVER_MESSAGE_TYPE.FLAGS] })`; the `configureFeatureFlags` call is
  removed. `web/src/constants.ts` gains
  `SERVER_MESSAGE_TYPE = { FLAGS: 'flags' } as const` — the single source of
  the wire event name shared by the boot config and `sortMessages`.
- Tests and harnesses migrate:
  - api: new `core/tests/stream.test.ts` (ref-count, inert default,
    forwarding) plus `core/tests/messageSourceHarness.ts` — a fake
    `CreateServerMessageSource` that records creations, emits
    `ServerMessage`s and reports closes; a new
    `core/tests/sseMessageSource.test.ts` proves the default source maps
    named events to `{ type, data }` and degrades to a no-op without a
    global `EventSource`; `configure.test.ts` is extended for the new
    fields; the `resolveApiUrl` coverage is pruned from `buildUrl.test.ts`;
  - featureFlags: `configure.test.ts`, `flagsStoreStream.test.ts` and
    `featureFlagsHarness.ts` are deleted; a new `applyFeatureFlags.test.ts`
    covers valid maps, the empty map, malformed JSON, non-boolean payloads
    and notification semantics; `flagsStore.test.ts` is reworked to the
    store semantics without connection assertions;
  - the published harness
    `~/libs/featureFlags/adapters/tests/useFeatureFlagHarness` keeps its
    public API (`setUpFeatureFlags`, `emit`, `resetFeatureFlagsHarness`),
    with `emit` now calling `applyFeatureFlags(JSON.stringify(flags))`
    inside `act()` — the ShowCard / ShowRowCard / ShowDetails suites stay
    untouched.

### Step 2 — the `ServerMessageListener` component

- New component `web/src/App/ServerMessageListener/` (its single consumer is
  `App`, so it lives directly in the owner's directory per
  `docs/component-organization.md`):
  - `ServerMessageListener.tsx` — the View calls its Presenter and renders
    `null`; no CSS Module is created because there is nothing to style;
  - `index.ts` — the barrel exporting the View only;
  - `logic/useServerMessageListener.ts` — the Presenter:
    `useEffect(() => subscribeToServerMessages(sortMessages), [])`; the Task
    signature matches `ServerMessageHandler`, so it is wired as the callback
    directly; the Presenter exposes nothing to the View;
  - `logic/tasks/sortMessages.ts` — the routing Task: a switch on
    `message.type`; `SERVER_MESSAGE_TYPE.FLAGS` routes to
    `saveFeatureFlags(message)`; unknown types are ignored;
  - `logic/tasks/saveFeatureFlags.ts` — the domain-dispatch Task: hands
    `message.data` to the featureFlags lib (`applyFeatureFlags`); it contains
    no parsing or validation of its own.
- `App.tsx` mounts `<ServerMessageListener />` next to `<Toaster />`.
- Tests: Task suites in `logic/tasks/tests/` (`sortMessages` routes `flags`
  and ignores unknown types; `saveFeatureFlags` delegates the raw data) and
  a Presenter suite in `tests/` using the api configuration seam with the
  fake message source: mount opens the connection, a `flags` message updates
  the store snapshot and re-renders `useFeatureFlag` consumers, unmount
  closes the connection, a StrictMode double mount leaves exactly one open
  connection, and the component renders nothing.

### Documentation (same change, per the AGENTS.md compliance rules)

- `docs/libs.md`: every stale reference — the lib table (`api` — all server
  communication: HTTP requests plus the push message stream;
  `featureFlags` — the flag store fed by server messages), the naming and
  import examples, the core-ownership bullet (the stream transport moves to
  `api`), the ref-count bullet (the shared resource is now the message
  source, not the flags connection), the configuration-seam and
  dependency-direction sections (neutral defaults; the boot composition
  example becomes the single `configureApi` call), the Types-section
  transport example (`FeatureFlagEventSource` becomes `ServerMessageSource`)
  and the test-seam / reset-seam names.
- `docs/architecture.md`: the `libs/apiClient` references become `libs/api`,
  and the Task-rule enumeration of the lib's modules (`core/configure.ts`,
  `core/errors.ts`, `core/request.ts`) gains the push-stream files
  (`core/stream.ts`, `core/sseMessageSource.ts`); a short note documents the
  Listener component pattern (a component that renders `null`, whose
  Presenter subscribes to the api lib's message stream — a subscription, not
  data fetching — and routes messages to Tasks).
- `docs/coding-conventions.md`: the "API layer" section — the new lib name,
  the stream ownership and the removal of `resolveApiUrl`.

## Out of scope

- Any server-side change: the SSE endpoint, the `flags` event name, the
  payload shape, the heartbeat and the mutation broadcasts stay exactly as
  PRD 013 shipped them.
- Actual new transports (WebSocket, GraphQL subscriptions) or new message
  types beyond `flags` — the push contract is transport-agnostic
  (`ServerMessageSource`), but only the SSE source ships; GraphQL over HTTP
  (queries/mutations, `{ errors }` normalization) and additional parallel
  message channels are not modeled and must extend the same lib additively.
- Redux integration of live flags: the featureFlags store remains
  module-scope lib state; the AdminPage's Redux `featureFlags` entity and
  its Tasks (PRD 012) are untouched.
- Any change to the `useFeatureFlag` API and to its consumers (`ShowCard`,
  `ShowRowCard`, `ShowDetails`).
- Renaming the request-side API beyond the lib itself: `requestJson`,
  `ApiError`, `toErrorMessage`, `HttpMethod`, `QueryParam`,
  `RequestJsonOptions` keep their names.
- UI affordances for stream status (connection indicators, offline toasts,
  retry buttons).
- New Playwright E2E coverage of the live-update flow (still deferred per
  PRD 013); the existing E2E specs must pass unchanged.
- `Last-Event-ID` resumption and partial (single-flag) events — every
  message carries the full state, as today.

## Technical limitations

- The rename touches ~60 files (import specifiers and `vi.mock` paths).
  Specifiers are extensionless and `import-x/no-unresolved` is an error, so
  every mock path must be renamed in the same commit as the folder.
- The repository docs are the source of truth and currently mandate the old
  structure (the `docs/libs.md` table, the Task rules in
  `docs/architecture.md` naming `libs/apiClient`, the "API layer" section of
  `docs/coding-conventions.md`); they must be updated within the same
  change to satisfy the AGENTS.md compliance rules.
- The api lib must stay app-agnostic: the knowledge of
  `/api/feature-flags/events` and of the `flags` event name lives only in
  the `main.tsx` boot composition and in `~/constants`. With the default
  empty `messagesPath` the stream is inert, so unconfigured environments
  (jsdom suites, the App suites that partially mock `~/libs/api` through
  `importOriginal`) subscribe to a no-op and never open a socket.
- Transport extensibility: the bundled transport is SSE-only. A WebSocket
  or GraphQL-subscription transport is an additional `ServerMessageSource`
  implementation plugged through `createMessageSource`; it normalizes its
  frames into `ServerMessage` and owns its own reconnect, while `stream.ts`,
  `ServerMessageListener` and every domain consumer stay untouched.
- jsdom has no `EventSource`: the injectable `createMessageSource` factory
  remains the mandatory test seam (the fake source replaces the whole SSE
  implementation), so suites must not rely on a global polyfill.
- Ref-counting under StrictMode: the double mount opens, closes and reopens
  the shared connection; the server's snapshot on connect makes the reopen
  self-healing — the same semantics the flagsStore has today.
- Intermediate state: with the agreed commit order (three sequential
  commits — Step 0, Step 1, Step 2 — and no temporary bridge), between the
  Step 1 and Step 2 commits nothing subscribes to the stream, so live flag
  updates are briefly inert in a running app. Automated tests stay green at
  every intermediate point: the harnesses feed flags directly through
  `applyFeatureFlags`, and the E2E flag specs exercise REST management only.
- The 120-line file limit applies to the new and changed files (`stream.ts`,
  the Tasks, the Presenter).
- Repository workflow constraints: TypeScript strict mode with
  `noUncheckedIndexedAccess`, `verbatimModuleSyntax` and
  `erasableSyntaxOnly`; `type` aliases instead of `interface`; unions derived
  from `as const` constants; barrels that re-export only; colocated `tests/`
  folders; test-first (red -> green); `npm run typecheck`, `npm run lint`
  and `npm run test` passing before completion.

## Acceptance Criteria

Step 0 — rename:

- [ ] `web/src/libs/api/` exists with the unchanged internal structure and
      `web/src/libs/apiClient/` is gone; a repo-wide search for `apiClient`
      finds no reference in source, tests or `docs/` (the historical PRDs in
      `docs_features/`, including this one, keep their original wording).
- [ ] The barrel exports `configureApi`, `resetApi`, `ApiError`,
      `toErrorMessage`, `requestJson`, `resolveApiUrl` (removed only in
      Step 1) and the public types; `configureApi({ baseUrl })` prefixes
      request URLs exactly as before.
- [ ] All pre-existing suites pass with specifier and name changes only — no
      behavior assertions were altered.

Step 1 — transport in the api lib:

- [ ] `subscribeToServerMessages(onMessage)` returns an unsubscribe; the
      first subscriber creates exactly one source via `createMessageSource`
      (`url = buildApiUrl(messagesPath)`, the configured `eventTypes`) and
      subscribes to it; the last unsubscribing listener closes the source;
      subscribing again opens a fresh source and connection.
- [ ] With the default configuration (`messagesPath: ''`) a subscription
      creates no source and never throws.
- [ ] The default SSE source delivers every type listed in `eventTypes` to
      `onMessage` as `{ type, data }` with the raw payload string; neither
      the source nor the stream parses payloads.
- [ ] Without a global `EventSource` the default SSE source is a no-op and
      subscribing does not crash.
- [ ] The transport seam is protocol-agnostic: replacing
      `createMessageSource` with a fake source exercises the whole stream
      path, and neither `stream.ts` nor any consumer references
      `EventSource` types — a WebSocket or GraphQL source can be plugged in
      without changing the stream module or the Listener.
- [ ] `resolveApiUrl` is no longer exported and has no remaining consumer;
      `main.tsx` composes `messagesPath` and `eventTypes` through
      `configureApi`, and `web/src/constants.ts` exports
      `SERVER_MESSAGE_TYPE` with `FLAGS: 'flags'` used by both `main.tsx`
      and `sortMessages`.
- [ ] The featureFlags lib contains no transport code and no configure
      module; its barrel exports `useFeatureFlag` and `applyFeatureFlags`
      only (plus the published adapter-test harness as the documented
      deep-import exception).
- [ ] `applyFeatureFlags` replaces the snapshot and notifies listeners for a
      valid JSON boolean map (the empty object is valid); malformed JSON and
      non-boolean maps are ignored — the previous snapshot survives and no
      listener is notified.
- [ ] `useFeatureFlag` behavior is unchanged: `false` before the first
      snapshot and for unknown names, the live boolean otherwise, re-render
      on every applied snapshot.

Step 2 — ServerMessageListener:

- [ ] `App/ServerMessageListener` renders `null`, has no CSS Module, is
      exported through its `index.ts` barrel and is mounted in `App.tsx`.
- [ ] Its Presenter subscribes on mount and unsubscribes on unmount; a
      StrictMode double mount leaves exactly one open connection.
- [ ] `sortMessages` routes a `flags` message to `saveFeatureFlags` and
      ignores unknown message types; `saveFeatureFlags` passes
      `message.data` to `applyFeatureFlags`.
- [ ] New suites exist and pass: api `core/tests/stream.test.ts`,
      `sseMessageSource.test.ts` and the extended `configure.test.ts`;
      featureFlags `applyFeatureFlags.test.ts` and the reworked
      `flagsStore.test.ts`; the listener's `sortMessages.test.ts`,
      `saveFeatureFlags.test.ts` and `useServerMessageListener.test.tsx`.
- [ ] The ShowCard / ShowRowCard / ShowDetails suites pass without changes,
      driven by the unchanged published `useFeatureFlagHarness` API.

Whole feature:

- [ ] `docs/libs.md`, `docs/architecture.md` and `docs/coding-conventions.md`
      describe the `api` lib (requests + push stream), the reduced
      featureFlags store and the Listener component pattern; no file under
      `docs/` references `apiClient` or `resolveApiUrl`.
- [ ] `npm run typecheck`, `npm run lint` and `npm run test` pass in both
      workspaces, and `npm run test:e2e` passes unchanged.
- [ ] Manual verification in dev: with `npm run server` + `npm run dev`, a
      flag toggled on `/admin-panel` visibly updates the show cards on an
      open HomePage in another tab without reloading it.
