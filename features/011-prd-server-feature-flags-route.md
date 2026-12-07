# PRD: Server Feature Flags Route

**Date**: 2026-12-01
**Status**: Implemented
**Revision**: 2026-12-02 — access model refined at user request: only admins
may add or delete flags, while any signed-in user may modify flag values
(`PATCH`); the reads stay public.

## Purpose

The backend needs to expose feature flags — a single object mapping a feature
name to a boolean (e.g. `isNeonCardsEnabled: true`) — with endpoints to read
the full list or a single flag by name and to add, modify, and delete flags,
so that feature toggles have one server-side source of truth that clients can
fetch, any signed-in user can modify, and only admins can add or remove at
runtime.

## User Scenarios

- Client requests the feature flag list -> the backend answers with the full
  flag object; no authentication is required.
- Client fetches the list from a freshly started server -> the response
  contains the two initial flags, `isNeonCardsEnabled: true` and
  `isShowDetailsEnabled: true`.
- Client requests a single flag by name -> the backend answers with that flag
  as a single-key object, e.g. `{ "isNeonCardsEnabled": true }`; no
  authentication is required.
- Client requests a single flag name that does not exist -> the backend
  answers 404.
- Admin user (signed in with an email listed in `ADMIN_EMAILS`) adds a new
  flag -> the flag appears in the list, and the response carries the updated
  full flag object.
- Signed-in user (admin or not) modifies the value of an existing flag -> the
  list reflects the new value, and the response carries the updated full flag
  object.
- Admin user deletes an existing flag -> the flag disappears from the list,
  and the response carries the updated full flag object.
- Unauthenticated client attempts to add, modify, or delete a flag -> the
  backend answers 401 and the flag list stays unchanged.
- Signed-in non-admin user attempts to add or delete a flag -> the backend
  answers 403 and the flag list stays unchanged.
- Admin user attempts to add a flag whose name already exists -> the backend
  answers 409 and the flag list stays unchanged.
- Signed-in user attempts to modify, or an admin to delete, a flag name that
  does not exist -> the backend answers 404 and the flag list stays unchanged.
- Admin user sends an invalid add body (empty name, non-boolean value), or a
  signed-in user an invalid modify body -> the backend answers 400 and the
  flag list stays unchanged.
