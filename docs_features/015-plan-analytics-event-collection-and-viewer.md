# Plan: Analytics Event Collection and Analytics Viewer Page

**PRD:** docs_features/015-prd-analytics-event-collection-and-viewer.md

**Date:** 2026-12-11

> The app has no analytics today: identity is email-only
> (`server/auth/session.ts`), request transport lives in `libs/api` and
> endpoint composition happens inside Tasks. This feature adds a public
> batch-ingest endpoint plus admin-viewer read endpoints on the backend
> (in-memory storage, the favorites pattern), a write-only
> queue/batching transport lib (`web/src/libs/analytics`), an app-level
> event domain (`web/src/analytics/`: catalog, visitor id, attribution
> stamped at track time), tracking call sites across every page, the
> `Analytics Page` screen on the pen.dev canvas and the `/analytics`
> master-detail page (user list + Anonymous group + day-grouped
> Timeline) visible only to emails containing `admin` (any case). The
> nine phases map onto the PRD steps: Phase 1 = Step 0 (backend),
> Phase 2 = Step 1 (backend), Phase 3 = Step 2, Phase 4 = Step 3,
> Phase 5 = Step 4, Phase 6 = Step 5 (design), Phase 7 = Step 6,
> Phase 8 = Step 7, Phase 9 = Step 8 (E2E + docs + final gate).
> Phase 1 is the tracer bullet — the smallest behavior-preserving
> backend move that unblocks the shared guard for the analytics routes;
> every phase leaves the app fully working and every suite green, and
> the phases are independently committable (the user commits). Per
> AGENTS.md each phase is implemented test-first (red -> green); the new
> E2E spec is only feasible once the whole stack exists, so it lands in
> Phase 9 while the existing Playwright suite runs as the regression
> gate of every earlier phase.

## Implementation Phases

### Phase 1: Extract the auth guards into `server/auth/` (behavior-preserving)

**Goal:** `requireSession`, `requireAdmin`, `isAdminEmail` and
`readAdminEmails` live in the shared `server/auth/` module so the
analytics routes (Phase 2) can reuse them; feature-flags behavior is
byte-identical (401 without a session, 403 for a non-admin on flag
POST/DELETE, PATCH open to any signed-in user).

**Affects:** backend (`server/auth/`, `server/routes/feature-flags/`)

**Tasks:**

- [x] Create `server/auth/guards.ts`: move `readAdminEmails`,
      `isAdminEmail`, `requireSession` and `requireAdmin` verbatim from
      `server/routes/feature-flags/admin.ts` (imports resolve inside
      `server/auth/` directly), and export them from the
      `server/auth/index.ts` barrel.
- [x] Delete `server/routes/feature-flags/admin.ts`; switch
      `routes/feature-flags/featureFlags.ts` to importing
      `requireAdmin`/`requireSession` from `@server/auth`.
- [x] Move `routes/feature-flags/tests/admin.test.ts` to
      `server/auth/tests/guards.test.ts` (import from `../guards`),
      keeping every assertion unchanged; add the barrel to the suite's
      import surface where the repo pattern requires it.
- [x] Run the full backend gate: `npm run typecheck`, `npm run lint`,
      `npm run test` (the app-level `app.featureFlags*.test.ts` suites
      must pass with zero assertion changes).

**Tests:**

- [x] `server/auth/tests/guards.test.ts` is green: allowlist parsing
      (unset/empty/parsed/normalized), `isAdminEmail` case-insensitivity,
      guard behavior identical to the deleted suite.
- [x] All pre-existing server suites pass unchanged
      (`routes/feature-flags/tests/`, `server/tests/app.*.test.ts`).

**When ready:**

No file under `server/routes/` defines auth guards; feature-flags routes
import them from `@server/auth`; the whole backend suite, typecheck and
lint are green; the phase is committable on its own with no behavior
change.

**Acceptance Criteria:**

- [x] `requireSession` and `requireAdmin` are exported from
      `server/auth/`; `routes/feature-flags` uses them via `@server/auth`;
      all existing feature-flags suites pass with no behavior assertion
      changes (401/403/200 as before).

### Phase 2: Server analytics routes and storage

