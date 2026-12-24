# Plan: Admin Page for Feature Flags

**PRD:** docs_features/012-prd-admin-page-feature-flags.md

**Date:** 2026-12-02

**Revision:** 2026-12-02 — Phase 6 added: deleting a flag now requires a
confirmation modal.

> The backend API is already implemented (PRD 011): `GET /api/feature-flags`
> is public, `PATCH /api/feature-flags/:name` accepts any valid session,
> `POST`/`DELETE` require an admin session (`ADMIN_EMAILS` allowlist), and
> every successful mutation answers 200 with the updated full flag object.
> No backend endpoint work is needed — Phase 1 is pure environment
> configuration, the remaining phases are frontend (data layer, design,
> UI) per the View/Presenter architecture of `docs/architecture.md`.

## Implementation Phases

### Phase 1: Environment configuration for the admin email

**Goal:** The admin email `!23admin@example.com` is defined in gitignored
`.env` files — loaded by the server through Node's `--env-file` mechanism and
exposed to the frontend as `VITE_ADMIN_EMAIL` — and no tracked file carries
the address as operative configuration. A session signed in with the admin
email is accepted by the backend for `POST`/`DELETE /api/feature-flags`.

**Affects:** backend (run-script configuration only), repository config, E2E
config

**Tasks:**

- [x] Add `.env` ignore entries to the root `.gitignore` covering
      `server/.env` and `web/.env` (e.g. a `.env` / `.env.*` pattern; note the
      existing `*.local` entry already covers `.env.local` variants).
- [x] Extend the `server` and `start` scripts in `server/package.json` to load
      an optional env file via Node 24's `--env-file-if-exists=.env` flag
      (tsx forwards Node flags; the script runs with `server/` as cwd), so the
      server keeps starting when the gitignored file is absent (CI, tests,
      fresh clones).
- [x] Create the untracked local file `server/.env` with
      `ADMIN_EMAILS=!23admin@example.com`.
- [x] Create the untracked local file `web/.env` with
      `VITE_ADMIN_EMAIL=!23admin@example.com`.
- [x] Keep the address out of tracked operative config: `playwright.config.js`
      stays unchanged — the backend run script loads `server/.env` and Vite
      auto-loads `web/.env`, so local E2E uses the same gitignored files.
      CI/other environments supply `ADMIN_EMAILS` and `VITE_ADMIN_EMAIL`
      externally instead of committing them.

**Tests:**

- [x] `npm run test` (both workspaces) passes with no `.env` files present —
      the existing server suites (`server/tests/app.featureFlagsAdmin.test.ts`
      and friends) set `process.env.ADMIN_EMAILS` themselves and must stay
      green unchanged.
- [x] Runtime verification with `server/.env` in place: start
      `npm run server`, sign in via `POST /api/auth/login` with
      `!23admin@example.com`, then `POST /api/feature-flags` with that session
      cookie answers 200 and a non-admin session answers 403 (the PRD 011
      behavior, verified through the env-file-loaded allowlist).
- [x] `git status --porcelain` lists neither `server/.env` nor `web/.env`.

**When ready:**

The server starts with and without `server/.env`; with it, an
`!23admin@example.com` session can add and delete flags while a non-admin
session still receives 403; both `.env` files exist locally, are gitignored,
and no tracked file carries the address as operative configuration.

**Acceptance Criteria:**

- [x] `server/.env` sets `ADMIN_EMAILS=!23admin@example.com` and the server
      run scripts load it via Node's `--env-file` mechanism; signing in with
      `!23admin@example.com` yields a session the backend accepts for `POST`
      and `DELETE /api/feature-flags`.
- [x] `web/.env` sets `VITE_ADMIN_EMAIL=!23admin@example.com` (consumed by the
      admin check in Phase 5).
- [x] `.gitignore` excludes the environment files; `git status` shows neither
      file, and the server and the test suites keep working when the files are
      absent.
- [x] A hand-crafted `POST`/`DELETE` with a non-admin session is still
      rejected by the backend with 403 (existing PRD 011 suites unchanged and
      green).

