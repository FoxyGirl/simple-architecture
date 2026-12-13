# PRD: Admin Page for Feature Flags

**Date**: 2026-12-02
**Status**: Draft
**Revision**: 2026-12-02 — deleting a flag now requires a confirmation modal.

## Purpose

Users need a dedicated page to see and manage the server-side feature flags
exposed by the existing `/api/feature-flags` API (PRD 011): the `AdminPage` at
`/admin-panel` lists every flag with a stylized toggle checkbox, and grants the
admin — the email `!23admin@example.com`, configured through environment
variables — the additional ability to delete flags behind a confirmation step
and create new ones.

## User Scenarios

- Signed-out user opens `/admin-panel` -> the app redirects to the
  `SignInPage` (`/login`).
- Signed-in user opens `/admin-panel` -> the page fetches
  `GET /api/feature-flags` and renders one row per flag: the flag key as its
  name plus a stylized checkbox reflecting its current boolean value, in a
  light theme.
- Signed-in user clicks a flag's checkbox -> the flag's value is toggled
  through `PATCH /api/feature-flags/:name`, the checkbox shows the new state,
  and every client reading the list sees the change.
- Signed-in user toggles a flag while the request fails -> the failure is
  reported and the checkbox keeps the server-side value.
- Signed-in non-admin user views `/admin-panel` -> the flag list and toggles
  are available, but no delete buttons and no creation form are rendered.
- Admin user (signed in with the email from the admin environment variable)
  views `/admin-panel` -> every flag row additionally shows a delete button,
  and the page shows a form for creating new flags.
- Admin user clicks a flag's delete button -> a confirmation modal opens
  naming the flag; no deletion happens yet.
- Admin user dismisses the confirmation (Cancel, the close control, Escape or
  the backdrop) -> the modal closes, no request is sent and the flag stays.
- Admin user confirms the deletion -> the flag disappears from the list for
  everyone and the modal closes.
- Admin user's confirmed deletion fails -> the modal closes, the failure is
  reported and the flag stays listed.
- Admin user submits the creation form with a new name and an initial value
  -> the new flag appears in the list.
- Admin user submits the creation form with a name that already exists -> the
  duplicate is rejected with an error message and the list stays unchanged.
- Signed-in user opens `/admin-panel` while the flag list is loading -> a
  loading state is shown; if the fetch fails -> an error state is shown.

## In scope

- A new `AdminPage` in `web/src/pages/` rendered at the new route
  `/admin-panel`, following the documented View/Presenter architecture with
  the Redux store as the single source of truth.
- A route guard for `/admin-panel` in `App.tsx`: a user who has not
  authenticated via email is redirected to the `SignInPage` (`/login`) once
  the session state is ready.
- On page load, fetching the full flag list from `GET /api/feature-flags` and
  rendering each flag as a row: the flag key displayed as its name, plus a
  stylized checkbox (toggle) reflecting its current boolean value; loading
  and error states for the fetch.
- Toggling a flag: clicking its checkbox sends
  `PATCH /api/feature-flags/:name` with `{ value }`; on success the list
  updates from the full flag object returned by the backend (no refetch); on
  failure the error is surfaced and the checkbox keeps the server-side value.
- Client-side admin detection: the signed-in session email (normalized —
  trim + lowercase) is compared against the admin email exposed to the
  frontend via a `VITE_`-prefixed environment variable (`VITE_ADMIN_EMAIL`)
  in a gitignored `web/.env`.
- Admin-only controls, rendered only when the admin check matches:
  - a delete button per flag row that opens a light-themed confirmation
    modal naming the flag, with Cancel and Delete actions; no request is sent
    before confirmation; dismissing it (Cancel, the close control, Escape or
    the backdrop) leaves the flag untouched; confirming sends
    `DELETE /api/feature-flags/:name`, closes the modal, and on success the
    flag disappears from the list (updated from the returned full object); on
    failure the error is surfaced and the flag stays;
  - a creation form collecting a flag name and an initial boolean value,
    sending `POST /api/feature-flags`; on success the new flag appears in the
    list; on failure (e.g. 409 duplicate name, 400 invalid body) the error is
    surfaced and the list stays unchanged; an empty name cannot be submitted.
- Environment configuration:
  - `server/.env` defining `ADMIN_EMAILS=!23admin@example.com`, loaded by the
    server run script through Node's `--env-file` mechanism (no dotenv
    dependency);
  - `web/.env` defining `VITE_ADMIN_EMAIL=!23admin@example.com`;
  - `.gitignore` entries covering both `.env` files so neither the admin
    email nor the files themselves are ever committed.