**Goal:** the backend ingests event batches publicly
(`POST /api/analytics/events`) and serves the viewer data
(`GET /api/analytics/users`, `GET /api/analytics/users/:id/events`)
behind `requireSession` + the new `requireAnalyticsViewer` guard; events
are stored in memory with attribution (session email vs `anonymousId`).

**Affects:** backend (`server/auth/`, `server/routes/analytics/`,
`server/routes/index.ts`, `server/app.ts`, `server/tests/`)

**Tasks:**

- [x] Write the guard suite first (red): extend
      `server/auth/tests/guards.test.ts` (or a new `viewer.test.ts`) for
      `requireAnalyticsViewer` — 401 without a session (delegates to
      `requireSession`), 403 for a signed-in email without `admin`,
      pass-through for emails containing `admin` in any case
      (`admin@test.dev`, `TeAm.AdMin@test.dev`). Implement it in
      `server/auth/guards.ts` + barrel export (distinct from
      `requireAdmin`/`ADMIN_EMAILS`, which stay untouched).
- [x] Write the storage/validation suites first (red) in
      `server/routes/analytics/tests/`: `storage.test.ts` (add event with
      attribution — valid `anonymousId` -> `userKind: 'anonymous'` and
      userId = visitor id; session email -> `userKind: 'user'`; neither
      -> dropped; `listUserSummaries` — users first then anonymous
      visitors, `eventCount`/`lastEventAt`, only non-empty identities;
      `getUserEvents` ascending by timestamp, unknown id -> `[]`;
      exported reset seam) and `validation.test.ts` (batch shape:
      non-object entries, empty/too-long event names, arbitrary payloads
      discarded; batch over the size limit rejected).
- [x] Implement `server/routes/analytics/types.ts` and `storage.ts`
      (module-scope in-memory store following the
      `routes/favorites/storage.ts` pattern, `randomUUID` event ids,
      reset seam for suites).
- [x] Implement `server/routes/analytics/analytics.ts` (Router):
      `POST /analytics/events` public, validates and stores the batch,
      always answers 2xx with no event body and never throws on garbage;
      `GET /analytics/users` and `GET /analytics/users/:id/events`
      behind `requireSession` + `requireAnalyticsViewer`
      (`:id` decoded via `decodeURIComponent`).
- [x] Wire the barrels and mounting: `routes/analytics/index.ts`
      (exports `analyticsRouter`), `routes/index.ts`, and
      `app.use('/api', analyticsRouter)` in `app.ts`.
- [x] Write the app-level suite (red -> green):
      `server/tests/analytics-probe.ts` (login cookie helper, batch
      poster, users/history getters, storage reset) following
      `favorites-probe.ts`, and `server/tests/app.analytics.test.ts`
      covering the full PRD contract including `vi.stubGlobal('fetch')`
      proving the routes never call TVmaze.

**Tests:**

- [x] `routes/analytics/tests/` unit suites green (storage, attribution,
      batch validation, reset seam).
- [x] `server/auth` guard suite green for `requireAnalyticsViewer`.
- [x] `server/tests/app.analytics.test.ts` green via supertest against
      `createApp()`: POST without session/guard accepts a batch; GET
      answers 401/403/200 per the contract; invalid entries dropped;
      oversize batch rejected 4xx.
- [x] Full backend gate green: `npm run typecheck`, `npm run lint`,
      `npm run test`; `npm run test:e2e` passes as the regression gate.

**When ready:**

A manually posted batch (`curl`/supertest) shows up in
`GET /api/analytics/users` and in the user's history; anonymous and
signed-in attribution is provable in tests; every suite is green and the
phase is committable on its own (the frontend does not use the endpoints
yet).

**Acceptance Criteria:**

- [x] `POST /api/analytics/events` without a session and without a guard
      accepts a batch: an event with a valid `anonymousId` is stored as
      anonymous, an event without one is stored as the user's event when
      a session cookie is present (userId = email), an event with
      neither identifier is dropped; the response is 2xx in both stored
      cases.
- [x] Invalid batch entries (a non-object, an empty/too-long name, an
      arbitrary payload shape) are discarded without crashing the route;
      a batch over the size limit is rejected (4xx).