### Phase 2: Feature-flags Entity and Tasks (frontend data layer)

**Goal:** The Redux store owns the flag list as the single source of truth,
and four Tasks wrap the PRD 011 endpoints — fetch, toggle, create, delete —
each storing the backend's full flag object verbatim and returning a
discriminated outcome. Fully tested without any UI.

**Affects:** frontend (store, page logic layer)

**Tasks:**

- [x] Write the Task and slice suites first (red): stub the shared request
      boundary (`requestJson` from `~/api/request`) per the repository
      convention — `web/src/store/featureFlags/tests/` for the slice and
      selectors, `web/src/pages/AdminPage/logic/tasks/tests/` for each Task
      (correct URL/method/body; success dispatches the returned full object;
      failure returns `{ status: 'error', message }` without dispatching). The
      feature-flag routes are stubbed through a dedicated
      `web/src/test/admin-api-mock.ts` helper (`stubAdminApi`; it also covers
      the session restore), keeping the shared `api-mock.ts` within the
      120-line lint cap.
- [x] Add the Entity-owned shape `type FeatureFlags = Record<string, boolean>`
      to `web/src/store/featureFlags/types.ts` and export it from the Entity
      barrel (mirrors `server/routes/feature-flags/types.ts`; every mutating
      endpoint answers with this same full object). It lives with the Entity
      instead of `src/types.ts` so that file stays within the 120-line lint
      cap.
- [x] Create the Entity `web/src/store/featureFlags/` (`types.ts`,
      `featureFlagsSlice.ts` with state `{ flags: FeatureFlags | null }` and a
      `setFeatureFlags` reducer storing the payload verbatim, `selectors.ts`
      with `selectFeatureFlags`, `index.ts` barrel); register the reducer in
      `store.ts` (`RootState` derives from the store type, so it picks the new
      slice up automatically). No URL hydration — the flag list has no URL
      mirror.
- [x] Create `web/src/pages/AdminPage/logic/tasks/fetchFeatureFlags.ts`
      (`GET /api/feature-flags` via `buildApiUrl` + `requestJson`, dispatches
      `setFeatureFlags`).
- [x] Create `toggleFeatureFlag.ts` (`PATCH /api/feature-flags/:name` with
      `{ value }`), `createFeatureFlag.ts` (`POST /api/feature-flags` with
      `{ name, value }`) and `deleteFeatureFlag.ts`
      (`DELETE /api/feature-flags/:name`); each dispatches the returned full
      object on success and normalizes caught errors with `toErrorMessage`
      from `~/api/errors` (never throws across the Task boundary). The shared
      `HttpMethod` union in `web/src/types.ts` gains `'PATCH'`.
- [x] Declare the shared outcome types in
      `web/src/pages/AdminPage/logic/tasks/types.ts` (reusing the `STATUS`
      vocabulary from `~/constants`) and export the Tasks from a
      `tasks/index.ts` barrel.

**Tests:**

- [x] Slice/selector suites: `setFeatureFlags` stores the payload verbatim;
      the initial state holds `flags: null`; `selectFeatureFlags` reads it.
- [x] Task suites at the stubbed `requestJson` boundary: `fetchFeatureFlags`
      hits `GET /api/feature-flags` and stores the answer; `toggleFeatureFlag`
      sends `PATCH` with the opposite boolean and stores the response;
      `createFeatureFlag` sends `{ name, value }`; `deleteFeatureFlag` sends
      `DELETE`; each failure path (including an `ApiError` with the backend's
      `{ error }` message, e.g. 409) returns `{ status: 'error', message }`
      and leaves the store unchanged.

**When ready:**

`npm run test` is green in `web/`, the store exposes the flag list through
`selectFeatureFlags`, and every Task is proven against the stubbed request
layer with no React and no live server involved.

**Acceptance Criteria:**

- [x] The flag list lives in the Redux store (single source of truth), stored
      verbatim from backend payloads — no client-side merging or
      recomputation.