- Any client fetches the list after a successful mutation (an admin's add or
  delete, a signed-in user's value change) -> the fetch reflects the
  mutation; the flag list is shared by everyone.

## In scope

- A new feature-flags route in the Express backend, mounted under `/api`
  following the established route pattern (own folder under `server/routes/`,
  mounted in `server/app.ts`).
- A global flag set: one shared object mapping feature name (non-empty string)
  to boolean value, seeded in every fresh server process with the initial
  flags `isNeonCardsEnabled: true` and `isShowDetailsEnabled: true`.
- `GET /api/feature-flags` — public (no authentication), answers with the full
  flag object.
- `GET /api/feature-flags/:name` — public (no authentication), answers with
  the requested flag as a single-key object (e.g.
  `{ "isNeonCardsEnabled": true }`); answers 404 when the name does not exist.
- `POST /api/feature-flags` — adds a new flag from a `{ name, value }` body;
  requires a valid admin session cookie; answers 409 when the name already
  exists.
- `PATCH /api/feature-flags/:name` — sets the value of an existing flag from a
  `{ value }` body; requires a valid session cookie from any signed-in user
  (no admin check); answers 404 when the name does not exist.
- `DELETE /api/feature-flags/:name` — removes an existing flag; requires a
  valid admin session cookie; answers 404 when the name does not exist.
- Admin access control for the add and delete endpoints: the `ADMIN_EMAILS`
  environment variable holds a comma-separated allowlist of admin emails,
  matched against the session email after normalization (trim + lowercase) —
  the `process.env` configuration pattern of `ALLOWED_ORIGINS` and
  `TVMAZE_BASE_URL`; when it is unset or empty there are no admins and every
  add or delete answers 403, while value modification stays open to any
  signed-in user.
- Every successful mutation answers 200 with the updated full flag object, so
  clients sync without refetching (the favorites route pattern).
- Validation and error handling on the write endpoints: 401 with a JSON
  `{ error }` when the session is missing or invalid (all three writes), 403
  with a JSON `{ error }` when the session email is not in the admin
  allowlist (add and delete only), 400 with a JSON `{ error }` for invalid
  bodies — checked in this order, all before any storage change (the
  favorites route pattern).
- In-memory storage of the flag object in the server process, matching the
  existing favorites/cache storage approach, initialized with the two seeded
  flags on every process start.
- Automated supertest tests for every endpoint and status code, written
  test-first per the repository workflow.

## Out of scope

- Any frontend consumption or UI change: no client code reads the flags in
  this iteration, and no flag-driven behavior (e.g. neon cards) is rendered.
- Persistence of any kind (database, file): flags live only as long as the
  backend process runs.
- Per-user flag sets — there is a single global list.
- Role management beyond the `ADMIN_EMAILS` allowlist: a full RBAC model,
  endpoints or UI to manage the admin list, per-flag permissions.
- Passwords or email-ownership verification — the allowlist trusts the
  existing email-only sign-in as it is.
- Bulk operations (reading, adding, modifying, or deleting several flags in
  one request).
- Non-boolean flag values, flag metadata (descriptions, timestamps), change
  history/audit, and user targeting or segmentation.
- Enforcing a flag-name convention (e.g. the `is…Enabled` camelCase style of
  the example) beyond requiring a non-empty string.
- Seeded flags beyond the two initial ones (`isNeonCardsEnabled`,
  `isShowDetailsEnabled`).

## Technical limitations

- The backend is Express 5 (TypeScript ESM run with tsx, port 3001) and
  browsers call `/api` endpoints only; the new route must follow the
  established pattern: own folder under `server/routes/`, re-exported from
  `server/routes/index.ts`, mounted in `server/app.ts`.
- The project has no database: the flag object lives in server process memory,
  like the favorites and search-cache storages — runtime mutations are lost on
  server restart (the list returns to the seeded initial state) and it is not
  shared between multiple server instances.
- Authentication reuses the existing email-session cookie mechanism
  (`server/auth/`, the `parseSessionCookie` + `resolveSessionEmail` guard used
  by the favorites route); the `ADMIN_EMAILS` allowlist is this feature's only
  role mechanism — the project has no other admin/role concept — and it gates
  only add and delete, while value modification deliberately trusts any valid
  session. Because sign-in is email-only with no ownership verification,
  anyone who knows an admin address can sign in under it, so the allowlist is
  a nominal protection — acceptable for this test project and recorded here
  as a known limitation.
- The server reads configuration straight from `process.env` (no dotenv):
  `ADMIN_EMAILS` must be set in the process environment the same way as the
  existing `PORT`, `ALLOWED_ORIGINS` and `TVMAZE_BASE_URL` (npm script, CI,
  Playwright config for E2E).
- All requests pass through the existing app-level CORS origin guard in
  `server/app.ts`; the new route inherits it without changes.
- Repository workflow constraints: test-first (red -> green) per `AGENTS.md`;
  Vitest + supertest with app-level endpoint suites in `server/tests/` and
  unit suites for the route's own code in its own `tests/` folder;
  TypeScript strict mode with `noUncheckedIndexedAccess`; object shapes as
  `type` aliases in the route's `types.ts`; extensionless import specifiers
  with the `@server` alias.

## Acceptance Criteria

- [x] `GET /api/feature-flags` answers 200 with the full flag object without
      requiring authentication; on a fresh server process it answers the
      seeded initial object holding exactly `isNeonCardsEnabled: true` and
      `isShowDetailsEnabled: true`.
- [x] `GET /api/feature-flags/:name` for an existing flag answers 200 without
      requiring authentication, with a single-key object whose only key is the
      requested name and whose value is that flag's current boolean (e.g.
      `{ "isNeonCardsEnabled": true }`).