- [x] `GET /api/analytics/users`: 401 without a session; 403 for a
      session whose email lacks `admin` (in any case); 200 for
      `admin@test.dev` and for `TeAm.AdMin@test.dev`; the response
      contains users and anonymous visitors with `eventCount` and
      `lastEventAt`, non-empty identities only.
- [x] `GET /api/analytics/users/:id/events`: the same guard contract;
      the history is sorted by ascending time; an unknown id -> an empty
      array.
- [x] The storage is in-memory with an exported reset seam; the unit
      suites in `routes/analytics/tests/` and
      `server/tests/app.analytics.test.ts` (supertest, probe helpers)
      exist and pass; the suites prove the routes never call TVmaze.

### Phase 3: The write-only `libs/analytics` lib

**Goal:** an app-agnostic queue/batching transport lib per
`docs/libs.md`: `trackEvent` enqueues, batches flush on an interval and
a size threshold, `pagehide` flushes via `navigator.sendBeacon`, errors
are swallowed, the queue is bounded, and everything is injected through
`configureAnalytics` / removed through `resetAnalytics`.

**Affects:** frontend (`web/src/libs/analytics/`)

**Tasks:**

- [x] Write the harness and suites first (red):
      `libs/analytics/tests/analyticsHarness.ts` — a fake transport
      recording every send, controllable flush triggers, stubbed
      `sendBeacon`/`pagehide`; suites for the bounded queue (oldest
      evicted on overflow), batching (threshold flush, interval flush,
      one request per batch), inert default (no configuration -> no
      sends, no throws), transport errors (swallowed, no retry,
      subsequent `trackEvent` unaffected) and garbage resilience.
- [x] Implement `types.ts` (`AnalyticsEvent`, `AnalyticsConfig`, the
      transport seam type) and `core/queue.ts` (module-scope bounded
      queue with eviction).
- [x] Implement `core/configure.ts`: `configureAnalytics` /
      `resetAnalytics` with neutral inert defaults (no `import.meta.env`
      inside the lib).
- [x] Implement `core/flush.ts`: threshold + interval flush through the
      configured transport, the `pagehide` -> `navigator.sendBeacon`
      path, and safe no-ops outside a browser (no `window`/`navigator`
      globals).
- [x] Implement `core/trackEvent.ts` (`trackEvent(name, payload)` —
      enqueue, never throws) and the explicit `flushAnalytics()`; wire
      the `index.ts` barrel exporting only `trackEvent`,
      `flushAnalytics`, `configureAnalytics`, `resetAnalytics` and the
      public types.
- [x] Run the web gate: `npm run typecheck`, `npm run lint`,
      `npm run test`; the lib has no consumer yet, all pre-existing
      suites stay green.

**Tests:**

- [x] Harness-driven suites green with the fake transport only — no real
      network in any case.
- [x] `pagehide` flush proven through the stubbed global; outside a
      browser the registration is a no-op and nothing crashes.
- [x] `resetAnalytics` restores the inert state (asserted in-suite).

**When ready:**

The whole send path is provable in tests without a browser or network;
the lib imports nothing from the app, Redux, Router or other libs; files
respect the 120-line limit; the phase is committable on its own
(nothing tracks events yet).

**Acceptance Criteria:**

- [x] `trackEvent(name, payload)` without configuration sends nothing
      and does not throw; after `configureAnalytics` events accumulate
      in the queue and leave as a single batch request on the
      threshold/interval; the fake transport via the configuration seam
      covers the whole path without the network.
- [x] A transport error is not rethrown, not retried and does not break
      subsequent `trackEvent` calls; when the queue overflows, the
      oldest events are evicted.
- [x] `pagehide` triggers the flush via `sendBeacon` (in jsdom — via a
      stubbed global); outside a browser, registering `pagehide` is a
      no-op.
- [x] `resetAnalytics` returns the lib to the inert state; the barrel
      exports only the public API; the harness-based suites pass.

### Phase 4: The app analytics domain (`web/src/analytics/`)

**Goal:** the app-level event catalog, the localStorage visitor id and
typed tracking helpers that stamp attribution at track time (session
snapshot read outside React), composed once at boot via
`configureAnalytics`.