- [x] All four operations (fetch, toggle, create, delete) compose their
      endpoint requests inside Tasks that delegate transport to
      `~/api/request`, and each successful mutation updates the store from the
      full flag object the backend returned (no refetch).
- [x] Every Task returns a discriminated `{ status: 'success' } | { status:
'error', message }` outcome; errors never cross the Task boundary as
      throws.
- [x] Task and Entity suites pass with the request boundary stubbed.

### Phase 3: Light-theme design — tokens and canvas screen

**Goal:** The `AdminPage` light theme exists as design tokens in
`web/src/styles/tokens.css` and as identical variables in the pen.dev canvas
`Design System` frame, and the full `AdminPage` screen (list, toggle, admin
controls, create form, loading/error states) is designed on the canvas — the
source of truth Phase 4/5 styling implements against.

**Affects:** frontend (styles), design canvas

**Tasks:**

- [x] Read the pen.dev skill docs via the pencil MCP (`read_skill`):
      `pen-schema.md`, `execute.md`, `design-system.md`, `code-website.md`
      (the design-system guide lives at `guide/design-system.md`).
- [x] Design the `AdminPage` screen on the canvas (light theme: light
      background, dark text): page heading, one row per flag (key as name +
      stylized toggle checkbox in on/off states), the admin variant with a
      delete button per row, the creation form (name input, initial-value
      toggle, submit), and the loading and error states — the main panel plus
      a separate `Desktop — Admin States` frame, following the existing
      `Desktop — States` precedent. Keep the document root clean per
      `AGENTS.md` (components on top, screens below).
- [x] Derive the light-theme token set the screen needs (the
      `admin-*` background/surface/border/text/toggle/danger tokens — the
      exact names and values come from the canvas design) and add them to
      `web/src/styles/tokens.css` following the existing naming conventions.
- [x] Add the identical variables (names and values) to the canvas
      `Design System` frame's `CSS VARIABLES` section via the pencil MCP
      (`Panel COLOR · ADMIN LIGHT`), and save the canvas.
- [x] Verify the sync: read the canvas variables back via `GetVariables` and
      diff them against the `tokens.css` additions.

**Tests:**

- [x] Token-sync verification: every new token exists with an identical name
      and value in both `web/src/styles/tokens.css` and the canvas
      `Design System` frame (10/10 matched, case-normalized).
- [x] `npm run typecheck`, `npm run lint` and `npm run format:check` pass
      (the touched `tokens.css` stays Prettier-clean; no app code consumes the
      tokens yet, so no other suite is affected).

**When ready:**

The canvas shows the complete `AdminPage` screen in a light theme, the new
tokens exist 1:1 in `tokens.css` and the canvas variables, and no existing
style or test is broken.

**Acceptance Criteria:**

- [x] The `AdminPage` screen (list rows with stylized toggles, admin delete
      buttons, creation form, loading and error states) is present on the
      canvas in a light theme, with the document root left clean.
- [x] Every light-theme token the design uses exists with identical names and
      values in both `web/src/styles/tokens.css` and the pen.dev canvas
      `Design System` frame.
- [x] `npm run typecheck`, `npm run lint` and `npm run format:check` pass.

### Phase 4: AdminPage route, guard, flag list and toggles

**Goal:** `/admin-panel` renders the `AdminPage` for signed-in users and
redirects signed-out users to the `SignInPage`; the page fetches the flag list
and renders each flag as a name + stylized light-themed checkbox; toggling
sends `PATCH` and updates from the returned full object; failures are
surfaced with the checkbox unchanged.

**Affects:** frontend (routing, page View/Presenter, styles)

**Tasks:**

- [x] Write the tests first (red): the E2E spec `e2e/admin-flags.spec.js`
      (reusing `signIn`/`signedIn` from `e2e/auth-helpers.js`) — signed-out
      `page.goto('/admin-panel')` lands on `/login` with the sign-in heading
      visible; a signed-in visit renders the seeded flag rows
      (`isNeonCardsEnabled`, `isShowDetailsEnabled`) with checkbox states
      matching the server; clicking a toggle flips it and the value persists
      across a reload (toggle back afterwards to restore shared E2E state);
      plus the unit suites below.
