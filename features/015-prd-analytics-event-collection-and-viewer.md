# PRD: Analytics Event Collection and Analytics Viewer Page

**Date**: 2026-12-11
**Status**: Draft

## Purpose

The app must record every meaningful user action (page view, field input,
search, filter change, pagination, favorites, sign-in/sign-out, flag
operations) and send it to the backend, and the collected analytics must be
available on a dedicated page: a list of users that have recorded data, a
separate group for anonymous users, and the chronological action history of
the selected user in a human-readable form. The page and its link are visible
only to users whose email contains the substring `admin` in any case.

## User Scenarios

- A user (signed-in or anonymous) opens any page of the app -> a `page_view`
  event with the route path enters the analytics queue and then reaches the
  server; it is later visible in the history of the corresponding
  user/visitor.
- An anonymous visitor types in the search field -> after ~600 ms of silence a
  single debounced `search_input` event is recorded with the typed query (not
  one event per keystroke); an executed search is recorded as a separate
  `search_submit` event.
- A user clicks the Favorite button on a card -> `favorite_add` or
  `favorite_remove` is recorded with the show id and name; the same applies on
  the favorites page.
- A user changes the genre, navigates to another pagination page, opens the
  show details card or an external link -> each action is recorded as its own
  event (`genre_filter_change`, `page_change`, `show_details_open`,
  `show_external_link_click`).
- A user signs in -> `sign_in` is recorded (success, attribute — email) or
  `sign_in_error` (failed attempt, without the password input); signing out ->
  `sign_out`. Password fields are never tracked.
- An admin creates/toggles/deletes a feature flag on `/admin-panel` ->
  `flag_create`, `flag_toggle`, `flag_delete` are recorded with the flag name.
- An anonymous visitor browses the site -> their events are grouped under
  their personal visitor id (a UUID in `localStorage`); events queued before
  sign-in and flushed only after `sign_in` stay anonymous — attribution is
  decided at the moment the event is tracked, not at the moment it is sent.
- A user whose email contains `admin` (in any case, e.g.
  `TeAm.AdMin@test.dev`) opens `/analytics` -> sees the list of users (email,
  event count, last activity time) and a separate "Anonymous" group with the
  visitors inside -> clicks a user or a visitor -> sees their action history
  in chronological order, grouped by day, with human-readable descriptions
  ("Performed a search: \"breaking bad\"", "Added to favorites: Show X",
  "Opened the page /favorites") and the time of each event.
- A signed-in user without `admin` in their email -> the "Analytics" link in
  the AccountBar is not visible; navigating directly to `/analytics`
  redirects them to Home; the analytics API answers them with 403.
- An unauthenticated visitor navigates to `/analytics` -> redirect to
  `/login` with a return to `/analytics` after signing in (the
  `SignInRedirectState` pattern from `/admin-panel`).
- A user closes the tab while events are still queued -> the queue is flushed
  to the server via `navigator.sendBeacon` on `pagehide`.
- The analytics server is unavailable or answers with an error -> events are
  silently dropped: no toasts, no UI blocking, the app behavior does not
  change.

## In scope

### Step 0 — extract the auth guards into `server/auth/` (behavior-preserving)

- `requireSession` and `requireAdmin` move from
  `server/routes/feature-flags/admin.ts` into `server/auth/` (an auth concern
  shared by several routes); `routes/feature-flags` switches to importing from
  `@server/auth`, tests are updated, and the behavior of the feature-flags
  routes does not change (401 without a session, 403 for a non-admin on flag
  POST/DELETE).

### Step 1 — server: the analytics routes

- New folder `server/routes/analytics/` following the `routes/favorites/`
  pattern: `analytics.ts` (Router), `storage.ts` (in-memory storage + reset
  seam), `types.ts`, `index.ts` (barrel), `tests/`.
- Stored event shape: `{ id, userId, userKind: 'user' | 'anonymous', name,
payload, timestamp }`; `userId` is the email (for signed-in users) or the
  visitor id (for anonymous ones).