**Affects:** frontend (`web/src/analytics/`, `web/src/main.tsx`)

**Tasks:**

- [x] Create the event catalog `web/src/analytics/events.ts`: the
      `ANALYTICS_EVENT` `as const` map with all 17 PRD names
      (`app_boot` … `analytics_user_select`) + barrel `index.ts`.
- [x] Write the visitor-id suite first (red), then implement
      `web/src/analytics/visitorId.ts`: a UUID persisted under the
      `screenscout_visitor_id` localStorage key, reused on subsequent
      reads, recreated only when absent; safe when `localStorage`
      throws/unavailable.
- [x] Write the attribution suites first (red), then implement
      `web/src/analytics/track.ts`: reads the session snapshot from the
      store outside React (`store.getState()` +
      `selectSessionEmail`); signed-in -> no `anonymousId`, signed-out
      -> `anonymousId` = visitor id; events tracked before `setSession`
      and flushed after it still carry `anonymousId`.
- [x] Implement the debounce utility for `search_input` (~600 ms of
      silence -> one event; a submit within the window cancels the
      pending input event) with its suite.
- [x] Implement the typed helpers (`trackPageView`, `trackSearchInput`,
      `trackSearchSubmit`, `trackFavoriteToggle`, `trackSignIn`,
      `trackSignInError`, `trackSignOut`, `trackFlag*`, …) delegating to
      the lib's `trackEvent` with catalog names only; suites assert the
      emitted name/payload per helper.
- [x] Wire the boot composition in `main.tsx`:
      `configureAnalytics({ baseUrl: import.meta.env.VITE_API_URL ?? '',
endpoint: '/api/analytics/events' })` next to `configureApi`, and
      fire `app_boot` at startup.

**Tests:**

- [x] Visitor-id, attribution (before/after `setSession`), debounce and
      helper suites green (mock the `~/libs/analytics` barrel or use its
      configuration seam).
- [x] A repo-wide check proves no event-name string literal appears
      outside `web/src/analytics/events.ts` (catalog is the single
      source).
- [x] Web gate green: `npm run typecheck`, `npm run lint`,
      `npm run test`; jsdom suites send no real requests (the lib stays
      unconfigured outside `main.tsx`).

**When ready:**

`npm run dev` + `npm run server`: booting the app delivers an `app_boot`
batch to `POST /api/analytics/events` (visible in the server log /
storage via the API); nothing else is tracked yet; the phase is
committable on its own.

**Acceptance Criteria:**

- [x] Visitor id: the first track without a stored id creates a UUID in
      `localStorage`; subsequent tracks reuse the same id.
- [x] The helpers stamp attribution at track time: without a session,
      events carry `anonymousId`; with a session, they do not; events
      tracked before `setSession` and flushed after it still contain
      `anonymousId`.
- [x] `main.tsx` calls `configureAnalytics` with the endpoint
      `/api/analytics/events`; the event-name catalog is exported from
      `web/src/analytics/` and used by every tracking call site (no
      event-name strings outside the catalog).

### Phase 5: Tracking call sites across the app

**Goal:** every meaningful user action is tracked from its presenter /
Task / hook: page views, search (submit + debounced input), genre and
pagination changes, show details, external links, favorite toggles,
sign-in/out and flag operations — fire-and-forget, never affecting UI
behavior.

**Affects:** frontend (`web/src/App/`, `web/src/pages/HomePage/`,
`web/src/pages/FavoritesPage/`, `web/src/pages/SignInPage/`,
`web/src/pages/AdminPage/`, `web/src/App/AccountBar/`)

**Tasks:**

- [x] Write the `usePageViewTracking` suite first (red), then implement
      it in `web/src/App/logic/` (effect on `useLocation` ->
      `trackPageView(path)`) and mount it in `App` (null-rendering or
      inside `useApp` per the architecture doc); `page_view` fires on
      every route change, including the first render.
- [x] HomePage search tracking (suite first): `search_submit` on an
      executed search and debounced `search_input` from the search-field
      presenter — wired where the query reaches the presenter/Task, not
      into the raw `onChange`.
