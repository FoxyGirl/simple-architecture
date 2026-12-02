# Plan: Live Feature Flags via SSE

**PRD:** features/013-prd-live-feature-flags-via-sse.md

**Date:** 2026-12-02

> The flag CRUD API is already implemented (PRD 011) and managed through the
> AdminPage (PRD 012): every successful mutation answers 200 with the updated
> full flag object, served from the in-memory `routes/feature-flags/storage.ts`.
> The web cards still read baked-in constants (`web/src/constants.ts`), and the
> Redux `featureFlags` entity feeds only the AdminPage. Phase 1 adds the
> backend SSE broadcast (the tracer bullet — a working stream end to end,
> verifiable with curl); Phases 2–3 build the `featureFlags` library
> (`core` + `useFeatureFlag` adapter) per the `libs/` pattern of
> `windowSizeManger`; Phase 4 rewires the show cards from constants to live
> flags. E2E coverage is out of scope per the PRD.

## Implementation Phases

### Phase 1: Backend SSE stream and broadcast (tracer bullet)

**Goal:** `GET /api/feature-flags/events` is a public SSE endpoint that sends
the full flag snapshot on connect, pushes a `flags` event to every connected
client after each successful POST/PATCH/DELETE, keeps idle connections alive
with a heartbeat, and deregisters clients on disconnect. Existing endpoint
contracts are unchanged.

**Affects:** backend (`server/routes/feature-flags/`)

**Tasks:**

- [x] Write the suites first (red): `server/routes/feature-flags/tests/stream.test.ts`
      (unit — fake `req`/`res` stubs: headers + snapshot frame on connect,
      `broadcastFlags` fan-out, deregistration via the `close` handler,
      `countStreamClients` seam) and `server/tests/app.featureFlagsSse.test.ts`
      (integration — real `listen(0)`, raw `fetch` stream reading: snapshot
      equals `getAllFlags()`, a session-authenticated `PATCH` delivers the
      updated object to the open stream, failed mutations broadcast nothing,
      `/events` is not swallowed by `/:name` — no 404 `Unknown feature flag
"events"`).
- [x] Create `server/routes/feature-flags/stream.ts` (route-private): a
      module-scope `Set<Response>` client registry; the `streamFeatureFlags`
      handler (`text/event-stream` + `no-cache` + `keep-alive` headers,
      `flushHeaders()`, immediate `event: flags` / `data: <getAllFlags() JSON>`
      frame, `res.on('close')` / `'error'` deregistration); `broadcastFlags()` writing the
      current full object to every client; a ~30 s `: ping` heartbeat comment
      started with the first client and `unref()`-ed so it never holds the
      process open; `countStreamClients()` as the test seam. Keep the file
      under the 120-line limit.
- [x] Wire `featureFlags.ts`: register `GET /feature-flags/events` **before**
      `GET /feature-flags/:name`; call `broadcastFlags()` after each successful
      `addFlag` / `setFlag` / `removeFlag` (before the existing JSON response —
      mutation responses stay byte-identical); extend the route doc comment
      with the PRD 013 behavior.
- [x] Keep `stream.ts` out of the folder barrel: `routes/feature-flags/index.ts`
      stays as is (router + storage seams); app-level suites drive the stream
      through the exported app only.

**Tests:**

- [x] `stream.test.ts` unit suite green (snapshot frame format, fan-out to
      multiple clients, close-deregistration, heartbeat timer unref-ed).
- [x] `app.featureFlagsSse.test.ts` green: snapshot on connect; event after an
      authenticated PATCH from a second request; POST and DELETE broadcast too;
      4xx mutations broadcast nothing; every client and the server are closed
      between cases, and the colocated unit suite asserts `countStreamClients()`
      returns to 0 after the last disconnect.
- [x] All pre-existing server suites (`app.featureFlags*.test.ts` and friends)
      pass unchanged; `npm run test` green in the server workspace.

**When ready:**

