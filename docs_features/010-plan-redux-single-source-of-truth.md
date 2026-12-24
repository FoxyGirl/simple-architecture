# Plan: Redux Store as the Single Source of Truth for View State

**PRD:** docs_features/010-prd-redux-single-source-of-truth.md

**Date:** 2026-11-26

> **Approach.** The feature is a frontend-only refactor with a hard
> behavior-preservation gate: the existing Playwright specs
> (`e2e/url-sync.spec.js`, `e2e/favorites.spec.js`) and the external
> assertions of the reworked unit suites must pass unchanged. Phase 1 is the
> tracer bullet — the documentation amendment that unblocks the new ownership
> rule, plus the shared pure foundation (the `ALL_GENRES` constant and the
> URL codec with selection transitions) moved out of `pages/` so the Entity
> may consume it; the app keeps working exactly as before. Phase 2 adds the
> `selection` region to the `shows` Entity slice with boot-time initialization
> from `window.location` (still unconsumed, fully tested). Phase 3 flips the
> HomePage onto the
> store-driven flow: one task per interaction (dispatch + load), explicit
> `syncUrl` in the handlers, mount/history synchronization as the only
> remaining URL -> store path, and `useUrlSearchState` deleted. Phase 4
> applies the same pattern to the Favorites page and removes
> `useUrlFavoriteState`. Every phase leaves the app fully functional, so work
> can stop after any completed phase.
>
> **Testing.** Red -> green per AGENTS.md: each phase writes its automated
> tests before the implementation. No new E2E is required — the behavior is
> contractually identical, so the existing E2E specs run as the regression
> gate in Phases 3 and 4. Unit/component suites keep rendering inside
> `MemoryRouter`: `window.location` is empty there, so the mount-time URL ->
> store synchronization (not the boot-time slice initialization) hydrates the
> store in tests; the initialization functions are covered separately as pure
> functions against a stubbed location.
>
> **Key decisions (recorded, user-approved):**
>
> - The store is the single source of truth; the URL is a secondary mirror.
>   `docs/architecture.md` and `AGENTS.md` are amended first (Phase 1) since
>   the current Entity wording forbids URL-derived state.
> - URL synchronization is explicit: each Presenter handler calls
>   `syncUrl(next, 'push' | 'replace')` with the same `next` state it hands to
>   the task — no store-observation effect derives the URL, so push/replace
>   intent stays visible at the call site. History semantics are preserved:
>   search commit/clear and the unknown-genre correction replace; genre/page
>   changes push; Favorites writes carry `location.state`.
> - Selection transitions (`withSearch` resets genre/page, `withGenre` resets
>   page, `withPage`) are pure helpers in `~/utils` shared by the Presenter
>   (for `syncUrl`) and the tasks (for the dispatch), so store and URL can
>   never disagree about the next state.
> - Tasks receive the next state as an explicit argument and dispatch it
>   (`replaceSearchState` / `replaceFavoritesPage`) before loading —
>   compliant with "Presenters never dispatch, tasks never read the store".
>   `applySearchState` with an empty search dispatches the idle state and
>   aborts the in-flight fetch, returning `{ status: 'idle' }`.
> - Domain slice shape: the `shows` Entity holds `{ selection, result }` —
>   the URL-derived selection region and the verbatim `SearchPage` payload
>   region. `replaceSearchResult` replaces only `result`, `replaceSearchState`
>   only `selection`, so a response can never wipe the selection the run was
>   issued for; the nesting also keeps the payload verbatim and names the
>   requested page (`selection.page`) apart from the served page
>   (`result.page`). This is a deliberate refinement of the PRD wording
>   "a new Entity slice": the selection lives inside the domain slice instead
>   of a separate top-level slice, so the store keeps the `shows` /
>   `favorites` / `session` shape and the Favorites selection mirrors it as
>   `favorites.selection`.
> - Boot-time initialization: `shows.selection` starts at
>   `initializeSearchState()` = `parseSearchState(window.location.search)`;
>   `favorites.selection.page` starts at `initializeFavoritesSelection()`
>   (parses the `page` parameter only when `window.location.pathname` is the
>   `/favorites` route, otherwise 1). `clearFavorites` resets the region to
>   `{ page: 1 }`.
> - Duplicate-request protection: the mount/history synchronization effect
>   dedupes through a Presenter-held `lastLoadedRequest` (`isSameRequest`) /
>   `lastLoadedPage` reference, so boot initialization + mount sync + handler
>   calls produce at most one request per view.
> - The unknown-genre correction and the favorites out-of-range page
>   correction stay Presenter-side decisions (replace writes) driven by the
>   task result / loaded page count, as today.
> - `useSearchDraft` (input draft, debounce, focus) is unchanged local
>   Presenter state; only its commit target changes from a URL write to
>   task + `syncUrl`.
> - Pass-through reduction: `ResultsFrame` gets a `useResultsFrame`
>   presenter that reads the shows + search selectors itself, so the
>   intermediate `ShowSearchResults`/`ResultsFrame` stop forwarding `data`,
>   `selection`, and `queryEcho`. The shared leaf components — including
>   `Pagination`, which the Favorites page also uses against a different
>   slice with a derived page count — stay prop-driven, and `isSelectionLoad`
>   stays a single page-level derivation passed down instead of being
>   recomputed per leaf. `pageCount`/`totalCount` are already Entity data
>   (`selectPageCount`/`selectTotalCount`); this step changes who reads them,
>   not where they live.
>
> **Constraints carried through every phase:** source files <= 120 lines
> (ESLint `max-lines`), TypeScript strict (`noUncheckedIndexedAccess`,
> `verbatimModuleSyntax`, `erasableSyntaxOnly`), object shapes as `type`
> aliases in the owning `types.ts`, extensionless import specifiers, `index.ts`
> barrels, Views never touching the router or the store, the Entity never
> importing from `pages/`, Tasks plain functions with explicit arguments,
> navigation only at Presenter level, the React memoization rules of
> `rules/react-memoization.md`, and no commits (the user commits). No visual
> changes: the pen.dev canvas is untouched.