- A light theme for this page: the `AdminPage` renders with light-themed
  colors (light background, dark text) independent of the rest of the app,
  using design tokens; any new tokens are added both to
  `web/src/styles/tokens.css` and to the pen.dev design canvas, and the
  `AdminPage` screen — including its delete-confirmation modal state — is
  added to the canvas per the design workflow.
- Automated tests per the repository conventions: test-first Vitest +
  Testing Library suites in the page's own `tests/` folder (guard, list
  rendering, toggle, admin-only controls, delete confirmation, create form
  errors) and Playwright E2E coverage of the main flows, including an admin
  session created with `!23admin@example.com`.

## Out of scope

- Making the app's behavior actually driven by the server flags: the
  hardcoded client constants (`isNeonCardsEnabled`, `isShowDetailsEnabled` in
  `web/src/constants.ts`) stay as they are; this feature only manages the
  server-side list.
- Any backend API change: the PRD 011 endpoints and their access model are
  used as they are.
- New navigation entry points (account-bar links, menus): the page is reached
  by its URL only.
- Persistence of flags (database, file) — the backend list remains in-memory
  and resets to the seeded state on server restart.
- Role management beyond the single admin email: no UI or endpoints to manage
  the admin allowlist, no multiple roles, no per-flag permissions.
- Passwords or email-ownership verification.
- Bulk operations, flag metadata (descriptions, timestamps), change
  history/audit, and user targeting.
- Confirmation dialogs for actions other than deleting a flag (toggling a
  value or creating a flag).
- Undo or restore after a confirmed deletion — deletion is immediate once
  confirmed.
- Theming changes to any other page, and a user-facing theme switcher.

## Technical limitations

- The backend API already exists (PRD 011, implemented): `GET` is public,
  `PATCH` requires any valid session, `POST`/`DELETE` require an admin
  session; every successful mutation answers 200 with the updated full flag
  object; errors are JSON `{ error }` with 400/401/403/404/409. No endpoint
  changes are needed for this feature.
- Flags live only in server process memory and reset to the seeded initial
  state (`isNeonCardsEnabled: true`, `isShowDetailsEnabled: true`) on every
  restart; the `AdminPage` reflects whatever the backend currently holds.
- Authentication is the existing email-only session cookie; the frontend
  session lives in the Redux store (`isSessionReady` / `isAuthenticated`) and
  is restored on boot — the route guard must reuse this state, matching the
  existing guard pattern in `App.tsx`. Note the requirement differs from
  `/favorites`, which redirects signed-out users to Home: `/admin-panel`
  redirects to the `SignInPage`.
- The client-side admin check is cosmetic: `VITE_ADMIN_EMAIL` is baked into
  the frontend bundle and sign-in has no ownership verification, so anyone
  who knows the admin email can sign in as admin. Real enforcement stays
  server-side through the `ADMIN_EMAILS` allowlist (a nominal protection
  already recorded in PRD 011). The UI check only decides which controls are
  rendered; the backend still answers 403 for non-admin `POST`/`DELETE`.
- The server reads configuration straight from `process.env` with no dotenv;
  the plan is Node 24's `--env-file` flag on the `tsx`-based server scripts
  (`server/package.json`: `server`, `start`). The flag must tolerate a
  missing `.env` (e.g. `--env-file-if-exists`) so CI, tests and fresh clones
  without the gitignored file keep working.
- Vite exposes only `VITE_`-prefixed variables to the browser, resolved at
  dev-server start / build time — changing `web/.env` requires a restart of
  the dev server.
- The Playwright E2E harness boots the backend itself with its own
  environment (`TVMAZE_BASE_URL` pointed at the stub) and does not currently
  set `ADMIN_EMAILS`; the E2E configuration must supply the admin email (and
  the frontend the `VITE_ADMIN_EMAIL` value) explicitly, since the gitignored
  `.env` files are not guaranteed to exist.
