# PRD: Live Feature Flags via SSE

**Date**: 2026-12-02
**Status**: Draft

## Purpose

Users need the app's feature-flag-driven UI to react to backend flag changes
in real time: when a flag value changes on the server (PRD 011 API, managed
through the AdminPage of PRD 012), the show cards of every connected client
must update automatically, without a page reload. A new `featureFlags`
library in `web/src/libs/` — a framework-agnostic `core` plus adapters,
following the existing `keyboardManager` / `windowSizeManger` pattern —
exposes the `useFeatureFlag(featureName)` hook, fed by a Server-Sent Events
(SSE) stream from the backend.

## User Scenarios

- User has the app open with show cards rendered -> an admin (or any
  signed-in user via `PATCH`) toggles `isNeonCardsEnabled` on the backend ->
  the neon styling of every rendered card appears/disappears in every
  connected client within moments, without a reload.
- User has the app open with a show card -> `isShowDetailsEnabled` is turned
  off on the backend -> the details interaction stops opening the details
  dialog for every connected client without a reload; turning it back on
  restores it.
- User opens any page that renders show cards -> the client connects to the
  flag stream and receives the current full flag snapshot immediately, so the
  cards render with the live server-side values, not baked-in constants.
- User's network connection drops and recovers -> the stream reconnects
  automatically and the fresh snapshot on reconnect restores the correct
  flag values without user action.
- Admin creates, toggles or deletes a flag on the AdminPage -> the mutation
  responses keep working exactly as before (full flag object), and every
  other connected client receives the updated flag state through the stream.
- A component asks for a flag name that does not exist on the backend, or
  asks before the first snapshot arrived -> it receives `false` (the feature
  stays hidden until the backend confirms it is enabled).

## In scope

- A new SSE endpoint `GET /api/feature-flags/events` in the existing
  `server/routes/feature-flags/` route folder:
  - public (no session cookie required — same access level as the existing
    flag reads);
  - answers `text/event-stream` with `Cache-Control: no-cache` and keeps the
    connection open;
  - on connect, immediately sends the current full flag object as a named
    `flags` event (JSON payload) — the snapshot that lets a client sync
    without a separate `GET /api/feature-flags` request;
  - a periodic heartbeat comment (~30 s, timer `unref`-ed so it never keeps
    the process alive) to keep idle connections through proxies;
  - the client is deregistered when its request closes.
- Broadcast on mutation: after every successful `POST`, `PATCH` and `DELETE`
  on `/api/feature-flags`, the server pushes the updated full flag object as
  a `flags` event to every connected SSE client, in addition to the existing
  JSON mutation response (which stays unchanged).
- Route registration order: `/feature-flags/events` MUST be matched before
  the existing `GET /feature-flags/:name`, so `events` is never parsed as a
  flag name.
- A new library `web/src/libs/featureFlags/` mirroring the established libs
  layout (`core/`, `adapters/`, `types.ts`, `index.ts` barrel):
  - `core/` is framework-agnostic — no React, no Redux, no imports from the
    app's `store/` — and owns:
    - the flag snapshot (the last full object received from the stream);
    - a ref-counted `subscribe`: the first subscriber opens the single
      shared `EventSource` connection, the last unsubscribing listener
      closes it (the `windowSizeManger/core/subscribe.ts` seam pattern);
    - the SSE connection lifecycle: listens for the named `flags` event,
      parses the JSON payload, replaces the snapshot and notifies listeners;
      reconnection is delegated to the browser's `EventSource` (the snapshot
      on reconnect self-heals the state; `Last-Event-ID` resumption is not
      needed because every event carries the full state);
    - a configuration seam (`url` override and an injectable
      `createEventSource` factory) plus a reset helper, so tests — and
      non-browser environments where `EventSource` is absent — never touch
      the network; the default URL is the same-origin
      `/api/feature-flags/events`, consistent with the `api/config.ts` base
      URL behavior.
  - `adapters/useFeatureFlag.ts`: `useFeatureFlag(featureName: string):
boolean`, built on `useSyncExternalStore` over the core snapshot;
    returns the flag's current boolean, and `false` for an unknown name or
    before the first snapshot. It is the only adapter in this iteration.
  - the `index.ts` barrel exports the adapter and the configuration/reset
    seam, following the libs barrel convention.