## Implementation Phases

### Phase 1: Documentation amendment and shared pure foundation

**Goal:** The new ownership rule is documented, and every pure helper the
Entity and the Presenters must share (`ALL_GENRES`, the URL codec, the
selection transitions) lives in a shared location with unit tests. The app
behavior is unchanged.

**Affects:** frontend (docs + shared modules only)

**Tasks:**

- [x] Amend `docs/architecture.md`: the Entity owns the URL-derived selection
      state (search/genre/page, favorites page) alongside backend-owned
      payloads; the URL is a secondary mirror written by the Presenter and
      read only to initialize the store on load and to synchronize it on
      history navigation; selection-changing tasks dispatch the next state
      and load the data in one operation. Update the State line in `AGENTS.md`
      (the `shows.selection` / `favorites.selection` regions).
- [x] Write the tests first (red): port `pages/HomePage/tests/urlState.test.ts`
      to `web/src/utils/tests/search-url.test.ts` against the new string-based
      `parseSearchState(search: string)` signature, and add cases for
      `withSearch` / `withGenre` / `withPage` / `isSameSearchState`.
- [x] Create `web/src/constants.ts` with `ALL_GENRES`; re-export it from
      `pages/HomePage/ShowSearchResults/constants.ts` so existing consumers
      (GenreFilter, ResultsHead) are untouched.
- [x] Move `parseSearchState`, `serializeSearchState`, `toRequest`,
      `isSameRequest`, `hasSearchParams` from `pages/HomePage/logic/urlState.ts`
      into `web/src/utils/search-url.ts`, publish them through the `~/utils`
      barrel, and delete `urlState.ts`; repoint the HomePage imports.
- [x] Add the transition helpers to `web/src/utils/search-url.ts`:
      `withSearch(state, query)` (resets genre/page), `withGenre(state, genre)`
      (resets page), `withPage(state, page)`, `isSameSearchState(a, b)`.

**Tests:**

- [x] `utils/tests/search-url.test.ts` covers parse (defaults for missing and
      invalid values), serialize (default omission), `toRequest`,
      `isSameRequest`, `hasSearchParams`, and all four transition helpers
      (the transitions live in the sibling `search-state.test.ts` suite to
      stay within the 120-line limit).