- [x] Add `ADMIN_PATH = '/admin-panel'` to `web/src/constants.ts` and the
      guarded route in `App.tsx` following the existing pattern:
      `isAuthenticated ? <AdminPage /> : isSessionReady ? <Navigate
to={LOGIN_PATH} replace /> : null` — note this guard redirects to the
      `SignInPage`, unlike `/favorites` which redirects Home.
- [x] Create `web/src/pages/AdminPage/`: `AdminPage.tsx` (View: heading, rows
      rendered via `.map` over the prepared flags, a real checkbox input per
      row wired to the prepared handler, loading and error branches),
      `index.ts` barrel re-exporting the View only, and page-level `types.ts`
      for the prepared row shape (`{ name, value }`).
- [x] Create the Presenter `logic/useAdminPage.ts`: reads flags through
      `selectFeatureFlags`, runs `fetchFeatureFlags` once on mount with local
      `isLoading` state, prepares `flags: { name, value }[]` (`Object.entries`
      mapping lives here, never in the View), `flagCount`, `isLoading`,
      `isError` and the `onToggleFlag(name, nextValue)` handler that runs
      `toggleFeatureFlag` and reports an error outcome through `notify.error`
      (sonner) — the checkbox keeps the server-side value because the store
      was not updated.
- [x] Style `AdminPage.module.css` with the Phase 3 light-theme tokens (light
      background, dark text, stylized toggle checkbox); regenerate the CSS
      Module types (`npm run css-types`). Supporting shell changes: the app
      column stretches (`App.module.css` flex) so the light page fills the
      viewport, and JetBrains Mono is added to the font link for the flag
      keys.
- [x] Add the unit suites: `web/src/App/tests/` route-guard coverage for
      `/admin-panel` (signed out → redirect to `/login`; signed in → page
      renders; session not ready → nothing rendered), and
      `web/src/pages/AdminPage/tests/` presenter/View suites with the Tasks
      and store stubbed per the existing harness patterns (row rendering from
      a seeded store, loading state, fetch-error state, toggle success
      updates from the returned object without refetch, toggle failure
      surfaces the message and leaves the checkbox unchanged). The shared API
      stub helper became `web/src/test/admin-api-mock.ts` (`stubAdminApi`),
      covering the session restore plus the feature-flag endpoints.

**Tests:**

- [x] E2E `e2e/admin-flags.spec.js` (written first): redirect, list rendering,
      toggle flow with reload persistence.
- [x] Unit: App route-guard tests for `/admin-panel`; presenter interface
      tests (prepared `flags`, `isLoading`, `isError`, `onToggleFlag`);
      toggle success/failure behavior against stubbed Tasks.

**When ready:**

`npm run test:e2e` passes the new spec, the web unit suites are green, and a
signed-in user can open `/admin-panel`, see every flag with its name and a
light-themed toggle, and change values (visible to every client on their next
fetch); a signed-out visitor is redirected to the sign-in page.

**Acceptance Criteria:**

- [x] Navigating to `/admin-panel` while signed out (after the session state
      is ready) redirects to the `SignInPage` at `/login`; navigating there
      while signed in renders the `AdminPage`.
- [x] On load the page requests `GET /api/feature-flags` and renders exactly
      one row per flag: the key as its visible name and a stylized checkbox
      matching the boolean value; a loading state shows while fetching and an
      error state when the fetch fails.
- [x] The page renders in the light theme using the Phase 3 tokens.
- [x] Clicking a checkbox sends `PATCH /api/feature-flags/:name` with the
      opposite boolean; on 200 the list updates from the returned full object
      without a refetch; on failure an error is surfaced and the checkbox
      shows the unchanged server-side value.
- [x] E2E and unit coverage for all of the above is green;
      `npm run typecheck` and `npm run lint` pass.

### Phase 5: Admin controls — delete buttons and creation form

**Goal:** The admin (session email matching `VITE_ADMIN_EMAIL` after
normalization) sees a delete button on every flag row and the flag-creation
form; non-admin signed-in users see neither while keeping the list and
toggles; delete/create flows update the list from the backend's full object
and surface failures (including the 409 duplicate).