`npm run server` + `curl -N http://localhost:3001/api/feature-flags/events`
prints the seeded snapshot frame immediately; a `PATCH` from another terminal
(with a session cookie) pushes the updated frame into the open curl stream;
the PRD 011 JSON contracts are untouched.

**Acceptance Criteria:**

- [x] `GET /api/feature-flags/events` answers `Content-Type: text/event-stream`
      with no session required, stays open and immediately delivers a named
      `flags` event whose JSON data equals `getAllFlags()`.
- [x] After a successful `POST`/`PATCH`/`DELETE` every connected client receives
      a `flags` event with the updated full object; failed mutations
      (400/401/403/404/409) broadcast nothing.
- [x] A disconnected client is deregistered: later broadcasts neither reach nor
      error on it.
- [x] Idle connections receive periodic heartbeat comments; the heartbeat timer
      does not keep the process alive.
- [x] `/feature-flags/events` never resolves through the `:name` route.

### Phase 2: `featureFlags` library core (SSE snapshot store)

**Goal:** `web/src/libs/featureFlags/core/` is a framework-agnostic (no React,
no Redux, no `~/store` imports) live flag store: one shared ref-counted
`EventSource` connection, a replaceable snapshot fed by `flags` events, and an
injectable transport seam so tests never touch the network.

**Affects:** frontend (`web/src/libs/featureFlags/`, one composition line in
`web/src/main.tsx`)

**Tasks:**

- [x] Write the core suites first (red) in `core/tests/` with a fake-EventSource
      harness (`featureFlagsHarness.ts`, per the `*Harness.ts` convention):
      snapshot delivery + listener notification; single shared connection —
      first subscriber opens, last unsubscribe closes; a fresh stream delivery
      after a reconnect replaces the snapshot; malformed JSON payloads keep
      the previous snapshot and notify nobody; `configureFeatureFlags` /
      `resetFeatureFlags` seam behavior; graceful degradation when no global
      `EventSource` exists (no crash, snapshot stays `null`).
- [x] Create `web/src/libs/featureFlags/types.ts`: `FeatureFlags`
      (`Record<string, boolean>`), the listener type, the minimal
      `FeatureFlagEventSource` shape (`addEventListener` for the named `flags`
      event carrying `{ data: string }`, `close`), `CreateEventSource` and the
      config type — `type` aliases only.
- [x] Create `core/configure.ts`: module config with the default same-origin
      URL `/api/feature-flags/events` and the default `createEventSource`
      factory (guards `typeof EventSource === 'undefined'` → no-op source);
      `configureFeatureFlags({ url?, createEventSource? })` and
      `resetFeatureFlags()` (the `configureBreakpoints`/`resetBreakpoints`
      seam pattern).
- [x] Create `core/connection.ts`: opens the configured source, listens for the
      named `flags` event, `JSON.parse` behind a validity guard (plain object
      of booleans — anything else is ignored), replaces the snapshot and
      notifies listeners; `close()` tears the source down; reconnection itself
      is delegated to the browser `EventSource` (the snapshot on reconnect
      self-heals).
- [x] Create `core/flagsStore.ts`: module snapshot (`null` until the first
      event), `getFlagsSnapshot()` / `getFlag(name)` readers, and the
      ref-counted `subscribe(listener)` that opens the connection for the
      first listener and closes it when the last unsubscribes (the
      `windowSizeManger/core/subscribe.ts` seam).
- [x] Wire the app base URL once at the composition point: `main.tsx` calls
      `configureFeatureFlags({ url: buildApiUrl('/api/feature-flags/events') })`
      so a custom `VITE_API_URL` is honored without the core importing app
      code.

**Tests:**

- [x] All `core/tests/` suites green against the harness only — no real
      `EventSource`, no network, no globals left stubbed after a suite.
- [x] `npm run test` green in the web workspace (the core is not yet consumed
      by any component, so all existing suites stay untouched).

**When ready:**

A headless script (or suite) can `subscribe`, receive the snapshot from a fake
source, see `getFlag` update on a second event, and observe the connection
close after the last unsubscribe — with zero React and zero Redux involved.

**Acceptance Criteria:**