- [x] All pre-existing suites (`npm run test`) pass with the relocated
      imports; the ported assertions are unchanged in substance.

**When ready:** `npm run typecheck`, `npm run lint`, `npm run test` pass;
`pages/HomePage/logic/urlState.ts` no longer exists; documentation states the
store-ownership rule; runtime behavior is identical (no E2E change needed).

**Acceptance Criteria:**

- [x] `docs/architecture.md` and `AGENTS.md` describe the store as the owner
      of the synchronized selection state and the URL as its secondary mirror.
- [x] `ALL_GENRES` and the URL codec live outside `pages/` and are importable
      by the Entity without violating the dependency direction.
- [x] The transition helpers encode the reset rules (search resets
      genre/page; genre resets page) and are unit-tested.
- [x] `npm run typecheck`, `npm run lint`, `npm run test` pass.

### Phase 2: Selection region in the shows Entity with boot-time URL initialization

**Goal:** The `shows` Entity slice gains a `selection` region holding the
applied HomePage selection (`{ search, genre, page }`), initialized from
`window.location.search` when the store is created, next to the existing
`result` region (`SearchPage`, stored verbatim). `replaceSearchState` writes
only `selection` and `replaceSearchResult` only `result`. Not yet consumed by
Presenters; the app behavior is unchanged.

**Affects:** frontend (`web/src/store/shows/`)

**Tasks:**

- [x] Write the tests first (red) in
      `web/src/store/shows/tests/showsSelection.test.ts` and update
      `showsEntity.test.ts`: `replaceSearchState` replaces the whole selection
      without touching the result, `replaceSearchResult` replaces the result
      without touching the selection; selection selectors return the stored
      values; `initializeSearchState()` parses a stubbed
      `window.location.search` (via `history.replaceState`), including
      defaults for missing/invalid parameters.
- [x] Reshape `web/src/store/shows/types.ts` into
      `ShowsState = { selection: SearchState; result: SearchPage }`
      (`SearchState` stays owned by `~/utils/search-url.ts` next to the codec
      it belongs to — import it, do not redeclare it).
- [x] Add `web/src/store/shows/initialize.ts` with
      `initializeSearchState(): SearchState` calling
      `parseSearchState(window.location.search)` from `~/utils`.
- [x] Reshape `web/src/store/shows/showsSlice.ts`: initialState
      `{ selection: initializeSearchState(), result: EMPTY_RESULT }`,
      reducers `replaceSearchResult` (assigns `state.result`) and
      `replaceSearchState` (assigns `state.selection`); add the selection
      selectors (`selectSearchState`, `selectSearchQuery`,
      `selectSearchGenre`, `selectSelectedPage`) to `selectors.ts` and
      repoint the result selectors to `state.shows.result`; publish through
      `store/shows/index.ts`.
- [x] Keep the store at three reducers (`shows`, `favorites`, `session`) and
      re-export the new actions/selectors/initializer from
      `web/src/store/index.ts`; update the singleton store smoke test and the
      isolated entity test stores for the nested shape.

**Tests:**

- [x] `showsSelection.test.ts` green: selection reducer, selection selectors,
      initialization from a stubbed location, default fallbacks, plus a
      module-reset test proving the region seeds itself from the boot URL.
- [x] `showsEntity.test.ts` green: the two regions are separate, the result
      is stored verbatim, a landing result leaves the selection identity
      untouched.
- [x] The existing store and app suites still pass.

**When ready:** The store boots with `shows.selection` parsed from the browser
URL; `npm run typecheck`, `npm run lint`, `npm run test` pass; no Presenter
reads or writes the selection region yet.

**Acceptance Criteria:**

- [x] On app boot `shows.selection` equals `parseSearchState(window.location.search)`.
- [x] `replaceSearchState` touches only `selection`; `replaceSearchResult`
      touches only `result`; the two regions can never overwrite each other.
- [x] Selectors expose the selection (`search`, `genre`, requested `page`)
      and the verbatim result separately.