- Routes:
  - `POST /api/analytics/events` — public (no guard): accepts a batch
    `{ events: [...] }`; per-event attribution: the payload carries a valid
    `anonymousId` -> anonymous visitor; otherwise -> the email from the
    session cookie; otherwise (neither) -> the event is dropped. Invalid batch
    entries are discarded, the batch size is limited; the response carries no
    event body — success (2xx), and the route never throws on garbage input.
  - `GET /api/analytics/users` — behind `requireSession` + the "email
    contains `admin`, case-insensitive" check (403 otherwise): the list
    `[{ id, kind, label, eventCount, lastEventAt }]` — users first, then
    anonymous visitors; only identities that have events.
  - `GET /api/analytics/users/:id/events` — same guard: the history of the
    user/visitor sorted by ascending `timestamp`; an unknown id -> an empty
    list.
- The "email contains admin" guard is a separate reusable function
  (`requireAnalyticsViewer`) next to the guards in `server/auth/`; the rule is
  distinct from `requireAdmin` (the `ADMIN_EMAILS` allowlist) and does not
  replace it.
- Mounting: the `routes/index.ts` barrel + `app.ts` (`analyticsRouter` on
  `/api`).
- Tests (red -> green): unit suites in `routes/analytics/tests/` (storage,
  attribution, batch validation, the guard rule) and the app-level
  `server/tests/app.analytics.test.ts` with probe helpers following the
  `favorites-probe.ts` pattern (login cookie, 401/403/200 on GET, batch
  acceptance, garbage discarded).

### Step 2 — `web/src/libs/analytics/` (a write-only lib per `docs/libs.md`)

- An app-agnostic lib with no React surface (`adapters/` is not needed):
  - `core/` — a module-scope event queue; `trackEvent(name, payload)` pushes
    an event onto the queue; flushing happens in batches on an interval and on
    a queue-size threshold; on `pagehide` the queue is flushed via
    `navigator.sendBeacon` (a safe no-op outside a browser);
  - the transport is its own (libs never import each other): the endpoint and
    the transport seam are injected via `configureAnalytics` / removed via
    `resetAnalytics` (per `docs/libs.md`: no `import.meta.env` inside the
    lib); with the default configuration tracking is inert;
  - send errors are swallowed: the lib never throws outward and never retries;
    the queue is bounded (the oldest events are evicted);
  - `types.ts` + the `index.ts` barrel (only `trackEvent`,
    `configureAnalytics`, `resetAnalytics`, `flushAnalytics` and the public
    types).
- Tests with a harness (`tests/analyticsHarness.ts`): a fake transport,
  batching checks (interval/threshold), the pagehide flush, eviction on
  overflow, inertness without configuration, resilience to garbage input.

### Step 3 — the app analytics domain: `web/src/analytics/`

- A new domain directory next to `web/src/notification/`:
  - the event catalog — name constants (`app_boot`, `page_view`,
    `search_input`, `search_submit`, `genre_filter_change`, `page_change`,
    `show_details_open`, `show_external_link_click`, `favorite_add`,
    `favorite_remove`, `sign_in`, `sign_in_error`, `sign_out`, `flag_create`,
    `flag_toggle`, `flag_delete`, `analytics_user_select`);
  - visitor id: a UUID in `localStorage` (key `screenscout_visitor_id`),
    stable across browser sessions;
  - typed helpers (`trackPageView(path)`, `trackSearchInput(query)`,
    `trackFavoriteToggle(show, added)`, `trackSignIn(email)` etc.) — they call
    the lib's `trackEvent` and stamp the attribution at track time: a session
    exists (a store snapshot, read outside React) -> no `anonymousId`; no
    session -> `anonymousId` = the visitor id;
  - a debounce utility for `search_input` (~600 ms).
- Boot composition in `main.tsx`: `configureAnalytics({ endpoint:
'/api/analytics/events', baseUrl: VITE_API_URL })` next to `configureApi`;
  the `app_boot` event fires at startup.

### Step 4 — embedding tracking into the app

- `App/logic/` — the `usePageViewTracking` hook (an effect on `useLocation`):
  a `page_view` on every route change.
- HomePage: `search_submit`, debounced `search_input`, genre change,
  pagination page change, opening the show details, external link click,
  favorite toggle.
- FavoritesPage: favorite toggle / removal.
- SignInPage: `sign_in` (success), `sign_in_error` (without the password
  text); AccountBar: `sign_out`.
