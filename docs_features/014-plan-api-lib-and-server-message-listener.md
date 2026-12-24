# Plan: api Lib and ServerMessageListener

**PRD:** docs_features/014-prd-api-lib-and-server-message-listener.md

**Date:** 2026-12-08

> PRD 013 shipped live feature flags with the SSE transport and the
> connection lifecycle inside `web/src/libs/featureFlags`, while HTTP
> requests go through `web/src/libs/apiClient`. This refactor makes the
> request lib the single owner of all server communication — renamed to
> `api` and extended with a transport-agnostic push channel
> (`subscribeToServerMessages` over an injectable `ServerMessageSource`,
> SSE as the bundled implementation) — reduces `featureFlags` to a pure
> store fed by `applyFeatureFlags`, and adds an app-level
> `ServerMessageListener` component whose Presenter subscribes to the
> stream and routes every message to a Task (`sortMessages` ->
> `saveFeatureFlags`). There is no backend work: the server contracts
> (PRD 011/013) stay untouched, so no phase touches `server/`. The three
> phases map 1:1 onto the PRD steps and onto the agreed three sequential
> commits (the user commits; no temporary bridge). Phase 1 is the minimum
> work path — a behavior-preserving rename with the app fully functional;
> Phase 2 restructures both libs (every suite green, with live flag
> updates briefly inert in the running app — the PRD's accepted
> intermediate state, since nothing subscribes to the stream yet);
> Phase 3 mounts the Listener and restores the end-to-end message path.
> No new E2E specs are written (out of scope per the PRD) — the existing
> Playwright suite runs as the regression gate of every phase. Per
> AGENTS.md, each phase is implemented test-first (red -> green).

## Implementation Phases

### Phase 1: Rename the `apiClient` lib to `api` (behavior-preserving)

**Goal:** the lib lives at `web/src/libs/api/` with its public API renamed
per the `configure<Lib>` convention (`configureApi`, `resetApi`,
`ApiConfig`); every consumer, mock and doc reference is updated; runtime
behavior is byte-identical.

**Affects:** frontend (`web/src/libs/apiClient/` -> `web/src/libs/api/`,
~60 consumer files, `web/src/vite-env.d.ts`, `docs/`)

**Tasks:**

- [x] Move `web/src/libs/apiClient/` to `web/src/libs/api/` with the whole
      structure (`index.ts`, `types.ts`, `core/configure.ts`,
      `core/errors.ts`, `core/request.ts`, `core/tests/`); folder move and
      consumer updates land in one commit (extensionless specifiers,
      `import-x/no-unresolved` is an error).
- [x] Rename the lib symbols: `configureApiClient` -> `configureApi`,
      `resetApiClient` -> `resetApi`, `ApiClientConfig` -> `ApiConfig`,
      `getApiClientConfig` -> `getApiConfig`,
      `DEFAULT_API_CLIENT_BASE_URL` -> `DEFAULT_API_BASE_URL`; update
      their JSDoc. `requestJson`, `ApiError`, `toErrorMessage`,
      `resolveApiUrl`, `HttpMethod`, `QueryParam`, `RequestJsonOptions`
      keep their names.
- [x] Update every consumer: import specifiers and `vi.mock` paths
      `~/libs/apiClient` -> `~/libs/api` in Tasks, Presenters and suites,
      plus `web/src/test/api-call.ts` and `main.tsx`.
- [x] Update the path comment in `web/src/vite-env.d.ts`
      (`web/src/libs/api/core/configure.ts`).
- [x] Rename the doc references (names only — the structural descriptions
      change in Phase 2): the `docs/libs.md` table, naming and import
      examples; the `docs/architecture.md` Task rules; the
      `docs/coding-conventions.md` "API layer" section.

**Tests:**

- [x] The full pre-existing web suite passes with specifier and name
      changes only — no behavior assertion is altered (`npm run test`).
- [x] `npm run typecheck` and `npm run lint` pass; `npm run test:e2e`
      passes as the unchanged regression gate.
- [x] A repo-wide search for `apiClient` finds no reference in source,
      tests or `docs/` (the historical PRDs in `docs_features/` keep their
      original wording).

**When ready:**

The app behaves exactly as before; the lib is imported only as
`~/libs/api`; the barrel still exports `resolveApiUrl` (removed in
Phase 2); the rename is self-contained and committable on its own.

**Acceptance Criteria:**

- [x] `web/src/libs/api/` exists with the unchanged internal structure
      and `web/src/libs/apiClient/` is gone; a repo-wide search for
      `apiClient` finds no reference in source, tests or `docs/`.
- [x] The barrel exports `configureApi`, `resetApi`, `ApiError`,
      `toErrorMessage`, `requestJson`, `resolveApiUrl` (removed only in
      Phase 2) and the public types; `configureApi({ baseUrl })` prefixes
      request URLs exactly as before.
