# PRD: Redux Store as the Single Source of Truth for View State

**Date**: 2026-11-26
**Status**: Implementation has been changed

## Purpose

The applied view state — the search term, genre filter, and results page on
the HomePage, and the list page on the Favorites page — currently lives in the
URL: every interaction writes query parameters first, and data requests are
triggered indirectly by observing URL changes, which forces deduplication and
correction effects and makes interaction logic hard to follow. This feature
makes the Redux store the single source of truth for these values, with the
URL as a secondary mirror that is written after store changes and only read
to initialize the store on page load, so interactions become simple
"update state -> sync URL -> load data" operations while all user-visible
behavior stays identical.

## User Scenarios

- User selects a genre filter -> the store selection updates (genre set, page
  reset to 1), the URL `genre` parameter is updated with a history push, and
  the corresponding results are loaded by the same operation.
- User switches to another results page -> the store page updates, the URL
  `page` parameter is updated with a history push, and that page is loaded.
- User types into the search field -> the input draft stays local; after the
  existing debounce the trimmed value is applied: the store selection updates
  (genre and page reset to defaults), the URL `search` parameter is written
  with a history replace, and results are loaded.
- User clears the search field -> the store selection returns to the idle
  state, the in-flight request (if any) is aborted, and the URL parameter is
  dropped with a replace after the debounce.
- User reloads the page or opens a shared/bookmarked URL -> the store is
  initialized from the URL parameters (defaults for missing or invalid
  values) and the described results or favorites list page load without extra
  user interaction.
- User presses the browser back/forward buttons -> the store is synchronized
  from the resulting URL and the corresponding view loads; no additional URL
  write is produced by the synchronization itself.
- User selects another favorites list page -> the store page updates, the URL
  `page` parameter of the Favorites route is updated with a history push
  (preserving the navigation state used by "Back to Home"), and that list
  page is loaded.
- User removes a show on the Favorites page -> the list is refetched for the
  current store page, with the existing backend clamping behavior when the
  last page shrinks unchanged.
- User lands on a favorites list page beyond the last page -> after the first
  loaded list reveals the page count, the selection is corrected to the last
  valid page (store and URL updated with a replace) as today.
- User edits the URL to contain an invalid value (`page=abc`, `page=0`, an
  unknown genre) -> the app falls back to the default for that parameter and
  does not crash.
- User navigates to the Favorites page and returns to the HomePage -> the
  search term, genre, page, and results are preserved through the URL
  parameters, as today.

## In scope

- A new Redux Entity slice owning the applied HomePage selection
  (`search`, `genre`, `page`), initialized from the browser URL when the
  store is created, updated only through dispatched state replacements, and
  exposed to Presenters through selectors.
- The Favorites list page number owned by the favorites Entity, initialized
  from the URL when the app boots on the Favorites route, updated through a
  dispatched action, and exposed through a selector.
- A unified task pattern for selection changes: one task call receives the
  next selection state, dispatches it to the store, and loads the
  corresponding data (shows page or favorites list page), returning the
  outcome to the Presenter; an empty search dispatches the idle state and
  aborts the in-flight fetch instead of loading.
- Explicit URL synchronization at the Presenter level after every
  store-changing interaction, preserving the current history semantics:
  debounced search writes and the unknown-genre correction replace the
  current entry; genre and page changes push; Favorites writes carry the
  current navigation state.
- URL -> store synchronization for history navigation (back/forward) and a
  mount-time load for the state the store already describes (reload / deep
  link), with deduplication so no interaction produces a duplicate request.
- Removal of the URL-first state hooks (`useUrlSearchState` on the HomePage,
  `useUrlFavoriteState` on the Favorites page) and of the URL-observation
  effect that is currently the only request trigger.
- Relocation of the pure helpers the Entity and the Presenters share (the
  `ALL_GENRES` constant, the URL parse/serialize codec, the selection
  transition rules such as "genre change resets page") to a shared location
  that respects the dependency rules (the Entity must not import from
  `pages/`).
- Amendments to `docs/architecture.md` and `AGENTS.md` recording the new
  ownership: the store is the single source of truth for the synchronized
  selection state, the URL is its secondary mirror and the initialization
  source on load.
- Reworked automated tests (unit/component) for the new state flow; existing
  Playwright E2E specs must pass unchanged as the behavior-preservation gate.

## Out of scope

- Any user-visible behavior change: URL parameter names, default-omission
  rules, push/replace history semantics, the 800 ms debounce duration,
  restoration behavior, and rendering all stay as they are.
- Moving request status, error messages, loading scope, the search input
  draft, or any other UI/request-scoped state into the Redux store — these
  remain Presenter-owned per the documented architecture.