- [x] `GET /api/feature-flags/:name` for a name that does not exist answers
      404 with a JSON `{ error }`.
- [x] `POST /api/feature-flags` with an admin session cookie (a valid session
      whose normalized email is listed in `ADMIN_EMAILS`) and a body
      `{ "name": <non-empty string>, "value": <boolean> }` adds the flag and
      answers 200 with the updated full flag object containing the new flag.
- [x] `POST /api/feature-flags` with an admin session and a name that already
      exists answers 409 with a JSON `{ error }` and leaves the stored flags
      unchanged.
- [x] `PATCH /api/feature-flags/:name` with a valid session cookie (any
      signed-in user, admin or not) and a body `{ "value": <boolean> }`
      changes the value of the existing flag and answers 200 with the updated
      full flag object.
- [x] `PATCH /api/feature-flags/:name` with a valid session for a name that
      does not exist answers 404 with a JSON `{ error }` and leaves the stored
      flags unchanged.
- [x] `DELETE /api/feature-flags/:name` with an admin session cookie removes
      the existing flag and answers 200 with the updated full flag object that
      no longer contains the name.
- [x] `DELETE /api/feature-flags/:name` with an admin session for a name that
      does not exist answers 404 with a JSON `{ error }` and leaves the stored
      flags unchanged.
- [x] Each of the three mutating endpoints answers 401 with a JSON `{ error }`
      when the request carries no valid session cookie, and the stored flags
      stay unchanged; the session check runs first, so an unauthenticated
      request with an invalid body also receives 401.
- [x] The add and delete endpoints answer 403 with a JSON `{ error }` when the
      session is valid but its email is not in `ADMIN_EMAILS`, and the stored
      flags stay unchanged; the admin check runs before body validation, so a
      non-admin add or delete with an invalid body also receives 403. `PATCH`
      runs no admin check: a signed-in non-admin with a valid body receives
      200, and with an invalid body receives 400.
- [x] When `ADMIN_EMAILS` is unset or empty, every add and delete request
      answers 403 with a JSON `{ error }` even with a valid session cookie,
      and the stored flags stay unchanged; a valid session can still modify
      values through `PATCH` (200).
- [x] Allowlist matching is normalization-tolerant: `ADMIN_EMAILS` entries and
      the session email are compared in normalized form (trim + lowercase), so
      the entry ` Admin@Example.com` admits a session created for
      `admin@example.com`.
- [x] The mutating endpoints answer 400 with a JSON `{ error }` on invalid
      bodies from an authorized session — a missing or empty `name` or a
      non-boolean `value` for `POST` (admin session), a missing or
      non-boolean `value` for `PATCH` (any valid session) — and leave the
      stored flags unchanged.
- [x] The flag list is global: after a successful mutation — an admin's add or
      delete, or any signed-in user's value change — the next read from any
      client (authenticated or not, full list or single flag) reflects the new
      state.
- [x] The flags are stored in a plain in-memory object in the server process;
      no database or file persistence is involved, and after a server restart
      the flag list is reset to the seeded initial state.
- [x] Every value in the flag object served by the API is a JSON boolean.
- [x] The two seeded flags are regular entries: they can be modified and
      deleted like any added flag, and every endpoint treats them exactly as
      flags added at runtime.
- [x] All endpoints and their status codes (200, 400, 401, 403, 404, 409) are
      covered by automated supertest tests, placed per the repository
      convention: app-level endpoint suites in `server/tests/`, unit suites
      for the route's own code in the route folder's `tests/` directory.
- [x] `npm run typecheck`, `npm run lint`, and `npm run test` pass; the
      existing Playwright E2E suite remains unaffected.