**Affects:** frontend (page View/Presenter, env typing)

**Tasks:**

- [x] Write the tests first (red): extend the E2E spec with the admin flows —
      signed in as `!23admin@example.com`, every row shows a delete button and
      the creation form is visible; a non-admin signed-in visit shows neither;
      creating a uniquely named flag (e.g. `e2eAdminFlag<timestamp>`) adds its
      row; deleting it removes the row; creating a duplicate of an existing
      name surfaces an error and leaves the list unchanged. Add the unit
      suites below.
- [x] Declare `readonly VITE_ADMIN_EMAIL?: string` in the `ImportMetaEnv`
      interface of `web/src/vite-env.d.ts` (following the existing
      `VITE_API_URL` entry).
- [x] Add the admin check as a page utility
      (`web/src/pages/AdminPage/utils/`, exported through its `index.ts`):
      normalized comparison (trim + lowercase, matching the backend's
      `normalizeEmail` rule) of the session email from `selectSessionEmail`
      against `import.meta.env.VITE_ADMIN_EMAIL`; the Presenter exposes the
      prepared `isAdmin` flag (an unset variable or absent session is never
      admin).
- [x] Wire the delete button per row (rendered only when `isAdmin`) to a
      Presenter handler running `deleteFeatureFlag`; on success the flag
      disappears via the returned full object; on failure `notify.error`
      surfaces the message and the flag stays.
- [x] Build the creation form (rendered only when `isAdmin`): name text input,
      initial-value stylized checkbox, submit button; an empty or
      whitespace-only name cannot be submitted (submit disabled and guarded in
      the Presenter); submit runs `createFeatureFlag(name, value)`, on success
      the new flag appears from the returned object and the form resets; on
      409/400/other failures the error is surfaced and the list stays
      unchanged.
- [x] Add the unit suites in `web/src/pages/AdminPage/tests/`: admin-check
      normalization (`!23admin@example.com` matches with surrounding
      whitespace/case variants; other emails and unset env do not); control
      visibility (admin vs non-admin); delete success/failure; create
      success, duplicate-name error, empty-name prevention — Tasks stubbed,
      asserting the Presenter's public interface per the architecture's test
      rule. The page View was split into page-owned child components
      (`FlagListPanel`, `CreateFlagPanel`, `AdminSidePanel`, and the shared
      `components/AdminToggle`) to stay within the 120-line lint cap, following
      the component-organization rules.

**Tests:**

- [x] E2E admin flows (written first): admin controls visible for
      `!23admin@example.com` and hidden for a non-admin; create → row appears;
      delete → row disappears; duplicate create → error, list unchanged.
- [x] Unit: admin-check utility (normalization, unset variable), `isAdmin`
      visibility, delete and create flows including failure paths.

**When ready:**

The full PRD behavior works end to end: `npm run test:e2e` passes including
the admin specs, all web unit suites are green, and `npm run typecheck`,
`npm run lint` and `npm run test` pass across both workspaces.

**Acceptance Criteria:**

- [x] When the session email matches `VITE_ADMIN_EMAIL` (compared after trim +
      lowercase), every flag row shows a delete button and the page shows the
      creation form; for any other signed-in email neither is rendered while
      the list and toggles remain fully usable.
- [x] Clicking delete sends `DELETE /api/feature-flags/:name`; on 200 the flag
      is gone from the rendered list (updated from the returned full object);
      on failure an error is surfaced and the flag remains listed.
- [x] Submitting the form with a non-empty name and an initial boolean sends
      `POST /api/feature-flags` with `{ name, value }`; on 200 the new flag
      appears; an empty name cannot be submitted client-side; on 409 or any
      other failure an error is surfaced and the list stays unchanged.
- [x] The admin check reads `VITE_ADMIN_EMAIL` from `web/.env` (Phase 1), and
      the backend remains the real enforcement — a non-admin's hand-crafted
      `POST`/`DELETE` still answers 403.