- Changes to the backend (`/api/search`, `/api/favorites`), its caching,
  filtering, or pagination semantics.
- Changes to the session or favorites summary Entities, the optimistic
  toggle, or the soft-removal behavior.
- Visual or design changes (the pen.dev canvas is untouched).
- Any other state in the URL (sorting, scroll position) or persistence
  outside the URL and the store (no localStorage).

## Technical limitations

- The documented architecture (`docs/architecture.md`) currently states that
  the Entity stores backend-owned payloads verbatim and must not contain
  UI-related state, which formally forbids holding URL-derived selection
  state in the store; the documentation must be amended as part of this
  feature (approved by the user) before the implementation may proceed.
- Architecture rules that remain in force: Presenters never dispatch (tasks
  own `store.dispatch`), tasks never read the store (all data arrives as
  explicit arguments), navigation happens only at the Presenter level, the
  Entity is independent of Views/Presenters/Tasks.
- The Redux store is a singleton created at module import time, so
  initialization from `window.location` runs once at app boot; unit tests
  render inside `MemoryRouter`, where `window.location` does not reflect the
  router entries — the mount-time URL -> store synchronization must cover
  those environments, and the initialization function must be testable as a
  pure function.
- The Entity cannot import from `pages/`, so `ALL_GENRES` and the URL codec
  must move to shared locations (app-level constants / `utils/`) before the
  slice can use them.
- The existing fetch coordination (module-scope `AbortController` in
  `fetchShowsPage`, superseded-run handling, stale-response protection) is
  preserved; the new tasks build on it instead of replacing it.
- Both the boot-time store initialization and the mount synchronization can
  describe the same request; the implementation must deduplicate so a reload
  or back/forward navigation issues at most one request per view.
- Repository workflow constraints: test-first (red -> green) per `AGENTS.md`,
  TypeScript strict mode, ESLint `max-lines` of 120 per source file, the
  React memoization rules in `rules/react-memoization.md`, and object shapes
  as `type` aliases in the owning `types.ts`.
- Existing Playwright E2E specs (`e2e/url-sync.spec.js`, `e2e/favorites.spec.js`)
  assert the current URL and history behavior and must pass without
  modification; they are the acceptance gate for behavior preservation.

## Acceptance Criteria

- [ ] The Redux store holds the applied HomePage selection (`search`,
      `genre`, `page`) and the Favorites list page; the Presenters read these
      values through Redux selectors and never by parsing the URL for
      rendering or request building.
- [ ] On app boot the selection state is initialized from the current URL:
      HomePage values from the query parameters with the existing defaults
      (missing/empty `search` -> idle, missing `genre` -> "All genres",
      missing/invalid `page` -> 1); the favorites page from the `page`
      parameter when the boot route is `/favorites`, otherwise 1.
- [ ] Every selection-changing interaction (search commit, search clear,
      genre selection, page selection on either route) updates the store
      through a single dispatched state replacement and issues at most one
      data request.
- [ ] After each interaction the URL mirrors the new store state with the
      unchanged history semantics: debounced search writes and the
      unknown-genre correction replace the current entry; genre and page
      changes push; Favorites URL writes preserve the navigation state used
      by "Back to Home".
- [ ] Browser back/forward navigation synchronizes the store from the
      resulting URL and loads the corresponding data, without any additional
      URL write from the synchronization itself.
- [ ] Reloading or deep-linking a URL with parameters restores the view and
      loads the corresponding results/list page exactly once (no duplicate
      request from initialization plus mount synchronization).
- [ ] Invalid or missing parameters fall back to the existing defaults
      without errors; a genre absent from the fetched envelope is reset to
      "All genres" with a replace write, preserving the page.
- [ ] Request status, error message, loading scope, and the search input
      draft remain Presenter state and are not stored in Redux.
- [ ] `useUrlSearchState` and `useUrlFavoriteState` are removed, and no
      effect observes URL changes as the primary request trigger; requests
      are initiated by explicit task calls plus the mount/history
      synchronization.
- [ ] `docs/architecture.md` and `AGENTS.md` describe the store as the owner
      of the synchronized selection state and the URL as its secondary
      mirror and boot-time initialization source.
- [ ] The shared pure helpers (`ALL_GENRES`, URL codec, selection
      transitions) live outside `pages/HomePage/logic/` and are covered by
      unit tests in their new location.
- [ ] The new and reworked behavior is covered by automated tests:
      initialization functions, the search slice and the favorites page
      state, the selection tasks, the URL synchronization hooks, and the
      reworked HomePage/FavoritesPage presenter and component suites.
- [ ] The existing Playwright E2E specs pass unchanged.
- [ ] `npm run typecheck`, `npm run lint`, `npm run test`, and
      `npm run test:e2e` pass.