- [x] All pre-existing suites pass with specifier and name changes only.

### Phase 2: Push channel in the `api` lib; `featureFlags` reduced to a store

**Goal:** the `api` lib owns all server communication: the request layer
plus a transport-agnostic ref-counted push channel
(`subscribeToServerMessages`) over an injectable `ServerMessageSource`
(default: SSE). `featureFlags` becomes a pure store fed by the public
`applyFeatureFlags`. All app-specific stream knowledge moves into the
`main.tsx` boot composition.

**Affects:** frontend (`web/src/libs/api/`, `web/src/libs/featureFlags/`,
`web/src/main.tsx`, `web/src/constants.ts`, `docs/`)

**Tasks:**

- [x] Write the api push-channel suites first (red):
      `core/tests/messageSourceHarness.ts` (a fake
      `CreateServerMessageSource` that records creations, emits
      `ServerMessage`s and reports closes); `core/tests/stream.test.ts`
      (ref-counted single shared source — first subscriber opens, last
      unsubscribe closes, re-subscribe opens fresh; inert no-op with the
      default empty `messagesPath`; raw `{ type, data }` forwarding);
      `core/tests/sseMessageSource.test.ts` (every `eventTypes` entry
      mapped to `{ type, data }`; no-op without a global `EventSource`);
      extend `core/tests/configure.test.ts` for the new fields and
      defaults.
- [x] Implement the push channel in `libs/api`: the `types.ts` contract
      (`ServerMessage`, `ServerMessageHandler`, `ServerMessageSource`,
      `CreateServerMessageSource`; `ApiConfig` gains `messagesPath`,
      `eventTypes`, `createMessageSource`); `core/sseMessageSource.ts`
      (the only SSE-aware module, with the no-op fallback outside a
      browser); `core/stream.ts` (`subscribeToServerMessages`, never
      referencing `EventSource` types); neutral defaults in
      `core/configure.ts` (`messagesPath: ''`, `eventTypes: ['message']`).
      Update the barrel (export the new function and the four types;
      remove `resolveApiUrl`) and prune its coverage from
      `buildUrl.test.ts`.
- [x] Write the featureFlags store suites first (red):
      `core/tests/applyFeatureFlags.test.ts` (a valid boolean map
      replaces the snapshot and notifies listeners; the empty object is
      valid; malformed JSON and non-boolean maps are ignored — the
      previous snapshot survives, nobody is notified) and rework
      `core/tests/flagsStore.test.ts` to the store semantics without
      connection assertions.
- [x] Reduce `libs/featureFlags` to a pure store: delete
      `core/connection.ts`, `core/configure.ts` and their stale suites
      and harness (`configure.test.ts`, `flagsStoreStream.test.ts`,
      `featureFlagsHarness.ts`); add the public
      `applyFeatureFlags(rawData: string)` to the core (the JSON parse
      and the boolean-map validation move here); `flagsStore.subscribe`
      becomes a plain listener registry; `types.ts` keeps only
      `FeatureFlags` and `FeatureFlagsListener`; the barrel exports
      `useFeatureFlag` and `applyFeatureFlags`.
- [x] Rework the published `useFeatureFlagHarness` keeping its public API
      (`setUpFeatureFlags`, `emit`, `resetFeatureFlagsHarness`): `emit`
      calls `applyFeatureFlags(JSON.stringify(flags))` inside `act()` —
      the ShowCard / ShowRowCard / ShowDetails suites stay untouched.
- [x] Wire the boot composition: add
      `SERVER_MESSAGE_TYPE = { FLAGS: 'flags' } as const` to
      `web/src/constants.ts`; `main.tsx` calls the single
      `configureApi({ baseUrl: import.meta.env.VITE_API_URL ?? '',
messagesPath: '/api/feature-flags/events', eventTypes:
[SERVER_MESSAGE_TYPE.FLAGS] })`; remove the `configureFeatureFlags`
      call and import.
- [x] Update the docs: `docs/libs.md` (the table rows for `api` and
      `featureFlags`, the naming/import examples, the core-ownership and
      ref-count bullets, the configuration-seam and dependency-direction
      sections, the Types-section transport example, the test/reset-seam
      names); `docs/architecture.md` (`libs/api`; the Task-rule module
      enumeration gains `core/stream.ts` and `core/sseMessageSource.ts`);
      `docs/coding-conventions.md` ("API layer": the stream ownership and
      the `resolveApiUrl` removal).

**Tests:**

- [x] `stream.test.ts`, `sseMessageSource.test.ts` and the extended
      `configure.test.ts` are green against the fake-source harness only —
      no real network, no global `EventSource` polyfill.