- UI wiring — replacing the hardcoded client constants with live flags:
  - `pages/components/NeonCards`: the module-level gateway constants become a
    pure function of the flag value (e.g. `getNeonClasses(isEnabled)`
    returning `{ neonCard, neonRow, neonTitle }`); the folder remains the
    whole feature gateway.
  - `ShowCard` and `ShowRowCard` gain Presenters (`logic/useShowCard.ts`,
    `logic/useShowRowCard.ts`) that call `useFeatureFlag('isNeonCardsEnabled')`
    and hand the View prepared class names — the Views do not call the flag
    hook themselves, per the View/Presenter rules.
  - `ShowCard/ShowDetails`: the existing `logic/useShowDetails.ts` reads
    `useFeatureFlag('isShowDetailsEnabled')`; the View stops importing the
    constant.
  - `isNeonCardsEnabled` and `isShowDetailsEnabled` are removed from
    `web/src/constants.ts`; no client-side fallback values remain — the
    backend is the single source for flag values.
  - Existing card tests that mock `~/constants`
    (`ShowCardNeonDisabled`, `ShowRowCardNeonDisabled`,
    `ShowDetailsDisabled`) are rewritten to drive the library through its
    configuration seam (fake `EventSource` harness, per the `*Harness.ts`
    convention).
- The Redux `store/featureFlags` entity and the AdminPage flows (PRD 012)
  stay as they are: the entity remains the AdminPage's management state fed
  by its Tasks; the library core is an independent live-read channel for UI
  consumers. Both are fed by the same backend.
- Automated tests per the repository conventions (test-first, red -> green):
  - server: a colocated `routes/feature-flags/tests/stream.test.ts` unit
    suite for the client registry / broadcast, and an app-level
    `server/tests/app.featureFlagsSse.test.ts` suite that boots the exported
    app on a real port and reads the raw stream: snapshot on connect, a
    `flags` event after a mutation from another request, deregistration on
    client close;
  - web: `core/tests/` suites (snapshot delivery, notify, ref-counted
    open/close, reconnect snapshot, configuration seam) and
    `adapters/tests/useFeatureFlag.test.tsx` (default `false`, value after
    snapshot, live update, unknown name) using a fake `EventSource` harness;
  - the updated card suites listed above.

## Out of scope

- Playwright E2E coverage of the live-update flow (deferred to a separate
  iteration; unit/integration coverage only, per the agreed scope).
- Any change to the existing PRD 011 endpoints' contracts, access model or
  responses — the SSE endpoint is purely additive.
- Any change to the AdminPage, its Tasks, or the Redux `featureFlags`
  entity — the AdminPage neither consumes the stream nor is refactored onto
  the library in this iteration.
- Additional adapters (e.g. a whole-map `useFeatureFlags()` hook or vanilla
  non-React bindings) — none has a concrete consumer yet; only
  `useFeatureFlag` ships.
- Flag persistence (database/file), multi-instance fan-out (the in-memory
  storage and the broadcast are single-process), change history/audit,
  user targeting, per-user flag values.
- Authentication or authorization of the SSE endpoint beyond the existing
  public-read level; CORS changes (the endpoint rides the existing `/api`
  setup and the Vite dev proxy).
- `Last-Event-ID` / event-id resumption and partial (single-flag) events —
  every event carries the full flag object.
- UI affordances for stream status (connection indicators, offline toasts,
  retry buttons).
- Driving any other app behavior from server flags in this iteration — only
  the two existing flag-gated features (neon cards, show details) are wired.

## Technical limitations

- Flags live only in server process memory and reset to the seeded state on
  restart (PRD 011); connected clients re-sync through the snapshot on
  reconnect, but a server restart still resets values for everyone. The
  broadcast reaches clients of the same process only.
- Express + SSE: the response must not be compressed or buffered; the server
  currently uses no compression middleware, and the Vite dev proxy forwards
  `/api` without buffering SSE, so no proxy or middleware changes are
  expected — this must be verified, not assumed, when the endpoint lands.
- `EventSource` sends no custom headers and no request body; the endpoint is
  public, so the cookie-less, GET-only constraint is acceptable. Browsers
  cap concurrent HTTP/1.1 connections per origin (~6); the single shared
  ref-counted connection of the library core keeps the app at one SSE
  connection per tab.
- jsdom has no `EventSource`, and the repository's web test mocks intercept
  `fetch` only (`web/src/test/api-mock.ts`) — the core's injectable
  `createEventSource` factory is the mandatory test seam; suites must not
  rely on a global polyfill.
- Reading an SSE stream in server tests is not supported by the existing
  supertest JSON flow: the app-level suite must boot a real listener and
  consume the raw stream (with timeouts that fail loudly instead of
  hanging), and must close every client and the server between cases so the
  module-level client registry never leaks across suites.