- [x] HomePage browse tracking (suite first): `genre_filter_change`
      (with the genre), `page_change` (with the page number),
      `show_details_open` (show id/name) and
      `show_external_link_click` (show id, url) in the corresponding
      presenters/handlers.
- [x] Favorites tracking (suite first): `favorite_add` /
      `favorite_remove` with show id and name on the HomePage card
      toggle and on FavoritesPage toggle/removal — stamped at the
      optimistic-toggle call site so both signed-in and guest flows are
      covered.
- [x] Auth tracking (suite first): `sign_in` (email) on SignInPage
      success, `sign_in_error` on failure (no password text), `sign_out`
      in the AccountBar logout flow.
- [x] Admin tracking (suite first): `flag_create`, `flag_toggle`,
      `flag_delete` with the flag name in the AdminPage presenters/Tasks.
- [x] Regression pass: the full web suite, typecheck and lint are green;
      a suite with a failing fake transport proves every tracked
      operation completes and shows no toast (fire-and-forget contract).

**Tests:**

- [x] Each call site's suite asserts the emitted catalog event name and
      payload (mocked `~/analytics` barrel), including the debounce
      behavior for `search_input` (one event after ~600 ms of silence,
      not per keystroke).
- [x] Password fields emit nothing; the sign-in email appears only in
      `sign_in`.
- [x] Analytics transport failure changes no UI outcome: operations
      succeed, no toasts, no re-render differences.
- [x] `npm run test:e2e` passes unchanged (tracking is invisible to the
      existing specs).

**When ready:**

In dev (server + web), ordinary usage — search, filter, paginate,
favorite, sign-in/out, flag ops — fills the backend storage; the data is
verifiable through `GET /api/analytics/users` / `:id/events` (Phase 2);
every suite is green and the phase is committable on its own.

**Acceptance Criteria:**

- [x] Every route change records `page_view` with the path; a search
      records `search_submit`; typing in the search field records a
      single `search_input` after the debounce (~600 ms of silence), not
      per keystroke; genre change, pagination page change, opening the
      show details and an external link click record their respective
      events.
- [x] The favorite toggle records `favorite_add`/`favorite_remove` with
      the show id and name (HomePage and FavoritesPage); sign-in records
      `sign_in` (success) or `sign_in_error`; sign-out records
      `sign_out`; flag operations record
      `flag_create`/`flag_toggle`/`flag_delete` with the flag name.
- [x] Password fields are not tracked; an analytics failure (a fake
      transport that errors) does not change UI behavior: operations
      complete and no toasts appear.

### Phase 6: The `Analytics Page` screen on the design canvas

**Goal:** the visual source of truth for Phase 8: a pen.dev screen with
the master-detail layout (user list panel incl. the Anonymous group +
day-grouped Timeline), built from existing design tokens.

**Affects:** design (`design/ScreenScout-design.pen`), potentially
frontend tokens (`web/src/styles/tokens.css`)

**Tasks:**

- [x] Read the pen.dev skill docs via `read_skill` before editing:
      `pen-schema.md`, `execute.md`, `design-system.md`,
      `code-website.md`; inspect the open documents via
      `get_app_state`.
- [x] Review the existing canvas structure (component frames on top,
      screens below) and the `Design System` frame tokens; reuse
      existing components/tokens wherever possible.
- [x] Build the `Analytics Page` screen via `execute`: left panel —
      the "Anonymous" group (expandable visitor entries) and user
      entries (email, event count, last active), with a selected state;
      right panel — the Timeline (day separators, human-readable event
      descriptions, `HH:MM:SS` times, event kind accents).
- [x] Keep the document root clean (only screens / component frames /
      browser nodes); `save` the document.
- [x] If (and only if) a new token is unavoidable: add it to the canvas
      variables, the `CSS VARIABLES` section and
      `web/src/styles/tokens.css` in sync, with identical names/values
      (no new token was needed — every style resolves to an existing
      variable).

**Tests:**

- [x] Re-read the saved document via the MCP tools and verify the node
      tree: the screen exists at the top level, the list panel and the
      Timeline match the PRD layout, and every fill/text style resolves
      to a design-system token (no hard-coded values).
- [x] `npm run format:check` / repo state unaffected (`.pen` is binary;
      no stray files created).

**When ready:**