- [x] `core/` has no React, Redux or `~/store` imports; the layout is
      `core/` + `types.ts` with tests colocated in `core/tests/`.
- [x] One shared connection: opened by the first subscriber, closed by the last
      unsubscribe; a reconnect replaces the snapshot from the fresh server
      snapshot.
- [x] A malformed event payload leaves the previous snapshot intact and notifies
      no listener.
- [x] URL and `EventSource` factory are overridable through the configuration
      seam; a reset helper restores the defaults; a missing global
      `EventSource` degrades to a no-op connection instead of throwing.

### Phase 3: `useFeatureFlag` adapter and library barrel

**Goal:** `useFeatureFlag(featureName): boolean` — built on `useSyncExternalStore`
over the core — is published through the library barrel, returning `false`
before the first snapshot and for unknown names, and re-rendering consumers
live on every stream event.

**Affects:** frontend (`web/src/libs/featureFlags/`)

**Tasks:**

- [ ] Write the adapter suite first (red) in `adapters/tests/useFeatureFlag.test.tsx`
      (`renderHook` + the Phase 2 harness): `false` before any snapshot; the
      snapshot value after delivery; a live value change on a new `flags`
      event without a remount; `false` for a name absent from the snapshot;
      two hooks with different names share one connection.
- [ ] Implement `adapters/useFeatureFlag.ts`: `useSyncExternalStore` with a
      name-stable `subscribe` callback (`useCallback` on the core's
      ref-counted `subscribe`), `getSnapshot: () => getFlag(name) ?? false`
      and `getServerSnapshot: () => false` (the `useMatches` pattern).
- [ ] Extend the existing `index.ts` barrel (created in Phase 2): add
      `useFeatureFlag` to the re-exports — the barrel still contains
      re-exports only (`configureFeatureFlags` / `resetFeatureFlags` are
      already there); consumers import from `~/libs/featureFlags`, never from
      a file inside it.

**Tests:**

- [ ] `adapters/tests/useFeatureFlag.test.tsx` green; the whole web suite green
      (`npm run test`), `npm run typecheck` and `npm run lint` pass.

**When ready:**

A scratch component (in a test) calling `useFeatureFlag('isNeonCardsEnabled')`
renders `false`, flips to the streamed value when the harness delivers a
snapshot, and flips again on the next event — no remount, no reload.

**Acceptance Criteria:**

- [ ] `useFeatureFlag(name)` returns `false` before the first snapshot and for
      an unknown name; otherwise the snapshot's boolean; a new `flags` event
      updates the returned value and re-renders consumers.
- [ ] The whole web test suite runs without a real network or a global
      `EventSource` (harness/seam only).
- [ ] `useFeatureFlag` is the only adapter shipped; the barrel contains
      re-exports only.

### Phase 4: Live flag wiring in the show cards

**Goal:** The two flag-gated features read live values through the library:
neon card styling and the show-details dialog update in rendered components
without a remount or reload; the hardcoded constants are gone; the AdminPage
and its Redux flows stay untouched.

**Affects:** frontend (`web/src/pages/components/`, `web/src/constants.ts`,
`web/src/test/setup.ts` if a shared EventSource stub is needed for legacy
suites)

**Tasks:**

- [ ] Migrate the flag-driven card suites first (red): rewrite
      `ShowCardNeonDisabled`, `ShowRowCardNeonDisabled` and
      `ShowDetailsDisabled` to drive the library through the harness
      (`configureFeatureFlags` + fake source) instead of `vi.mock('~/constants')`,
      and add the live-toggle assertion: a new `flags` event flips the neon
      classes / details availability in an already-rendered component without
      a remount. Audit the sibling suites (`ShowCard.test.tsx`,
      `ShowRowCard.test.tsx`, `ShowDetails.test.tsx`, `ShowDetailsWebChannel.test.tsx`,
      list/page flows) for neon-presence expectations and give them the
      flag-on harness where they assert neon classes.