- AdminPage: `flag_create`, `flag_toggle`, `flag_delete` with the flag name.
- AnalyticsPage: `analytics_user_select` with the selected id.
- Input is tracked only for the search field and the flag-name field; the
  password field and the sign-in email field are not tracked as input (the
  email only appears in `sign_in`).
- Tracking is fire-and-forget: no toasts, no influence on operation outcomes
  or on rendering.

### Step 5 — the design canvas screen

- A new `Analytics Page` screen in `design/ScreenScout-design.pen` (only via
  the pen.dev MCP tools, before the UI is implemented): master-detail — the
  left panel holds the list (the "Anonymous" group with visitors + users,
  event counts, last active), the right side holds the history Timeline
  (grouped by day, human-readable descriptions, times). Existing tokens only;
  when a token is added, update `tokens.css` and the canvas `CSS VARIABLES`
  section in sync. The document root stays clean (components on top, screens
  below).

### Step 6 — the store slice and the analytics page Tasks

- The `analytics` slice in `web/src/store/` following the pattern of the
  others (`analyticsSlice.ts`, `selectors.ts`, `types.ts`, `index.ts`,
  `tests/`): `users`, `selectedUserId`, `events`, loading statuses; backend
  payloads are stored verbatim; registered in `store.ts`.
- The backend response types live in `web/src/types.ts` (app-wide backend
  shapes).
- Tasks in `AnalyticsPage/logic/tasks/`: `loadAnalyticsUsers`,
  `loadUserHistory` — `requestJson` from `~/libs/api`, dispatch directly,
  discriminated outcomes `STATUS.SUCCESS / ERROR / ABORTED`, never throw and
  never toast.

### Step 7 — the `/analytics` page

- `ANALYTICS_PATH = '/analytics'` in `web/src/constants.ts`.
- The guard in `App.tsx`: unauthenticated -> redirect to `/login` with
  `state: { from: ANALYTICS_PATH }` (the AdminPage pattern); authenticated
  without `admin` in the email -> redirect to Home (the FavoritesPage
  pattern). The client-side rule is the `isAnalyticsViewerEmail(email)` helper
  (`email.toLowerCase().includes('admin')`) in `web/src/utils/` (two
  consumers: the guard and the AccountBar); the existing `isAdminEmail` (the
  `ADMIN_EMAILS` allowlist) is unchanged and not reused.
- AccountBar: the "Analytics" link renders only when
  `isAnalyticsViewerEmail(sessionEmail)`.
- `web/src/pages/AnalyticsPage/` following the AdminPage structure: View +
  `.module.css` + `index.ts` (View-only barrel) + `types.ts`; subcomponents in
  their own directories (the user list panel, the history Timeline) with
  `logic/use<X>.ts` presenters; the page presenter `useAnalyticsPage` (load
  the list on mount, select a user -> load their history, navigation, no URL
  mirror required); human-readable descriptions come from the
  `event name -> template` mapping in `utils/describeEvent.ts` (the payload is
  substituted into the template, unknown events are shown by name); event time
  as `HH:MM:SS`, grouped by day, chronological order.
- CSS Modules + `clsx` + `tokens.css` tokens, generated `.d.ts` files
  (`npm run css-types`), files <= 120 lines.
- Tests: the slice, the Tasks (mocked `requestJson`), the presenters, the View
  (jsdom + Testing Library), `describeEvent`, AccountBar link visibility,
  guard redirects.

### Step 8 — E2E and documentation

- `e2e/analytics.spec.js`: a search while signed in with an email containing
  `admin` -> the `/analytics` page -> the user appears in the list -> the
  search events appear in the history; an anonymous scenario (events without
  sign-in -> the Anonymous group); the non-admin redirect.
- Documentation (in the same change, per the AGENTS.md compliance rules):
  - `AGENTS.md`: the analytics endpoints in the backend description,
    `libs/analytics` and `web/src/analytics/` in the frontend description;
  - `docs/libs.md`: the `analytics` lib in the table + a note on the
    write-only lib shape (queue/batching instead of subscribe/getSnapshot);
  - `docs/architecture.md`: a note on the domain event catalog
    (`web/src/analytics/`) and on attribution stamped at track time.

## Out of scope

- Linking previously collected anonymous events to an account after sign-in —
  events tracked without a session stay in the anonymous group forever.
- Persistence: the event storage is in-memory only (like favorites), a server
  restart clears the data; no database/files are added.