- `!23admin@example.com` passes the existing minimal email-shape validation
  (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`) on both frontend and backend — verified,
  no validation change needed.
- The app has no light theme today: `web/src/styles/tokens.css` and the
  pen.dev canvas define the existing (dark) token set only. A light-themed
  page needs new tokens, and per `AGENTS.md` every token must exist with
  identical names and values in both `tokens.css` and the canvas `Design
System` frame; styling goes through CSS Modules with generated `.d.ts`
  types.
- The shared `ui-kit/Modal` primitive owns the dialog behavior (portal,
  `role="dialog"`, Escape and scrim dismissal, close control) but its panel
  uses the app's dark surface tokens; the confirmation must render in the
  AdminPage light theme without altering the existing dark modal usages. The
  primitive has no focus trap or automatic initial focus — this iteration
  keeps that behavior and relies on Escape/close for keyboard dismissal.
- The confirmation is a deliberate-step safeguard, not an authorization
  control: the backend still enforces `DELETE` through `ADMIN_EMAILS`, and
  the client-side admin check remains cosmetic.
- Repository workflow constraints: test-first (red -> green), TypeScript
  strict mode with `noUncheckedIndexedAccess`, `type` aliases instead of
  `interface`, extensionless imports with the `~` alias, and
  `npm run typecheck` / `lint` / `test` passing before completion.

## Acceptance Criteria

- [ ] Navigating to `/admin-panel` while signed out (after the session state
      is ready) redirects to the `SignInPage` at `/login`; navigating there
      while signed in renders the `AdminPage`.
- [ ] On load, the page requests `GET /api/feature-flags` and renders exactly
      one row per flag in the response: the flag key as its visible name and
      a stylized checkbox whose state matches the flag's boolean value; a
      loading state is shown while fetching and an error state when the fetch
      fails.
- [ ] The `AdminPage` renders in a light theme (light background, dark text)
      driven by design tokens; every token it uses exists with identical
      names and values in both `web/src/styles/tokens.css` and the pen.dev
      design canvas.
- [ ] Clicking a flag's checkbox sends `PATCH /api/feature-flags/:name` with
      `{ "value": <the opposite boolean> }`; on the 200 response the list
      state updates from the returned full flag object without a refetch, and
      the checkbox reflects the new value.
- [ ] When a toggle request fails (network error or non-200 response), an
      error is surfaced to the user and the checkbox shows the flag's
      unchanged server-side value.
- [ ] When the signed-in session email matches the admin email (compared
      after trim + lowercase normalization), every flag row shows a delete
      button and the page shows the flag-creation form; for any other
      signed-in email, neither delete buttons nor the creation form are
      rendered, while the list and toggles remain fully usable.
- [ ] Clicking a delete button (admin) opens a modal dialog that names the
      flag and offers Cancel and Delete actions; no `DELETE` request is sent
      before the confirmation.
- [ ] Dismissing the confirmation — Cancel, the close control, Escape or a
      backdrop click — closes it without sending a request; the flag remains
      listed and no error is shown.
- [ ] Confirming the modal sends `DELETE /api/feature-flags/:name`, closes the
      modal, and on the 200 response the flag is gone from the rendered list
      (updated from the returned full object); on failure an error is surfaced
      and the flag remains listed.
- [ ] The confirmation modal renders in the AdminPage light theme and matches
      the design canvas; non-admin users cannot open it because no delete
      buttons are rendered for them.
- [ ] Submitting the creation form (admin) with a non-empty name and an
      initial boolean value sends `POST /api/feature-flags` with
      `{ name, value }`; on the 200 response the new flag appears in the
      list; submitting an empty name is prevented client-side; on a 409
      (duplicate name) or any other failure an error is surfaced and the list
      stays unchanged.
- [ ] `server/.env` sets `ADMIN_EMAILS=!23admin@example.com` and the server
      run scripts load it via Node's `--env-file` mechanism; signing in with
      `!23admin@example.com` yields a session that the backend accepts for
      `POST` and `DELETE /api/feature-flags`.
- [ ] `web/.env` sets `VITE_ADMIN_EMAIL=!23admin@example.com`, and the
      `AdminPage` admin check reads this variable.
- [ ] `.gitignore` excludes the environment files (`server/.env`, `web/.env`
      or an equivalent `.env` pattern); `git status` shows neither file, and
      the server and the test suites keep working when the files are absent.
- [ ] A signed-in non-admin receives no admin controls in the UI, and even a
      hand-crafted `POST`/`DELETE` request with a non-admin session is still
      rejected by the backend with 403 (existing PRD 011 behavior, verified
      unchanged).
- [ ] Automated coverage exists per the repository conventions: Vitest +
      Testing Library suites in the page's `tests/` folder for the guard,
      list rendering, toggle success/failure, admin-control visibility, the
      delete confirmation (open, cancel/close, confirm, failure) and the
      create flows, plus Playwright E2E for the redirect, the toggle flow, the
      admin flows including the confirmation modal, and the updated checks;
      `npm run typecheck`, `npm run lint` and `npm run test` pass.