- [x] The slice imports nothing from `pages/` and contains no presentation
      logic; the store keeps the `shows` / `favorites` / `session` shape and
      existing behavior and suites are unaffected.

### Phase 3: HomePage store-driven flow

**Goal:** Every HomePage interaction goes through the store: handlers compute
the next selection with the shared transition helpers, write the URL via
explicit `syncUrl`, and run `applySearchState` (dispatch + load in one task).
Mount/history synchronization replaces the URL-observation trigger;
`useUrlSearchState` is deleted. The results subtree stops receiving store data
through props: a `useResultsFrame` presenter reads the shows and search
selectors, so `ShowSearchResults`/`ResultsFrame` no longer pass `data`,
`selection`, or `queryEcho` through, while the shared leaf components stay
prop-driven. User-visible behavior is identical.

**Affects:** frontend (`web/src/pages/HomePage/`)

**Tasks:**

- [x] Write the task tests first (red) in
      `pages/HomePage/logic/tasks/tests/applySearchState.test.ts` (stub
      `requestJson`): dispatches `replaceSearchState(next)` before fetching;
      fetches `toRequest` of `next`; empty search dispatches idle, aborts the
      in-flight fetch, and returns `{ status: 'idle' }` without a request.
- [x] Implement `pages/HomePage/logic/tasks/applySearchState.ts` and add
      `SearchApplyResult = ShowsFetchResult | { status: 'idle' }` to
      `pages/HomePage/types.ts`; `fetchShowsPage` / `abortShowsFetch` stay
      unchanged.
- [x] Add `logic/useSearchState.ts` (reads `selectSearchState`) and
      `logic/useUrlSync.ts` (`useSyncUrl` writes the URL;
      `useUrlSync` restores the store on mount/history navigation). The
      restore effect listens only to the URL string and reads the latest
      selection/runner through a ref, so a store write that lands a render
      before the router update is never reverted; `useShowsRequest.run`
      dedupes the state the page already applied (same `isSameRequest`
      bookkeeping, one place). Deleted `logic/useUrlSearchState.ts`.
- [x] Simplify `logic/useShowsRequest.ts`: `runRequest(next, options?)` applies
      the selection through the Task and writes status/errorMessage/
      `lastSuccessQuery`, reporting `onGenreUnavailable`; `retry` re-issues the
      last run past the dedupe; `abortSearch` discards the fetch and forgets
      the run so its re-issue is never deduped.
- [x] Rewire `logic/useHomePage.ts` handlers to the pattern
      `const next = withX(searchState, v); syncUrl(next, mode); run(next);`
      for `selectGenre` (push), `selectPage` (push), debounced search commit
      (replace, via `withSearch`) and `clearSearch`; the genre-unavailable
      correction keeps the query/page and replaces the genre parameter. The
      handlers live in `logic/useSelectionActions.ts` to stay within
      `max-lines`. `useSearchDraft` keeps owning the draft, debounce, focus
      and unmount abort, its `applySearch` now targeting the selection Task.
- [x] Write the `useResultsFrame` tests first (red), then add the presenter
      (`ShowSearchResults/ResultsFrame/logic/useResultsFrame.ts`): it reads
      `selectShows`/`selectPage`/`selectPageCount`/`selectTotalCount`/
      `selectGenres` plus the search selectors and prepares the values
      `ResultsFrame` hands to its leaves — `totalCount`, `genres`, `genre`,
      `queryEcho`, and `page` (`isSelectionLoad ? selectedPage : storedPage`).
      `ResultsFrame` props are now `{ isSelectionLoad, onGenreSelect,
onPageSelect }`; `useShowSearchResults` exposes only a `hasFrame` render
      gate (`isEmptyResponse`/`isSuccess` stay internal); `ShowSearchResults`
      no longer passes `data`/`selection`/`queryEcho`.
- [x] Rework the HomePage suites to the new trigger model keeping external
      assertions (URL values, push/replace, rendering, abort/restoration):
      `useShowsRequest.test.ts` rewritten for the new API;
      `useShowSearchResults.test.tsx` switched to `hasFrame`;
      `urlSync`, `urlWrites`, `searchRestoration`,
      `searchInFlightRestoration`, `HomePage`, `searchFlow`,
      `searchRendering`, `selectionLoading` pass unchanged (no `home-flow`
      helper change needed — the mount effect reconciles the store).