The `Analytics Page` screen is visible in pen.dev and saved; it is the
layout reference for the Phase 8 implementation; no token drift exists
between canvas and `tokens.css`.

**Acceptance Criteria:**

- [x] An `Analytics Page` screen exists in
      `design/ScreenScout-design.pen` (list + Anonymous group +
      Timeline) using design-system tokens; the document root contains
      only screens/component frames/browser nodes; any new tokens are
      duplicated in `web/src/styles/tokens.css` and in `CSS VARIABLES`.

### Phase 7: The `analytics` store slice and viewer Tasks

**Goal:** the Redux entity and the data-fetching Tasks for the analytics
page: `analytics` slice (users, selectedUserId, events, statuses),
backend response types, and `loadAnalyticsUsers` / `loadUserHistory`
returning discriminated outcomes.

**Affects:** frontend (`web/src/store/analytics/`, `web/src/store/`,
`web/src/types.ts`, `web/src/pages/AnalyticsPage/logic/tasks/`)

**Tasks:**

- [x] Add the backend response shapes to `web/src/types.ts`:
      `AnalyticsUserSummary` (`{ id, kind, label, eventCount,
lastEventAt }`), `AnalyticsEvent` (`{ id, userId, userKind, name,
payload, timestamp }`) — mirroring `server/types.ts`.
- [x] Write the slice suite first (red), then implement
      `web/src/store/analytics/` (`analyticsSlice.ts`, `selectors.ts`,
      `types.ts`, `index.ts`, `tests/`) per the existing slice pattern:
      users/events payloads stored verbatim, `selectedUserId`, loading
      statuses from the `STATUS` vocabulary; register it in
      `store/store.ts` and export from the store barrel.
- [x] Write the Task suites first (red) in
      `web/src/pages/AnalyticsPage/logic/tasks/tests/`: mocked
      `requestJson`, asserting endpoint paths, dispatches, and
      `STATUS.SUCCESS / ERROR / ABORTED` outcomes (errors via
      `toErrorMessage`, aborts reclassified, never thrown, never
      toasted).
- [x] Implement `loadAnalyticsUsers.ts` and `loadUserHistory.ts` in
      `web/src/pages/AnalyticsPage/logic/tasks/` (dispatch straight to
      the store; `loadUserHistory` also sets `selectedUserId`).
- [x] Run the web gate: `npm run typecheck`, `npm run lint`,
      `npm run test` — all green with the new suites.

**Tests:**

- [x] Slice suite green: reducers store payloads verbatim, selectors
      derive the view data, reset/selection transitions covered.
- [x] Task suites green: success/error/aborted outcomes, correct
      endpoint composition (`/api/analytics/users`,
      `/api/analytics/users/:id/events` with an encoded id).

**When ready:**

The data layer for the page is complete and proven against mocked
transport; no UI exists yet; the phase is committable on its own (the
slice is inert until Phase 8 mounts the page).

**Acceptance Criteria:**

- [x] The `analytics` slice is registered in the store; the
      `loadAnalyticsUsers`/`loadUserHistory` Tasks return discriminated
      outcomes and dispatch payloads verbatim; the slice and Task suites
      pass.

### Phase 8: The `/analytics` page, route guard and AccountBar link

**Goal:** the viewer UI per the canvas screen: guarded `/analytics`
route, the "Analytics" AccountBar link for `admin`-substring emails
only, the master-detail page (user list + Anonymous group, day-grouped
human-readable Timeline) driven by the Phase 7 slice/Tasks, plus
`analytics_user_select` tracking.

**Affects:** frontend (`web/src/constants.ts`, `web/src/utils/`,
`web/src/App/`, `web/src/pages/AnalyticsPage/`)

**Tasks:**

- [x] Write the helper suite first (red), then implement
      `isAnalyticsViewerEmail(email)` (`email.toLowerCase()
.includes('admin')`) in `web/src/utils/` and export it from the
      utils barrel; the existing `isAdminEmail` (ADMIN_EMAILS allowlist)
      is untouched.
