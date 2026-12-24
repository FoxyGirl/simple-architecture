# Plan: Server Feature Flags Route

**PRD:** docs_features/011-prd-server-feature-flags-route.md

**Date:** 2026-12-01

**Revision:** 2026-12-02 — new user requirement recorded in the PRD: only
admins may add or delete flags, while any signed-in user may modify flag
values. The implemented Phase 3/4 behavior (PATCH behind the admin allowlist)
is superseded by the new Phase 5; the checked Phase 3/4 items remain as the
historical record of what was built and verified at the time. The PRD was
revised the same day.

> **Approach.** Four backend-only phases, ordered so every phase leaves a
> workable API and green gates. Phase 1 is the tracer bullet: the seeded
> in-memory store plus the public `GET /api/feature-flags` — the minimal path
> that proves out the route folder, the barrel, the mount and the test seam.
> Phase 2 adds the public single-flag read. Phase 3 introduces the admin
> allowlist guard together with `POST` add, establishing the full rejection
> vocabulary (401 -> 403 -> 400 -> 409) that Phase 4 reuses for `PATCH` and
> `DELETE`; Phase 4 also proves the cross-cutting criteria (seed-flag
> regularity, global visibility) and closes with a re-check of every PRD
> acceptance criterion. The PRD contains no frontend work, so no phase
> touches `web/`. No new E2E spec is written: the feature has no UI and the
> PRD only requires the existing Playwright suite to remain unaffected — the
> final phase runs `npm run test:e2e` to prove it (recorded, not silently
> skipped).
>
> **Key decisions (recorded):**
>
> - **Route folder.** `server/routes/feature-flags/` mirrors the favorites
>   route: `featureFlags.ts` (router + handlers), `storage.ts` (plain object,
>   helpers, reset seam), `admin.ts` (allowlist helpers + the `requireAdmin`
>   guard), `types.ts` (`type FeatureFlags = Record<string, boolean>`),
>   `index.ts` barrel publishing the router and the storage seam; re-exported
>   from `server/routes/index.ts` and mounted with
>   `app.use('/api', featureFlagsRouter)` in `server/app.ts` — the single
>   composition point, no handler defined there.
> - **Seeded storage, restart equivalence.** `featureFlags` is seeded on
>   every process start with `isNeonCardsEnabled: true` and
>   `isShowDetailsEnabled: true`; the exported `resetFeatureFlags()` restores
>   that seed. Suites cannot restart the process, so clearing the seam is the
>   automated stand-in for the PRD's restart criterion — the technique the
>   existing app-level suites already use for `sessions` and
>   `favoritesByEmail` (`server/tests/favorites-probe.ts`).
> - **Admin allowlist.** `readAdminEmails()` parses `process.env.ADMIN_EMAILS`
>   per request — the lazy read of `server/tvmaze/tvmaze.ts` `baseUrl()`, not
>   the `createApp`-time read of `ALLOWED_ORIGINS` — so suites toggle the
>   variable per case without recreating the app. Entries split on commas,
>   normalize through `normalizeEmail` (trim + lowercase) and drop empties;
>   unset/empty -> no admins -> every write answers 403. The `requireAdmin`
>   guard resolves the session cookie through `@server/auth`
>   (`parseSessionCookie` + `resolveSessionEmail`), answers 401 `{ error }`
>   with no session and 403 `{ error }` when the email is not allowed,
>   otherwise returns the email — the favorites `requireEmail` guard extended
>   by one step.
> - **Check order.** session (401) -> allowlist (403) -> body validation (400)
>   -> resource state (409 for `POST`, 404 for `PATCH`/`DELETE`). The PRD
>   fixes the first three; validation running before the resource-state check
>   is recorded here, so a request that is both invalid and conflicting
>   answers 400. Every check happens before any storage change.
> - **Existence is own-property.** `hasFlag`/`getFlag`/`setFlag`/`removeFlag`
>   consult own properties only, so inherited names such as `toString` stay
>   "does not exist" (404).
> - **Mutation responses.** Every successful mutation answers 200 with the
>   updated full flag object — the favorites summary pattern, clients sync
>   without refetching.
> - **Test placement (user-confirmed; the PRD wording was aligned on
>   2026-12-01).** App-level supertest endpoint suites live in
>   `server/tests/app.featureFlags*.test.ts` sharing a
>   `server/tests/feature-flags-probe.ts` (login + cookie replay + flag
>   probes + store reset, the `favorites-probe.ts` pattern); unit suites for
>   the route's own code (storage, admin helpers) live in
>   `server/routes/feature-flags/tests/`. Test sessions are created through
>   the real `POST /api/auth/login`.
>
> **Constraints carried through every phase:** plain in-memory objects only —
> no database, no file persistence, no new runtime dependency (`express`
> stays alone); source files <= 120 lines (ESLint `max-lines`, test files
> included — split along the seams above rather than compress); TypeScript
> strict (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`,
> `erasableSyntaxOnly`); object shapes as `type` aliases in the route's
> `types.ts`; extensionless import specifiers with the `@server` alias;
> red -> green per `AGENTS.md`; `web/` untouched in every phase.

## Implementation Phases

### Phase 1: Seeded store and public list read (tracer bullet)

**Goal:** `GET /api/feature-flags` answers the full flag object — seeded with
`isNeonCardsEnabled: true` and `isShowDetailsEnabled: true` — to anyone,
without authentication, backed by a plain in-memory store whose exported
reset seam restores the seed. Delivers the route folder, barrel, mount and
test seams every later phase extends.

**Affects:** backend

**Tasks:**

- [x] Write the storage suite first (red),
      `server/routes/feature-flags/tests/storage.test.ts`: the fresh store
      holds exactly the two seeded flags, both `true`; `getAllFlags()` serves
      every value as a boolean; `resetFeatureFlags()` restores the seeded
      state after arbitrary mutations.
- [x] Write the app-level suite first (red),
      `server/tests/app.featureFlags.test.ts` (supertest against
      `createApp()`): `GET /api/feature-flags` answers 200 with the exact
      seeded object and needs no cookie; after mutating the store directly,
      resetting the seam makes the next GET answer the seeded state again
      (the restart stand-in).
- [x] Implement `server/routes/feature-flags/storage.ts`: the seeded
      `featureFlags: Record<string, boolean>`, `getAllFlags()`,
      `resetFeatureFlags()`, and the doc comment describing the in-memory and
      restart semantics (the favorites `storage.ts` pattern).
- [x] Implement `types.ts` (`type FeatureFlags = Record<string, boolean>`),
      `featureFlags.ts` (the router with the public list GET handler) and the
      `index.ts` barrel publishing the router plus the storage seam.
- [x] Re-export `featureFlagsRouter` from `server/routes/index.ts` and mount
      it with `app.use('/api', featureFlagsRouter)` in `server/app.ts`.
- [x] Verify: `npm run typecheck`, `npm run lint`, `npm run test` green;
      every pre-existing server suite passes untouched; `web/` has no diff.

**Tests:**

- [x] New storage unit suite: seeded content, boolean-only values, reset seam
      (red -> green).
- [x] New app-level suite: 200, exact seeded object, booleans only, no
      authentication required, restart equivalence through the seam (red ->
      green).
- [x] All pre-existing suites stay green; no E2E is added — the feature has
      no UI (recorded).

**When ready:**

A running server answers `GET /api/feature-flags` with the seeded flag object
for anyone; resetting the exported seam restores the seeded state; every gate
is green and nothing outside `server/routes/feature-flags/`,
`server/routes/index.ts`, `server/app.ts` and the new suites changed.

**Acceptance Criteria:**

- [x] `GET /api/feature-flags` answers 200 with an object holding exactly
      `isNeonCardsEnabled: true` and `isShowDetailsEnabled: true` on a fresh
      process, without authentication (supertest).
- [x] Every value in the served object is a JSON boolean (supertest).
- [x] The flags live in a plain in-memory object with an exported reset seam
      restoring the seeded state — the restart stand-in is covered by tests;
      `server/package.json` gains no dependency.
- [x] `npm run typecheck`, `npm run lint`, `npm run test` pass; pre-existing
      suites and `web/` are untouched.

### Phase 2: Public single-flag read

**Goal:** `GET /api/feature-flags/:name` answers the requested flag as a
single-key object (e.g. `{ "isNeonCardsEnabled": true }`) or 404 `{ error }`
for an unknown name — public, like the list read.

**Affects:** backend

**Tasks:**

- [x] Extend the storage suite first (red): `getFlag(name)` returns the
      boolean of a known own-property name and `undefined` for unknown ones,
      including inherited names such as `toString` (own-property lookup).
- [x] Extend the app-level suite first (red): without a cookie,
      `GET /api/feature-flags/isNeonCardsEnabled` answers 200 with exactly
      one key holding the flag's current boolean;
      `GET /api/feature-flags/noSuchFlag` and
      `GET /api/feature-flags/toString` answer 404 `{ error }`.
- [x] Implement `getFlag(name)` in `storage.ts` and the `GET /:name` handler
      in `featureFlags.ts` (200 single-key object / 404 `{ error }`).
- [x] Verify: `npm run typecheck`, `npm run lint`, `npm run test` green; all
      pre-existing suites pass untouched.

**Tests:**

- [x] Storage suite: `getFlag` known / unknown / inherited-name cases (red ->
      green).
- [x] App-level suite: 200 single-key shape, 404 for unknown names, both
      without authentication (red -> green).

**When ready:**

Both public reads work: the full list and one flag by name; unknown names
answer 404 with the `{ error }` envelope; no endpoint requires authentication
yet; every gate is green.

**Acceptance Criteria:**

- [x] `GET /api/feature-flags/:name` for an existing flag answers 200 without
      authentication, with a single-key object whose only key is the requested
      name and whose value is the flag's current boolean (supertest).
- [x] `GET /api/feature-flags/:name` for a name that does not exist — including
      a non-own-property name like `toString` — answers 404 with a JSON
      `{ error }` (supertest).
- [x] `npm run typecheck`, `npm run lint`, `npm run test` pass.

### Phase 3: Admin allowlist guard and POST add

**Goal:** `POST /api/feature-flags` adds a new flag for admins only: the
`ADMIN_EMAILS` allowlist guard (401 -> 403), body validation (400), the name
conflict (409) and 200 with the updated full flag object. The `requireAdmin`
guard built here is reused by Phase 4 unchanged.

**Affects:** backend

**Tasks:**

- [x] Write the admin-helper suite first (red),
      `server/routes/feature-flags/tests/admin.test.ts`: `readAdminEmails()`
      splits `ADMIN_EMAILS` on commas, normalizes every entry with
      `normalizeEmail`, drops empty entries and yields `[]` when the variable
      is unset or empty; allowlist matching is normalization-tolerant (the
      entry ` Admin@Example.com` admits `admin@example.com`); each case sets
      and restores `process.env.ADMIN_EMAILS` (`vi.stubEnv` or equivalent).
- [x] Extend the storage suite first (red): `addFlag(name, value)` stores a
      new entry; `hasFlag(name)` reports own-property existence.
- [x] Write the app-level POST suite first (red),
      `server/tests/app.featureFlagsAdmin.test.ts` with the shared
      `server/tests/feature-flags-probe.ts` (login + cookie replay + flag
      probes + store reset, the `favorites-probe.ts` pattern): admin add ->
      200 with the updated full object and the next public GET reflects it;
      existing name -> 409 unchanged; no session -> 401 unchanged; non-admin
      session -> 403 unchanged; invalid bodies (missing `name`, empty `name`,
      missing `value`, non-boolean `value`) -> 400 unchanged; unauthenticated
      requests with an invalid body -> 401; non-admin requests with an
      invalid body -> 403; unset/empty
      `ADMIN_EMAILS` with a valid session -> 403; the normalization-tolerant
      allowlist end to end (env entry ` Admin@Example.com`, session created
      for `admin@example.com`).
- [x] Implement `server/routes/feature-flags/admin.ts`: `readAdminEmails()`
      (per-request env read), `isAdminEmail(email)` and the `requireAdmin`
      guard returning the session email or short-circuiting with the 401/403
      `{ error }` answers and `null`.
- [x] Implement `addFlag`/`hasFlag` in `storage.ts` and the POST handler in
      `featureFlags.ts`: `requireAdmin` -> body validation -> conflict check
      -> add -> 200 `getAllFlags()`.
- [x] Verify: gates green; every touched file <= 120 lines (split the suites
      along the recorded seams if the budget forces it); pre-existing suites
      untouched.

**Tests:**

- [x] Admin-helper unit suite: parsing, normalization, unset/empty variable
      (red -> green).
- [x] Storage suite: `addFlag`/`hasFlag` cases (red -> green).
- [x] App-level POST matrix: 200/400/401/403/409, the check order, the empty
      allowlist, the end-to-end normalization case, and the store unchanged
      after every rejection (red -> green).

**When ready:**

Only allowlisted admins can add flags; every rejection path answers the
`{ error }` envelope in the recorded order and leaves the store untouched; an
addition is immediately visible through the public list read; every gate is
green.

**Acceptance Criteria:**

- [x] `POST /api/feature-flags` with an admin session cookie (normalized email
      listed in `ADMIN_EMAILS`) and a `{ name, value }` body adds the flag and
      answers 200 with the updated full flag object; the next unauthenticated
      GET reflects the addition (supertest).
- [x] POST with an admin session and an existing name answers 409 `{ error }`,
      store unchanged (supertest).
- [x] POST without a valid session answers 401; with a valid non-admin session
      answers 403; unauthenticated + invalid body answers 401; non-admin +
      invalid body answers 403; the store stays unchanged in every case
      (supertest).
- [x] With `ADMIN_EMAILS` unset or empty, every POST answers 403 even with a
      valid session cookie (supertest).
- [x] Allowlist matching is normalization-tolerant end to end (supertest).
- [x] POST with an invalid body (missing/empty `name`, missing/non-boolean
      `value`) from an admin session answers 400 `{ error }`, store unchanged
      (supertest).
- [x] `npm run typecheck`, `npm run lint`, `npm run test` pass.

### Phase 4: PATCH and DELETE, global visibility, final verification

**Goal:** The complete CRUD: `PATCH /api/feature-flags/:name` sets an existing
flag's value and `DELETE /api/feature-flags/:name` removes it — both
admin-guarded, 404 for unknown names, 200 with the updated full object. The
seeded flags are proven to be regular entries, global visibility across
clients is proven, and every PRD acceptance criterion is re-checked against
the finished route.

**Affects:** backend

**Tasks:**

- [x] Extend the storage suite first (red): `setFlag(name, value)` updates an
      existing own-property entry and reports unknown names without touching
      the store; `removeFlag(name)` drops an own-property entry and is a
      no-op for unknown names; both treat the seeded flags exactly like
      runtime entries.
- [x] Write the app-level suite first (red),
      `server/tests/app.featureFlagsMutations.test.ts` (reusing
      `feature-flags-probe.ts`): PATCH with an admin session -> 200 updated
      object with the new value; PATCH unknown name -> 404; PATCH invalid
      body (missing/non-boolean `value`) -> 400; DELETE with an admin session
      -> 200 updated object without the name; DELETE unknown name -> 404; 401
      without a session and 403 for a non-admin on both endpoints, including
      non-admin + invalid body -> 403; the store unchanged after every
      rejection.
- [x] Extend the same suite (red, split into a sibling file if the 120-line
      budget forces it): the seeded-flag mutations (`isNeonCardsEnabled` to
      `false`, deleting `isShowDetailsEnabled`) behave exactly like runtime
      flags; after each admin mutation, unauthenticated list and single-flag
      reads reflect it; resetting the seam restores both seeded flags
      (restart stand-in after mutations).
- [x] Implement `setFlag`/`removeFlag` in `storage.ts` and the PATCH and
      DELETE handlers in `featureFlags.ts`: `requireAdmin` -> body validation
      (PATCH) -> own-property existence (404) -> mutate -> 200
      `getAllFlags()`; update the route JSDoc to describe the full endpoint
      set, the admin guard and the reset seam.
- [x] Final verification: `npm run typecheck`, `npm run lint`,
      `npm run test` and `npm run test:e2e` (the existing Playwright suite
      must pass unchanged — the no-E2E-impact proof); re-check every PRD
      acceptance criterion against the finished route; `web/` has no diff
      across the whole feature.

**Tests:**

- [x] Storage suite: `setFlag`/`removeFlag` happy paths, unknown-name no-ops,
      seeded-flag regularity (red -> green).
- [x] App-level PATCH/DELETE matrix: 200/400/401/403/404 and the store
      unchanged after every rejection (red -> green).
- [x] App-level cross-cutting cases: global visibility through the public
      reads, seeded-flag mutations, restart equivalence through the seam
      (red -> green).
- [x] All pre-existing suites and the full Playwright suite stay green.

> **Phase 4 record (2026-12-01).** The 120-line budget split the route's body
> validators (`isFlagBody`, `isValueBody`) into a new
> `server/routes/feature-flags/validation.ts` seam — `featureFlags.ts` stays
> at 106 lines — and the cross-cutting cases live in the sibling
> `app.featureFlagsLifecycle.test.ts`, as the plan anticipated. The first
> full E2E run flaked once in the pre-existing `auth-guest.spec.js` (a
> signed-in banner leaked into its opening signed-out assertion); the spec
> passes standalone and the full suite passed unchanged on rerun (35/35,
> exit 0), so the no-E2E-impact proof stands — the flake is unrelated to
> this backend-only feature and is recorded, not fixed here.

**When ready:**

The full flag CRUD works under the admin guard; every PRD status code (200,
400, 401, 403, 404, 409) is exercised by the automated suites in their
conventional locations; all gates are green including the unchanged E2E
suite; every PRD acceptance criterion has been re-checked against the
finished route.

**Acceptance Criteria:**

- [x] `PATCH /api/feature-flags/:name` with an admin session and a
      `{ "value": <boolean> }` body changes the flag and answers 200 with the
      updated full object; an unknown name answers 404; an invalid body
      answers 400; no session answers 401; a non-admin session answers 403;
      the store stays unchanged after every rejection (supertest).
- [x] `DELETE /api/feature-flags/:name` with an admin session removes the flag
      and answers 200 with the updated object without the name; an unknown
      name answers 404; no session answers 401; a non-admin session answers
      403; the store stays unchanged after every rejection (supertest).
- [x] The two seeded flags are regular entries: they modify and delete exactly
      like flags added at runtime (supertest).
- [x] After a successful admin mutation, the next unauthenticated read (full
      list or single flag) reflects the new state; resetting the seam restores
      the seeded initial state (supertest).
- [x] All endpoints and status codes (200, 400, 401, 403, 404, 409) are
      covered by the app-level suites in `server/tests/` and the unit suites
      in `server/routes/feature-flags/tests/`.
- [x] `npm run typecheck`, `npm run lint`, `npm run test` pass, the existing
      Playwright E2E suite passes unchanged, `web/` has no diff, and every
      PRD acceptance criterion is re-checked.

### Phase 5: PATCH opened to any signed-in user (2026-12-02 revision)

**Goal:** Bring the route in line with the revised PRD:
`PATCH /api/feature-flags/:name` accepts a value change from any signed-in
user (a valid session, no `ADMIN_EMAILS` check), while `POST` and `DELETE`
stay admin-guarded and the public reads are unchanged. Until this phase is
done the implementation still enforces the old admin-only PATCH — the docs
and the code disagree, and this phase resolves it.

**Affects:** backend

**Tasks:**

- [x] Revise the app-level suite first (red),
      `server/tests/app.featureFlagsMutations.test.ts`: a PATCH from a
      signed-in non-admin with a valid body answers 200 with the updated full
      object (was 403); a PATCH from a non-admin with an invalid body answers
      400 (was 403 — the admin check no longer runs); the anonymous PATCH
      stays 401; the unknown-name 404 and the POST/DELETE 401/403 cases stay
      unchanged.
- [x] Extend `server/tests/app.featureFlagsAdmin.test.ts` first (red): with
      `ADMIN_EMAILS` unset or empty, a PATCH from any valid session still
      answers 200 while a POST from the same session answers 403.
- [x] Add the session-only guard in `server/routes/feature-flags/admin.ts`:
      `requireSession(req, res)` resolving the session email and answering
      401 `{ error }` or returning the email — the favorites `requireEmail`
      pattern, without the allowlist step; `requireAdmin` stays unchanged for
      POST/DELETE.
- [x] Switch the PATCH handler in `featureFlags.ts` from `requireAdmin` to
      `requireSession` and update the route JSDoc: PATCH requires any valid
      session, POST/DELETE require an admin session.
- [x] Verify: `npm run typecheck`, `npm run lint`, `npm run test` and
      `npm run test:e2e` green (the E2E suite unchanged), every touched file
      <= 120 lines, `web/` has no diff; re-check every revised PRD acceptance
      criterion against the finished route.

**Tests:**

- [x] Revised PATCH matrix: non-admin 200, non-admin invalid body 400,
      anonymous 401, unknown name 404, admin 200 unchanged (red -> green).
- [x] Admin-suite addition: PATCH works while the allowlist admits nobody,
      POST stays 403 (red -> green).
- [x] All POST/DELETE guard cases (401/403/400/409/404) and every
      pre-existing suite stay green; the full Playwright suite passes
      unchanged.

> **Phase 5 record (2026-12-02).** The 120-line budget shifted two case
> placements: the non-admin modify-200 case and the empty-allowlist case
> (POST and DELETE 403 vs PATCH 200) live in
> `app.featureFlagsLifecycle.test.ts` (107 lines) instead of the full
> `app.featureFlagsAdmin.test.ts` (112) and
> `app.featureFlagsMutations.test.ts` (119); the mutations suite keeps the
> revised anonymous-401 and non-admin-invalid-body-400 cases, and the admin
> suite stayed untouched. `requireAdmin` now delegates session resolution
> to the new `requireSession`, so all three writes share one 401 path. The
> first full E2E run flaked once with the known pre-existing
> `auth-guest.spec.js` signed-in-banner leak (the Phase 4 record's
> signature); the immediate rerun passed 35/35 with exit code 0.

**When ready:**

Any signed-in user can modify flag values (401 without a session, never 403),
add and delete remain admin-only with the unchanged rejection matrix, the
public reads are untouched, every gate including the unchanged E2E suite is
green, and the revised PRD acceptance criteria are re-verified.

**Acceptance Criteria:**

- [x] `PATCH /api/feature-flags/:name` with any valid session (a non-admin
      email, including while `ADMIN_EMAILS` is unset or empty) and a
      `{ "value": <boolean> }` body answers 200 with the updated full flag
      object, and anonymous reads reflect the change (supertest).
- [x] `PATCH` without a valid session answers 401; with an invalid body from
      a valid session answers 400; for an unknown name answers 404 — the
      store stays unchanged after every rejection; `PATCH` never answers 403
      (supertest).
- [x] `POST` and `DELETE` behave exactly as before: the 401 -> 403 -> 400 ->
      409/404 matrix stays green, and with `ADMIN_EMAILS` unset or empty both
      answer 403 for every session (supertest).
- [x] `npm run typecheck`, `npm run lint`, `npm run test` pass, the existing
      Playwright E2E suite passes unchanged, and `web/` has no diff.