- Charts, aggregates, filters and event search on the analytics page — only
  the user/visitor list and the selected identity's Timeline.
- Real-time updates of the analytics page (the SSE stream is not extended;
  data is fetched when the page opens and when a user is selected).
- Server-side analytics (events generated by the backend itself).
- Rate limiting, protection against a forged `anonymousId`, bot filtering,
  cookie-consent banners — this is a demo app, trusting the client is a
  deliberate choice.
- Tracking password input and the sign-in email field as `input` events;
  keystroke-level tracking.
- Changing the AdminPage access rules: `isAdminEmail` (the `ADMIN_EMAILS`
  allowlist) and flag writes stay as they are; the "email contains admin" rule
  applies to analytics only.
- Analytics data export/download, retention policies.

## Technical limitations

- Identity in the app is only the email from the session cookie
  (`server/auth/session.ts`); the server has no notion of an "anonymous
  visitor" today. The visitor id is a client-side UUID in `localStorage`: it
  identifies a device/browser, not a person; it does not survive storage
  cleanup and is not synced across browsers (a deliberate demo limitation).
- Attribution "at track time": so that events accumulated in the queue before
  sign-in and flushed after it do not stick to the account, the
  `web/src/analytics/` helpers read the session snapshot from the store
  outside React and stamp `anonymousId` immediately. The server trusts this
  stamp for anonymous events (the POST is public) — acceptable for a demo and
  listed under Out of scope as the absence of forgery protection.
- The `docs/libs.md` rules: a lib never imports other libs or app code ->
  `libs/analytics` has its own transport (not `requestJson` from `libs/api`);
  the endpoint and baseUrl are injected only via `configureAnalytics` in
  `main.tsx`. With the default configuration the lib is inert — jsdom suites
  send no requests.
- `navigator.sendBeacon`: browser-only, gives no response and is limited in
  body size — the pagehide batch may not arrive in full; such events are
  silently lost (the fire-and-forget contract).
- The default interval-based flush means the latest events appear on the
  server with a delay; the analytics page shows the data as of its load time.
- The "email contains `admin`" access rule is checked both on the client
  (link visibility, guard) and on the server (403) — the server is the source
  of truth; the client-side check is not a security boundary.
- Repository workflow: TypeScript strict (`noUncheckedIndexedAccess`,
  `verbatimModuleSyntax`, `erasableSyntaxOnly`), `type` aliases instead of
  `interface`, extensionless specifiers, the `~` / `@server` aliases, the
  120-line file limit, CSS Modules with generated `.d.ts`, colocated `tests/`,
  test-first (red -> green); `npm run typecheck`, `npm run lint`,
  `npm run test` and `npm run test:e2e` must pass.
- The `.pen` canvas is encrypted: the screen is added only via the pen.dev MCP
  tools (`execute`, `save`), after reading the skill docs (`pen-schema.md`,
  `execute.md`, `design-system.md`, `code-website.md`).

## Acceptance Criteria

Step 0 — guards:

- [ ] `requireSession` and `requireAdmin` are exported from `server/auth/`;
      `routes/feature-flags` uses them via `@server/auth`; all existing
      feature-flags suites pass with no behavior assertion changes
      (401/403/200 as before).

Step 1 — the analytics server:

- [ ] `POST /api/analytics/events` without a session and without a guard
      accepts a batch: an event with a valid `anonymousId` is stored as
      anonymous, an event without one is stored as the user's event when a
      session cookie is present (userId = email), an event with neither
      identifier is dropped; the response is 2xx in both stored cases.
- [ ] Invalid batch entries (a non-object, an empty/too-long name, an
      arbitrary payload shape) are discarded without crashing the route; a
      batch over the size limit is rejected (4xx).
- [ ] `GET /api/analytics/users`: 401 without a session; 403 for a session
      whose email lacks `admin` (in any case); 200 for `admin@test.dev` and
      for `TeAm.AdMin@test.dev`; the response contains users and anonymous
      visitors with `eventCount` and `lastEventAt`, non-empty identities only.
- [ ] `GET /api/analytics/users/:id/events`: the same guard contract; the
      history is sorted by ascending time; an unknown id -> an empty array.
- [ ] The storage is in-memory with an exported reset seam; the unit suites in
      `routes/analytics/tests/` and `server/tests/app.analytics.test.ts`
      (supertest, probe helpers) exist and pass; the suites prove the routes
      never call TVmaze.