- [x] Add `ANALYTICS_PATH = '/analytics'` to `web/src/constants.ts`;
      write the App guard suites first (red), then add the route to
      `App.tsx`: authenticated + viewer -> `<AnalyticsPage />`;
      authenticated non-viewer -> `<Navigate to={HOME_PATH} />`;
      unauthenticated -> `<Navigate to={LOGIN_PATH} state={{ from:
ANALYTICS_PATH } satisfies SignInRedirectState} />` (the AdminPage
      pattern).
- [x] AccountBar: write the visibility suite first (red), then render
      the "Analytics" link only when
      `isAnalyticsViewerEmail(sessionEmail)`; hidden for guests and
      non-viewer users.
- [x] Write the page presenter/View suites first (red):
      `useAnalyticsPage` (loads users on mount, selects a user ->
      `loadUserHistory`, tracks `analytics_user_select`, exposes
      prepared flags/lists per the View↔Presenter contract); then
      scaffold `web/src/pages/AnalyticsPage/` (`AnalyticsPage.tsx`,
      `index.ts` View-only barrel, `types.ts`) per the AdminPage
      structure.
- [x] Implement the user list subcomponent (own directory +
      `logic/use<X>.ts` presenter): users section and the "Anonymous"
      group with visitor entries; each row shows the label, `eventCount`
      and last-activity time; click selects the entry (selected state
      per the canvas).
- [x] Implement the Timeline subcomponent + `utils/describeEvent.ts`
      (suite first): `event name -> template` mapping over the catalog
      with payload substitution ("Performed a search: \"breaking
      bad\""), unknown names shown as-is, chronological order, day
      grouping, `HH:MM:SS` times; empty/loading/error states.
- [x] Style both panels with CSS Modules + `clsx` + `tokens.css` tokens
      per the canvas screen; run `npm run css-types` and commit the
      generated `.d.ts`; every file <= 120 lines.

**Tests:**

- [x] Helper, App-guard, AccountBar-visibility, presenter, View
      (jsdom + Testing Library), `describeEvent` and Timeline suites
      green.
- [x] Route matrix proven in suites: guest -> `/login` (with return),
      `user@test.dev` -> Home, `admin@test.dev` /
      `TeAm.AdMin@test.dev` -> page renders.
- [x] Web gate green: `npm run typecheck`, `npm run lint`,
      `npm run test`; `npm run test:e2e` passes unchanged.

**When ready:**

Manual dev check: sign in with an `admin`-substring email -> the
"Analytics" link appears -> `/analytics` lists the users and the
Anonymous group with counts -> clicking an entry renders its
day-grouped human-readable history; a non-viewer sees no link and is
redirected from the URL. The phase is committable on its own.

**Acceptance Criteria:**

- [x] `/analytics`: unauthenticated -> `/login` with a return;
      authenticated without `admin` in the email -> Home; with `admin`
      in the email (any case) -> the page renders.
- [x] The "Analytics" link in the AccountBar is visible only to
      signed-in users with `admin` in their email; guests and other
      signed-in users do not see it.
- [x] The list shows users (email) and the "Anonymous" group with
      visitors inside; each entry shows its event count and last
      activity time; clicking an entry loads and displays its history.
- [x] The selected user's history: chronological order, grouped by day,
      each event rendered as a human-readable description derived from
      the event name and payload (an unknown name is shown as-is) with
      the time as `HH:MM:SS`; selecting a user records
      `analytics_user_select`.
- [x] The layout matches the canvas screen: CSS Modules + `clsx` +
      tokens, generated `.d.ts` files committed, files <= 120 lines.

### Phase 9: E2E coverage, documentation and the final gate

**Goal:** the Playwright spec proves the whole feature end-to-end
(signed-in viewer, anonymous visitor, non-viewer redirect), and the
repository docs describe the shipped analytics module with no drift.

**Affects:** frontend/backend (E2E harness), docs (`AGENTS.md`,
`docs/libs.md`, `docs/architecture.md`)

**Tasks:**

- [x] Write `e2e/analytics.spec.js` (+ a small `analytics-helpers.js`
      probe module if needed, per the existing helper pattern): a search
      while signed in with an `admin`-substring email -> open
      `/analytics` -> the user is listed -> the search events appear in
      the history Timeline.