- [x] `applyFeatureFlags.test.ts`, the reworked `flagsStore.test.ts` and
      `useFeatureFlag.test.tsx` (through the reworked published harness)
      are green.
- [x] The ShowCard / ShowRowCard / ShowDetails suites pass with zero
      changes.
- [x] `npm run typecheck`, `npm run lint` and `npm run test` are green in
      both workspaces; `npm run test:e2e` passes (the flag specs exercise
      REST management only).

**When ready:**

The whole stream path is provable in tests: a fake source emits a `flags`
message -> `applyFeatureFlags` -> `useFeatureFlag` consumers re-render.
In the running app, live flag updates are briefly inert (nothing
subscribes yet — the PRD's accepted intermediate state between the
Phase 2 and Phase 3 commits); every suite is green. A repo-wide search
finds no `resolveApiUrl`, no `configureFeatureFlags` and no transport
code under `libs/featureFlags`.

**Acceptance Criteria:**

- [x] `subscribeToServerMessages(onMessage)` returns an unsubscribe; the
      first subscriber creates exactly one source via
      `createMessageSource` (`url = buildApiUrl(messagesPath)`, the
      configured `eventTypes`) and subscribes to it; the last
      unsubscribing listener closes the source; subscribing again opens a
      fresh source and connection.
- [x] With the default configuration (`messagesPath: ''`) a subscription
      creates no source and never throws.
- [x] The default SSE source delivers every type listed in `eventTypes`
      to `onMessage` as `{ type, data }` with the raw payload string;
      neither the source nor the stream parses payloads.
- [x] Without a global `EventSource` the default SSE source is a no-op
      and subscribing does not crash.
- [x] The transport seam is protocol-agnostic: replacing
      `createMessageSource` with a fake source exercises the whole stream
      path, and neither `stream.ts` nor any consumer references
      `EventSource` types.
- [x] `resolveApiUrl` is no longer exported and has no remaining
      consumer; `main.tsx` composes `messagesPath` and `eventTypes`
      through `configureApi`, and `web/src/constants.ts` exports
      `SERVER_MESSAGE_TYPE` with `FLAGS: 'flags'`.
- [x] The featureFlags lib contains no transport code and no configure
      module; its barrel exports `useFeatureFlag` and `applyFeatureFlags`
      only (plus the published adapter-test harness as the documented
      deep-import exception).
- [x] `applyFeatureFlags` replaces the snapshot and notifies listeners
      for a valid JSON boolean map (the empty object is valid); malformed
      JSON and non-boolean maps are ignored — the previous snapshot
      survives and no listener is notified.
- [x] `useFeatureFlag` behavior is unchanged: `false` before the first
      snapshot and for unknown names, the live boolean otherwise,
      re-render on every applied snapshot.

### Phase 3: The `ServerMessageListener` component

**Goal:** an app-level Listener restores the end-to-end message path:
mounted once in `App`, its Presenter subscribes to
`subscribeToServerMessages` and wires `sortMessages`, which routes each
message to its domain Task (`flags` -> `saveFeatureFlags` ->
`applyFeatureFlags`). Live flag updates work again exactly as PRD 013
shipped them.

**Affects:** frontend (`web/src/App/ServerMessageListener/`,
`web/src/App/App.tsx`, `docs/architecture.md`)

**Tasks:**

- [x] Write the Task suites first (red) in
      `App/ServerMessageListener/logic/tasks/tests/`:
      `sortMessages.test.ts` (a `flags` message routes to
      `saveFeatureFlags`; unknown types are ignored) and
      `saveFeatureFlags.test.ts` (passes `message.data` verbatim to
      `applyFeatureFlags` — mock the `~/libs/featureFlags` barrel).
- [x] Implement the Tasks: `sortMessages.ts` (a switch on `message.type`
      against `SERVER_MESSAGE_TYPE`) and `saveFeatureFlags.ts` (a thin
      delegation to `applyFeatureFlags`, no parsing or validation of its
      own).
- [x] Write the Presenter suite first (red):
      `App/ServerMessageListener/tests/useServerMessageListener.test.tsx`
      using the api configuration seam with the fake message source —
      mount opens the connection; a `flags` message updates the store
      snapshot and re-renders a `useFeatureFlag` consumer; unmount closes
      the connection; a StrictMode double mount leaves exactly one open
      connection; the component renders nothing.
- [x] Implement the component: `ServerMessageListener.tsx` (the View
      calls the Presenter and returns `null`; no CSS Module), `index.ts`
      (the barrel exporting the View only) and
      `logic/useServerMessageListener.ts`
      (`useEffect(() => subscribeToServerMessages(sortMessages), [])`;
      exposes nothing to the View).