Step 2 — libs/analytics:

- [ ] `trackEvent(name, payload)` without configuration sends nothing and does
      not throw; after `configureAnalytics` events accumulate in the queue and
      leave as a single batch request on the threshold/interval; the fake
      transport via the configuration seam covers the whole path without the
      network.
- [ ] A transport error is not rethrown, not retried and does not break
      subsequent `trackEvent` calls; when the queue overflows, the oldest
      events are evicted.
- [ ] `pagehide` triggers the flush via `sendBeacon` (in jsdom — via a stubbed
      global); outside a browser, registering `pagehide` is a no-op.
- [ ] `resetAnalytics` returns the lib to the inert state; the barrel exports
      only the public API; the harness-based suites pass.

Step 3 — the analytics domain:

- [ ] Visitor id: the first track without a stored id creates a UUID in
      `localStorage`; subsequent tracks reuse the same id.
- [ ] The helpers stamp attribution at track time: without a session, events
      carry `anonymousId`; with a session, they do not; events tracked before
      `setSession` and flushed after it still contain `anonymousId`.
- [ ] `main.tsx` calls `configureAnalytics` with the endpoint
      `/api/analytics/events`; the event-name catalog is exported from
      `web/src/analytics/` and used by every tracking call site (no event-name
      strings outside the catalog).

Step 4 — embedding:

- [ ] Every route change records `page_view` with the path; a search records
      `search_submit`; typing in the search field records a single
      `search_input` after the debounce (~600 ms of silence), not per
      keystroke; genre change, pagination page change, opening the show
      details and an external link click record their respective events.
- [ ] The favorite toggle records `favorite_add`/`favorite_remove` with the
      show id and name (HomePage and FavoritesPage); sign-in records `sign_in`
      (success) or `sign_in_error`; sign-out records `sign_out`; flag
      operations record `flag_create`/`flag_toggle`/`flag_delete` with the
      flag name.
- [ ] Password fields are not tracked; an analytics failure (a fake transport
      that errors) does not change UI behavior: operations complete and no
      toasts appear.

Step 5 — the canvas:

- [ ] An `Analytics Page` screen exists in `design/ScreenScout-design.pen`
      (list + Anonymous group + Timeline) using design-system tokens; the
      document root contains only screens/component frames/browser nodes; any
      new tokens are duplicated in `web/src/styles/tokens.css` and in
      `CSS VARIABLES`.

Steps 6–7 — the page:

- [ ] The `analytics` slice is registered in the store; the
      `loadAnalyticsUsers`/`loadUserHistory` Tasks return discriminated
      outcomes and dispatch payloads verbatim; the slice/Tasks/presenter/View
      suites pass.
- [ ] `/analytics`: unauthenticated -> `/login` with a return; authenticated
      without `admin` in the email -> Home; with `admin` in the email (any
      case) -> the page renders.
- [ ] The "Analytics" link in the AccountBar is visible only to signed-in
      users with `admin` in their email; guests and other signed-in users do
      not see it.
- [ ] The list shows users (email) and the "Anonymous" group with visitors
      inside; each entry shows its event count and last activity time;
      clicking an entry loads and displays its history.
- [ ] The selected user's history: chronological order, grouped by day, each
      event rendered as a human-readable description derived from the event
      name and payload (an unknown name is shown as-is) with the time as
      `HH:MM:SS`; selecting a user records `analytics_user_select`.
- [ ] The layout matches the canvas screen: CSS Modules + `clsx` + tokens,
      generated `.d.ts` files committed, files <= 120 lines.

Step 8 — E2E and documentation:

- [ ] `e2e/analytics.spec.js` passes: the signed-in `admin`-email scenario
      (search -> `/analytics` -> the user is in the list -> the search events
      are in the history), the anonymous scenario (events land under a visitor
      in the Anonymous group) and the non-admin redirect.
- [ ] `AGENTS.md`, `docs/libs.md` and `docs/architecture.md` describe the
      analytics feature (endpoints, lib, domain catalog, access rule) with no
      divergence from the implementation.
- [ ] `npm run typecheck`, `npm run lint` and `npm run test` pass in both
      workspaces, and `npm run test:e2e` passes in full.