- [x] Extend the spec with the anonymous scenario (events without
      sign-in land under a visitor in the Anonymous group) and the
      redirect scenario (a signed-in non-viewer navigating to
      `/analytics` ends up on Home; no link in the AccountBar).
- [x] Update `AGENTS.md`: the analytics endpoints in the backend
      description, `libs/analytics` + `web/src/analytics/` in the
      frontend/stack description, the new route and access rule.
- [x] Update `docs/libs.md` (the `analytics` row in the lib table + a
      note on the write-only lib shape: queue/batching instead of
      subscribe/getSnapshot) and `docs/architecture.md` (the domain
      event catalog in `web/src/analytics/` and attribution stamped at
      track time).
- [x] Final verification: `npm run typecheck`, `npm run lint`,
      `npm run test` in both workspaces and the full
      `npm run test:e2e`; manual dev verification of the PRD's viewer
      scenario (search -> `/analytics` -> history).

**Tests:**

- [x] `e2e/analytics.spec.js` passes against the real stack (stub +
      backend + frontend via the Playwright config).
- [x] The complete pre-existing E2E suite passes unchanged.
- [x] Full unit/integration suites, typecheck and lint green in both
      workspaces.

**When ready:**

Every PRD acceptance criterion is covered by an automated suite or the
manual dev check; the docs match the implementation; the whole feature
is committable phase-by-phase (the user commits).

**Acceptance Criteria:**

- [x] `e2e/analytics.spec.js` passes: the signed-in `admin`-email
      scenario (search -> `/analytics` -> the user is in the list -> the
      search events are in the history), the anonymous scenario (events
      land under a visitor in the Anonymous group) and the non-admin
      redirect.
- [x] `AGENTS.md`, `docs/libs.md` and `docs/architecture.md` describe
      the analytics feature (endpoints, lib, domain catalog, access
      rule) with no divergence from the implementation.
- [x] `npm run typecheck`, `npm run lint` and `npm run test` pass in
      both workspaces, and `npm run test:e2e` passes in full.

## PRD coverage map

| PRD acceptance criterion                                     | Phase                 |
| ------------------------------------------------------------ | --------------------- |
| Step 0: guards exported from `server/auth/`, flags unchanged | Phase 1               |
| Step 1: public batch POST + attribution rules                | Phase 2               |
| Step 1: invalid entries dropped, oversize batch rejected     | Phase 2               |
| Step 1: `GET users` 401/403/200 + summary contents           | Phase 2               |
| Step 1: `GET users/:id/events` guard + ascending history     | Phase 2               |
| Step 1: in-memory storage, reset seam, suites, no TVmaze     | Phase 2               |
| Step 2: inert default, batching via the seam                 | Phase 3               |
| Step 2: swallowed transport errors, queue eviction           | Phase 3               |
| Step 2: `pagehide` -> `sendBeacon`, browser-safe no-op       | Phase 3               |
| Step 2: `resetAnalytics`, minimal barrel, harness suites     | Phase 3               |
| Step 3: visitor id UUID lifecycle                            | Phase 4               |
| Step 3: attribution stamped at track time                    | Phase 4               |
| Step 3: boot `configureAnalytics` + single event catalog     | Phase 4               |
| Step 4: page_view / search / debounce / browse events        | Phase 5               |
| Step 4: favorites, auth and flag-operation events            | Phase 5               |
| Step 4: no password tracking, failure-proof fire-and-forget  | Phase 5               |
| Step 5: canvas screen, tokens, clean root                    | Phase 6               |
| Steps 6–7: slice + Tasks outcomes, suites                    | Phase 7               |
| Steps 6–7: route guard matrix                                | Phase 8               |
| Steps 6–7: AccountBar link visibility                        | Phase 8               |
| Steps 6–7: user list + Anonymous group + selection           | Phase 8               |
| Steps 6–7: Timeline rendering + `analytics_user_select`      | Phase 8               |
| Steps 6–7: canvas-faithful styling, `.d.ts`, 120-line limit  | Phase 8               |
| Step 8: E2E scenarios                                        | Phase 9               |
| Step 8: docs updated without drift                           | Phase 9               |
| Step 8: typecheck / lint / test / E2E green                  | Every phase (gate: 9) |