- [x] Mount `<ServerMessageListener />` in `App.tsx` next to
      `<Toaster />`; keep the App suites green (their partial `~/libs/api`
      mocks leave the real subscription in place, which stays a no-op
      with the default empty `messagesPath`).
- [x] Add the Listener-pattern note to `docs/architecture.md`: a
      component that renders `null`, whose Presenter subscribes to the
      api lib's message stream — a subscription, not data fetching — and
      routes messages to Tasks.
- [x] Final verification: `npm run typecheck`, `npm run lint`,
      `npm run test` in both workspaces and `npm run test:e2e`; the
      manual dev check (`npm run server` + `npm run dev`): toggle a flag
      on `/admin-panel` and watch the show cards on an open HomePage in
      another tab update without a reload.

**Tests:**

- [x] `sortMessages.test.ts` and `saveFeatureFlags.test.ts` are green.
- [x] `useServerMessageListener.test.tsx` is green (open/close lifecycle,
      StrictMode single connection, live re-render through
      `useFeatureFlag`, renders nothing).
- [x] The App-level suites pass with the Listener mounted; the full
      suite, typecheck, lint and the E2E regression are green.

**When ready:**

The PRD's first user scenario holds in the running app: a flag mutation
on the backend reaches every rendered card through api stream ->
`ServerMessageListener` -> `sortMessages` -> `saveFeatureFlags` ->
featureFlags store, without a reload. No file under `docs/` references
`apiClient` or `resolveApiUrl`. The three phases are committable in
order (the user commits).

**Acceptance Criteria:**

- [x] `App/ServerMessageListener` renders `null`, has no CSS Module, is
      exported through its `index.ts` barrel and is mounted in `App.tsx`.
- [x] Its Presenter subscribes on mount and unsubscribes on unmount; a
      StrictMode double mount leaves exactly one open connection.
- [x] `sortMessages` routes a `flags` message to `saveFeatureFlags` and
      ignores unknown message types; `saveFeatureFlags` passes
      `message.data` to `applyFeatureFlags`.
- [x] All PRD 014 suites exist and pass: api `stream.test.ts`,
      `sseMessageSource.test.ts`, the extended `configure.test.ts`
      (Phase 2); featureFlags `applyFeatureFlags.test.ts`, the reworked
      `flagsStore.test.ts` (Phase 2); the listener's
      `sortMessages.test.ts`, `saveFeatureFlags.test.ts` and
      `useServerMessageListener.test.tsx` (Phase 3).
- [x] The ShowCard / ShowRowCard / ShowDetails suites pass without
      changes, driven by the unchanged published `useFeatureFlagHarness`
      API.
- [x] `docs/libs.md`, `docs/architecture.md` and
      `docs/coding-conventions.md` describe the `api` lib (requests +
      push stream), the reduced featureFlags store and the Listener
      component pattern; no file under `docs/` references `apiClient` or
      `resolveApiUrl`.
- [x] `npm run typecheck`, `npm run lint` and `npm run test` pass in both
      workspaces, and `npm run test:e2e` passes unchanged.
- [x] Manual verification in dev: a flag toggled on `/admin-panel`
      visibly updates the show cards on an open HomePage in another tab
      without reloading it.

## PRD coverage map

| PRD acceptance criterion                                 | Phase                 |
| -------------------------------------------------------- | --------------------- |
| Step 0: folder renamed, no `apiClient` references        | Phase 1               |
| Step 0: barrel exports + `baseUrl` behavior unchanged    | Phase 1               |
| Step 0: suites pass with rename-only changes             | Phase 1               |
| Step 1: ref-counted source lifecycle                     | Phase 2               |
| Step 1: inert default (`messagesPath: ''`)               | Phase 2               |
| Step 1: SSE source forwards `eventTypes` raw             | Phase 2               |
| Step 1: no-op source without global `EventSource`        | Phase 2               |
| Step 1: protocol-agnostic seam                           | Phase 2               |
| Step 1: `resolveApiUrl` gone, boot composition, constant | Phase 2               |
| Step 1: featureFlags pure-store barrel                   | Phase 2               |
| Step 1: `applyFeatureFlags` semantics                    | Phase 2               |
| Step 1: `useFeatureFlag` unchanged                       | Phase 2               |
| Step 2: Listener renders `null`, mounted in `App`        | Phase 3               |
| Step 2: Presenter lifecycle + StrictMode                 | Phase 3               |
| Step 2: `sortMessages` routing                           | Phase 3               |
| Step 2: all new suites pass                              | Phases 2–3            |
| Step 2: card suites unchanged                            | Phase 2               |
| Whole: docs updated, no stale references                 | Phases 1–3 (gate: 3)  |
| Whole: typecheck / lint / test / E2E green               | Every phase (gate: 3) |
| Whole: manual two-tab dev verification                   | Phase 3               |