- [ ] Rework the `NeonCards` gateway: replace the module-scope constants with a
      pure `getNeonClasses(isEnabled: boolean)` returning
      `{ neonCard, neonRow, neonTitle }` (empty strings when off); update its
      `index.ts`; the folder remains the whole feature gateway.
- [ ] Add `ShowCard/logic/useShowCard.ts`: reads
      `useFeatureFlag('isNeonCardsEnabled')`, exposes the prepared neon class
      names (minimal interface — only what the View mixes into `clsx`); the
      View calls the presenter and stops importing `NeonCards` directly.
- [ ] Add `ShowRowCard/logic/useShowRowCard.ts` with the same contract for
      `neonRow` / `neonTitle`; update the View.
- [ ] Move the details flag into the existing presenter: `useShowDetails` reads
      `useFeatureFlag('isShowDetailsEnabled')` and exposes a prepared
      `isEnabled`; `ShowDetails.tsx` early-returns on that flag and drops the
      `~/constants` import.
- [ ] Delete `isShowDetailsEnabled` and `isNeonCardsEnabled` from
      `web/src/constants.ts`; repo-wide search finds no remaining web imports
      (only the backend seed, suites of the new behavior and docs may mention
      the names).
- [ ] Final verification: `npm run typecheck`, `npm run lint`, `npm run test`
      green in both workspaces; AdminPage suites pass unchanged; manual dev
      check — `npm run server` + `npm run dev`, toggle a flag on
      `/admin-panel` and watch the cards on an open HomePage in a second tab
      update without a reload.

**Tests:**

- [ ] The three migrated suites assert both static rendering (flag on/off) and
      the live update through a stream event, driven solely by the library
      harness.
- [ ] Every suite that renders `ShowCard` / `ShowRowCard` / `ShowDetails` passes
      without a real `EventSource` (harness where flags matter, graceful
      no-op default elsewhere).
- [ ] The full web + server suites, typecheck and lint pass.

**When ready:**

No web source file imports the deleted constants; the neon classes and the
details trigger follow the streamed flag values live; the AdminPage still
manages flags through its Redux Tasks exactly as before.

**Acceptance Criteria:**

- [ ] With `isNeonCardsEnabled` toggled through the stream, rendered
      `ShowCard` / `ShowRowCard` neon classes appear/disappear without a page
      remount; with `isShowDetailsEnabled` toggled, the details trigger and
      dialogs become unavailable/available live.
- [ ] Flag reading happens in the components' Presenters
      (`useShowCard`, `useShowRowCard`, `useShowDetails`), never in the Views.
- [ ] `web/src/constants.ts` no longer exports `isNeonCardsEnabled` or
      `isShowDetailsEnabled`, and no web source file imports them.
- [ ] The Redux `featureFlags` entity, the AdminPage and its Task suites are
      unchanged and green.
- [ ] `npm run typecheck`, `npm run lint` and `npm run test` pass in both
      workspaces; the manual two-tab dev verification shows a flag toggle
      updating the cards without a reload.

## PRD coverage map

| PRD acceptance criterion                       | Phase   |
| ---------------------------------------------- | ------- |
| Events endpoint: headers, no session, snapshot | Phase 1 |
| Broadcast after successful mutations           | Phase 1 |
| No broadcast on failed mutations               | Phase 1 |
| Deregistration on client disconnect            | Phase 1 |
| Heartbeat, non-blocking timer                  | Phase 1 |
| Route order (`/events` before `/:name`)        | Phase 1 |
| Library layout, core purity                    | Phase 2 |
| Shared ref-counted connection, reconnect heal  | Phase 2 |
| Malformed payload tolerance                    | Phase 2 |
| Configuration seam, network-free tests         | Phase 2 |
| `useFeatureFlag` semantics (default `false`)   | Phase 3 |
| Barrel-only consumption, single adapter        | Phase 3 |
| Live card updates via Presenters               | Phase 4 |
| Constants removed, no imports remain           | Phase 4 |
| AdminPage / Redux entity unchanged             | Phase 4 |
| Suites + typecheck + lint green                | Phase 4 |
| Manual two-tab dev verification                | Phase 4 |