**Tests:**

- [x] `applySearchState.test.ts` green (task runs without React).
- [x] `useResultsFrame` suite green: values come from the selectors, and the
      pagination page follows the selected page during a selection load
      instead of the stored response page.
- [x] `ShowSearchResults/tests/useShowSearchResults.test.tsx` updated to the
      `hasFrame` gate instead of the `frameData` payload.
- [x] Reworked presenter/component suites green, including: reload/deep-link
      loads exactly once, back/forward restores without an extra URL write,
      genre-unavailable correction keeps the replace-with-page-preserved
      behavior, clear aborts and idles.
- [x] `e2e/url-sync.spec.js` passes unchanged (`npm run test:e2e`, 39/39).

**When ready:** No effect observes the URL as the primary request trigger;
every interaction dispatches one state replacement and issues at most one
request; `npm run typecheck`, `npm run lint`, `npm run test`,
`npm run test:e2e` pass.

**Acceptance Criteria:**

- [x] HomePage Presenters read `search`/`genre`/`page` only through the
      `shows.selection` selectors.
- [x] `selectGenre`/`selectPage`/search commit/clear each produce exactly one
      `replaceSearchState` dispatch, at most one `/api/search` request, and
      one URL write with the previous push/replace semantics.
- [x] `useUrlSearchState.ts` is deleted; `useSearchDraft` behavior (draft,
      debounce, focus, unmount abort) is unchanged.
- [x] `ShowSearchResults` and `ResultsFrame` no longer pass `data`,
      `selection`, or `queryEcho` through: `useResultsFrame` reads the shows
      and search selectors, while the shared `Pagination`, `GenreFilter`,
      `ResultsHead`, and `ShowList` stay prop-driven and keep working on the
      Favorites page; `isSelectionLoad` remains a single page-level
      derivation rather than being recomputed in leaf presenters.
- [x] Status, error message, loading scope, and the input draft remain
      Presenter state, absent from Redux.
- [x] Existing E2E URL-sync scenarios pass without modification.

### Phase 4: Favorites page store-driven flow

**Goal:** The favorites list page number lives in a `selection` region of the
favorites Entity (boot-initialized from the URL on the `/favorites` route),
mirroring the shows Entity's shape; page selection runs through
`applyFavoritesPage` (dispatch + load) with explicit `syncUrl`
preserving `location.state`, and `useUrlFavoriteState` is deleted.
User-visible behavior is identical.

**Affects:** frontend (`web/src/store/favorites/`, `web/src/pages/FavoritesPage/`)

**Tasks:**

- [x] Write the Entity tests first (red) in
      `store/favorites/tests/favoritesSelection.test.ts` (selection region and
      boot initialization split into their own suite to stay within
      `max-lines`; `favoritesEntity.test.ts` only gains the new initial-state
      assertion): `replaceFavoritesSelection` writes `favorites.selection`
      without touching the payload; `selectFavoritesPage` exposes the page;
      `clearFavorites` resets the region to `{ page: 1 }`;
      `initializeFavoritesSelection()` parses the `page` parameter only for
      the `/favorites` boot path (stubbed `window.location`), otherwise 1,
      plus a module-reset test proving the boot seeding.
- [x] Extend the favorites slice/types/selectors with the
      `selection: { page: number }` region and `replaceFavoritesSelection`,
      leaving the list snapshot and the `pendingToggles` overlay untouched;
      update the `store/favorites` and root `store` barrels. The route path is
      the new shared `FAVORITES_PATH` constant in `~/constants`, also used by
      the route table in `App.tsx`.
- [x] Write the task tests first (red) in
      `pages/FavoritesPage/logic/tasks/tests/applyFavoritesPage.test.ts`
      (stub `requestJson`): dispatches the page before requesting, delegates
      to the existing fetch, returns the discriminated result; implemented
      `applyFavoritesPage.ts`.