- [x] `npm run typecheck`, `npm run lint`, `npm run test` and
      `npm run test:e2e` pass.

### Phase 6: Delete confirmation modal

> Revises the Phase 5 delete flow: deleting no longer runs on the first
> click. Phases 1–5 stay in place as delivered; this phase inserts the
> confirmation step in front of the existing `deleteFeatureFlag` Task.

**Goal:** An admin click on a delete button opens a light-themed confirmation
modal naming the flag; only confirming sends `DELETE`. Cancel, the close
control, Escape and the backdrop leave the flag untouched; a failed confirmed
delete surfaces an error and keeps the row. The modal is designed on the
canvas and implemented with the shared `ui-kit/Modal`, extended with a
light tone.

**Affects:** frontend (page View/Presenter, shared Modal primitive), design
canvas

**Tasks:**

- [x] Write the tests first (red): update the admin E2E flow so deleting goes
      through the dialog — clicking delete opens a dialog naming the flag,
      Cancel keeps the row, Escape closes without deleting, confirming removes
      it — and extend the unit suites for dialog visibility, no `DELETE`
      before confirmation, Cancel/close, confirm, failure and the non-admin
      case.
- [x] Update the canvas: add the delete-confirmation modal state to
      `Desktop — Admin Panel` in the same light theme (title, flag name,
      Cancel and Delete actions, scrim), keep the document root clean, and
      add any new token to both `tokens.css` and the canvas `Design System`
      frame.
- [x] Extend the shared `ui-kit/Modal` with an optional `tone` — `'dark'`
      stays the default and the light tone uses the admin light tokens for the
      panel and close control (the shared scrim stays) — without changing the
      existing Escape, scrim-click or close behavior and its current suite.
- [x] Add `flagToDelete: string | null` to `useAdminPage` with
      `onRequestDelete(name)` (opens the dialog), `onCancelDelete()` (closes
      without a request) and `onConfirmDelete()` (closes and runs the existing
      `deleteFeatureFlag`, toasting on failure). Keep the delete path gated by
      `isAdmin`.
- [x] Create the page-owned `DeleteFlagDialog` (shared `Modal` with the light
      tone, a title naming the flag, Cancel and Delete actions styled for the
      light theme), render it from `AdminPage` only when
      `isAdmin && flagToDelete !== null`, and change the row delete button to
      open the dialog instead of deleting.

**Tests:**

- [x] E2E admin flow (written first): the delete button opens a dialog naming
      the flag; Cancel closes it and the flag stays; Escape closes it and the
      flag stays; confirming removes the row; the existing create/duplicate
      flows stay green.
- [x] Unit: the dialog opens with the flag name; no `DELETE` is dispatched
      before confirmation; Cancel/close leaves the store and API untouched;
      confirm sends `DELETE`, closes and removes the flag on success; failure
      closes, toasts and keeps the flag; non-admins can never open it; the
      Modal's default tone is unchanged.

**When ready:**

Clicking a flag's delete button shows the confirmation modal; all dismissal
paths leave the flag in place, confirming deletes it, and failures are
reported without losing the row. The canvas shows the modal state, and
`npm run typecheck`, `npm run lint`, `npm run test` and `npm run test:e2e`
pass.

**Acceptance Criteria:**

- [x] Clicking a delete button (admin) opens a modal dialog that names the
      flag and offers Cancel and Delete actions; no `DELETE` request is made
      until the action is confirmed.
- [x] Cancel, the close control, Escape and a backdrop click all close the
      dialog without a request; the flag remains listed and no error is
      shown.
- [x] Confirming sends `DELETE /api/feature-flags/:name`, closes the modal,
      and on the 200 response the row is gone from the rendered list (updated
      from the returned full object); on failure an error is surfaced and the
      row stays.
- [x] The modal renders in the AdminPage light theme, matches the canvas
      design, and cannot be opened by a non-admin (no delete buttons render).
- [x] Updated unit and E2E coverage is green; `npm run typecheck`,
      `npm run lint`, `npm run test` and `npm run test:e2e` pass.