- The route-order constraint is real: with `GET /feature-flags/:name`
  already registered, an `/feature-flags/events` route declared after it
  would 404 as an unknown flag name.
- The `flags` event payload is the full flag object as JSON; the core must
  tolerate malformed payloads (parse failures are ignored — the previous
  snapshot stays) without notifying listeners or crashing.
- Per the architecture docs, Views MUST NOT call application-state hooks:
  `ShowCard` / `ShowRowCard` currently have no Presenters, so this feature
  necessarily adds `logic/` folders to them; `NeonCards`' gateway can no
  longer be module-scope state because module constants are evaluated once
  at import and cannot re-render.
- Removing the constants from `web/src/constants.ts` breaks every existing
  consumer and test that imports or mocks them — all of them are enumerated
  in scope and must be migrated in the same change; a repo-wide search for
  `isNeonCardsEnabled` / `isShowDetailsEnabled` after the migration must
  find only backend seeds, tests of the new behavior, and documentation.
- Repository workflow constraints: TypeScript strict mode with
  `noUncheckedIndexedAccess`, `type` aliases instead of `interface`,
  extensionless imports with the `~` (web) and `@server` (server) aliases,
  barrels that re-export only, test-first (red -> green), and
  `npm run typecheck` / `npm run lint` / `npm run test` passing before
  completion.

## Acceptance Criteria

- [ ] `GET /api/feature-flags/events` answers with the `text/event-stream`
      content type, requires no session, keeps the connection open and
      immediately delivers a named `flags` event whose JSON data equals the
      current full flag object (`getAllFlags()`).
- [ ] After a successful `POST`, `PATCH` or `DELETE` on `/api/feature-flags`,
      every connected SSE client receives a `flags` event with the updated
      full flag object; the existing JSON mutation responses are unchanged.
- [ ] A failed mutation (400/401/403/404/409) broadcasts nothing.
- [ ] When an SSE client disconnects, the server deregisters it: subsequent
      broadcasts neither reach nor error on the closed connection (verifiable
      through the stream suite's registry assertions).
- [ ] An idle SSE connection receives periodic heartbeat comments (~30 s);
      the heartbeat timer does not keep the server process alive.
- [ ] `GET /api/feature-flags/events` is matched by the SSE handler, not by
      the `:name` route (no 404 `Unknown feature flag "events"`).
- [ ] `web/src/libs/featureFlags/` exists with the `core/` + `adapters/` +
      `types.ts` + `index.ts` layout; the `core/` has no React, Redux or
      `~/store` imports; consumers import from the directory barrel.
- [ ] `useFeatureFlag(name)` returns `false` before the first snapshot and
      for a name absent from the snapshot; returns the snapshot's boolean
      otherwise; a new `flags` event updates the returned value and
      re-renders consumers without a remount or page reload.
- [ ] The core opens exactly one shared connection when the first listener
      subscribes and closes it when the last unsubscribes; a reconnect
      replaces the snapshot from the fresh server snapshot; a malformed
      event payload leaves the previous snapshot intact and notifies no
      listener.
- [ ] The stream URL and the `EventSource` factory are overridable through
      the library's configuration seam, and a reset helper restores the
      defaults — the whole web test suite runs without a real network or a
      global `EventSource`.
- [ ] With `isNeonCardsEnabled` toggled through the stream, the neon classes
      of rendered `ShowCard` and `ShowRowCard` components appear/disappear
      without a remount of the page; with `isShowDetailsEnabled` toggled,
      the `ShowDetails` dialog becomes unavailable/available live. The flag
      reading happens in the components' Presenters, not in the Views.
- [ ] `web/src/constants.ts` no longer exports `isNeonCardsEnabled` or
      `isShowDetailsEnabled`, and no web source file imports them.
- [ ] The AdminPage suites and behavior are unchanged (the Redux
      `featureFlags` entity and its Tasks still pass untouched).
- [ ] New/updated automated suites exist and pass: server
      `routes/feature-flags/tests/stream.test.ts`,
      `server/tests/app.featureFlagsSse.test.ts`, library `core/tests/` and
      `adapters/tests/`, and the migrated card suites
      (`ShowCardNeonDisabled`, `ShowRowCardNeonDisabled`,
      `ShowDetailsDisabled`); `npm run typecheck`, `npm run lint` and
      `npm run test` pass in both workspaces.
- [ ] Manual verification in dev: with `npm run server` + `npm run dev`, a
      flag toggled on `/admin-panel` visibly updates the show cards on an
      open HomePage in another tab without reloading it.