- [x] Add `logic/useFavoritesUrlSync.ts` (`useSyncFavoritesUrl` writes the
      `page` with `state: location.state`; `useFavoritesUrlSync` runs the
      parsed URL page on mount/history navigation through a URL-only effect
      with a latest-state ref, mirroring the HomePage hook), and the
      out-of-range correction inside the presenter (after `hasLoaded`,
      `page > pageCount` -> select `pageCount` with a replace) with the
      `lastLoadedPage` dedupe living in `useFavoritesPage`.
- [x] Rewire `logic/useFavoritesPage.ts`: read the page via
      `selectFavoritesPage` (the `favorites.selection.page` region), derive
      `pageCount` from `selectFavoritesTotalCount` as today, and turn
      `selectPage` into `syncUrl(nextPage, 'push')` +
      `applyFavoritesPage(nextPage)` with local `isLoading`; the mount fetch
      targets the store page; deleted `logic/useUrlFavoriteState.ts`.
- [x] Rework the FavoritesPage suites keeping external assertions:
      `favoritesPagination.test.tsx`, `FavoritesPage.test.tsx`,
      `favoritesLoading.test.tsx`, the removal/toast suites pass unchanged;
      `favoritesHarness.tsx` only resets the selection for suite determinism,
      and `store/session/tests/sessionEntity.test.ts` gains the selection in
      the `clearFavorites` expectation (a required consequence of the shape).
- [x] Full verification sweep: `npm run typecheck`, `npm run lint`,
      `npm run test`, `npm run test:e2e` (including `e2e/favorites.spec.js`
      unchanged).

**Tests:**

- [x] Favorites Entity and `applyFavoritesPage` task suites green.
- [x] Reworked component suites green, including: deep link `/favorites?page=N`
      loads page N exactly once, back/forward restores the list without an
      extra URL write, out-of-range correction replaces to the last page,
      "Back to Home" navigation state survives page writes.
- [x] `e2e/favorites.spec.js` passes unchanged (39/39, exit 0).

**When ready:** Both pages are store-driven; `useUrlSearchState` and
`useUrlFavoriteState` no longer exist; all four verification commands pass.

**Acceptance Criteria:**

- [x] The favorites page number is stored in the `favorites.selection`
      region, initialized from the URL only when booting on `/favorites`, and
      read through `selectFavoritesPage`.
- [x] Page selection produces one dispatch, at most one `/api/favorites`
      request, and one push URL write carrying `location.state`; the write
      never touches the list snapshot or the pending overlay.
- [x] `useUrlFavoriteState.ts` is deleted; soft removal, optimistic toggle,
      and clamping behavior are unchanged.
- [x] `npm run typecheck`, `npm run lint`, `npm run test`, and
      `npm run test:e2e` pass.

## Coverage Check

- PRD "store holds selection / selectors" -> Phases 2, 3, 4.
- PRD "boot initialization from URL (both routes, defaults)" -> Phases 2, 4.
- PRD "unified task pattern, single dispatch, at most one request" ->
  Phases 3, 4.
- PRD "explicit URL sync, preserved push/replace and navigation state" ->
  Phases 1 (helpers), 3, 4.
- PRD "back/forward and mount synchronization, dedupe" -> Phases 3, 4.
- PRD "removal of `useUrlSearchState` / `useUrlFavoriteState`" -> Phases 3, 4.
- PRD "shared helpers relocated and tested" -> Phase 1.
- PRD "documentation amendments" -> Phase 1.
- PRD "status/error/draft stay Presenter-owned" -> Phase 3 (asserted),
  enforced in all presenter tasks.
- PRD "E2E unchanged, four verification commands pass" -> Phases 3, 4.
- Plan-level refinement (beyond the PRD): no store data passes through the
  HomePage presenters as props; `useResultsFrame` reads the selectors while
  the shared leaves stay prop-driven -> Phase 3.
- Plan-level refinement (beyond the PRD's "a new Entity slice" wording): the
  selection lives in a `selection` region of the domain slice — `shows` keeps
  `{ selection, result }`, `favorites` gains `selection` — so the store stays
  `shows` / `favorites` / `session` and the Favorites selection mirrors the
  shows shape -> Phases 2, 4.
