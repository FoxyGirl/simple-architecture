# Plan: Ticket Purchase Flow

**PRD:** docs_features/017-prd-ticket-purchase-flow.md

**Date:** 2026-12-17

> Phases follow the repository workflow: tests first (red -> green),
> `npm run test:unit` while iterating, and `npm run test:all`,
> `npm run typecheck`, `npm run lint` green after each phase. Unit suites stay
> within the 3–5 focused cases per module limit; no tests for trivial markup.
> The wizard is route-per-step with the purchase draft in Redux (the store is
> the single source of truth; the URL is never read back for selection state).

## Implementation Phases

### Phase 1: Design Canvas — Ticket Purchase Screens

**Goal:** The visual source of truth exists before code: frames for the four
wizard steps, the My Tickets page and the Buy Ticket card state, built from
the existing design tokens.

**Affects:** design (pen.dev canvas)

**Tasks:**

- [x] Read the pen.dev skill docs (`read_skill`: `pen-schema.md`,
      `execute.md`, `design-system.md`, `code-website.md`).
- [x] Add reusable component frames: Buy Ticket button (card badge variant),
      hall card, showtime chip, seat (available / occupied / selected),
      ticket card, wizard step indicator.
- [x] Add the four wizard step screens (Hall, Showtime, Seat map, Summary
      with Confirm) sharing the step-indicator component.
- [x] Add the My Tickets screen in filled and empty states, and the show
      card state with the Buy Ticket button (grid and row variants).
- [x] Use existing canvas variables only; if a new token is unavoidable,
      add it identically to the canvas `Design System` frame and
      `web/src/styles/tokens.css`.
- [x] Keep the document root clean (components on top, screens below) and
      save the canvas.

**Tests:**

- [x] Read the canvas back through the MCP tools and verify every new frame
      exists with resolved styles (no missing variable references).
- [x] `git status` shows no `web/src/styles/tokens.css` diff unless a new
      token was recorded in both places.

**When ready:** All new screens and components are visible on
`design/ScreenScout-design.pen` and use existing tokens.

**Acceptance Criteria:**

- [x] PRD canvas criterion met: frames for all new screens exist on the
      pen.dev design canvas and use existing design tokens.

### Phase 2: Backend — Flag Seed, Catalog Endpoints, Ticket Routes

**Goal:** The server owns the hardcoded cinema catalog and persists purchases
per session email; the Buy Ticket flag ships seeded.

**Affects:** backend

**Tasks:**

- [x] Seed `isBuyTicketEnabled: true` in `SEEDED_FLAGS`
      (`server/routes/feature-flags/storage.ts`) and update the server
      feature-flag suites whose whole-object assertions change.
- [x] Create `server/routes/tickets/catalog.ts` + `types.ts`: hardcoded halls
      with future-dated showtimes and a per-hall seat map with some seats
      hardcoded occupied (recorded decision: no availability computation).
- [x] Create `server/routes/tickets/storage.ts`: `ticketsByEmail` in-memory
      store (the `favoritesByEmail` pattern) with helpers to add a ticket
      (uuid `id`, `purchasedAt`) and list one email's tickets sorted by
      showtime, plus a `resetTickets` test seam.
- [x] Create the catalog router: public `GET /api/cinemas` (halls with
      showtimes) and `GET /api/cinemas/:hallId/seats` (404 `{ error }` for an
      unknown hall).
- [x] Create the tickets router: `POST /api/tickets` behind `requireSession`
      (401 without a session; 400 `{ error }` unless the body carries a valid
      show snapshot, known `hallId`/`showtimeId` from the catalog and a
      `{ row, number }` seat — shape validation only, no seat-conflict check)
      answering the created ticket; `GET /api/tickets` behind `requireSession`
      answering only the session email's tickets.
- [x] Mount both routers in `server/app.ts` and export them from
      `server/routes/index.ts`.

**Tests:**

- [x] `server/routes/tickets/tests/` unit suite for the storage helpers
      (add/list order, per-email isolation, reset).
- [x] `server/tests/app.tickets.test.ts` (supertest): 401 on POST/GET without
      a session cookie; 400 on an invalid body; successful create answers the
      stored ticket; one email never sees another email's tickets.
- [x] Catalog suite: `GET /api/cinemas` shape (halls with showtimes),
      `GET /api/cinemas/:hallId/seats` returns occupied flags, unknown hall
      answers 404.
- [x] The existing feature-flag suites stay green with the new seeded flag.

**When ready:** `npm run test:all -w server` passes; a signed-in request can
create and list tickets; the flag list contains `isBuyTicketEnabled`.

**Acceptance Criteria:**

- [x] Ticket create/list endpoints return `401 { error }` without a valid
      session cookie.
- [x] The list endpoint returns only tickets belonging to the session email.
- [x] The catalog endpoints serve hardcoded halls, showtimes and a seat map
      with occupied seats; unknown hall answers 404.
- [x] `isBuyTicketEnabled` is seeded `true` and toggleable through the
      existing flag routes/SSE without new infrastructure.

### Phase 3: Frontend Data Layer — Store Slices, Tasks, Contracts

**Goal:** The Redux entities and Tasks the wizard and My Tickets screens run
on, with no UI yet.

**Affects:** frontend

**Tasks:**

- [x] Add the wire types (`Cinema`, `Showtime`, `SeatMap`/`Seat`, `Ticket`)
      to `web/src/types.ts` and the app paths to `web/src/constants.ts`
      (`TICKETS_PATH = '/tickets'`, `BUY_TICKET_PATH = '/buy-ticket'`).
- [x] Create `web/src/store/ticketPurchase/`: the purchase draft (show
      snapshot, `hallId`, `showtimeId`, `seat`) plus the catalog cache
      (cinemas, per-hall seat map, last error message), with selectors.
- [x] Create `web/src/store/tickets/`: the signed-in user's ticket list and
      last error message, with selectors.
- [x] Add the catalog/purchase Tasks in `web/src/modules/tickets/tasks/`:
      `fetchCinemas`, `fetchHallSeats`, `purchaseTicket`, `fetchMyTickets` —
      each composes its endpoint request through `libs/api` `requestJson`,
      dispatches into the Entity and returns a discriminated
      `{ status: 'success' | 'error', ... }` outcome.
- [x] Add the draft Tasks: `startTicketPurchase(show)`, `selectPurchaseHall`,
      `selectPurchaseShowtime`, `selectPurchaseSeat`, `resetPurchaseDraft`
      (plain dispatch wrappers — presenters never dispatch directly).
- [x] Register both slices in `web/src/store/store.ts`.

**Tests:**

- [x] Task suites with the shared request boundary (`requestJson`) stubbed:
      `fetchCinemas` and `fetchHallSeats` success/error dispatch and outcome;
      `purchaseTicket` stores the backend-owned ticket and normalizes errors
      via `toErrorMessage`; `fetchMyTickets` stores the list verbatim.
- [x] Draft slice suite: each selection Task writes exactly its field;
      `resetPurchaseDraft` clears the draft but not the catalog cache.

**When ready:** `npm run test:all -w web`, `npm run typecheck` pass; the store
holds both new entities and every Task runs without React or a live server.

**Acceptance Criteria:**

- [x] The purchase draft lives in Redux and survives unmount/remount (the
      store is the single source of truth for the wizard).
- [x] Tasks follow the discriminated-outcome contract and never throw across
      the Task boundary.

### Phase 4: Buy Ticket Button + Wizard Entry (Hall and Showtime Steps)

**Goal:** A signed-in (or redirected-to-login) user can start a purchase from
any show card and complete the hall and showtime steps at their own URLs.

**Affects:** frontend

**Tasks:**

- [x] Create `web/src/modules/shows/components/BuyTicketButton/` (the
      `FavoriteButton` pattern: View + CSS Module + barrel) and render it in
      `ShowCard` and `ShowRowCard`; `useShowCard`/`useShowRowCard` read
      `useFeatureFlag('isBuyTicketEnabled')` and expose the prepared flag —
      the View only branches on it.
- [x] Thread an `onBuyTicket` prop through `ShowList` (and the Home page's
      `ShowSearchResults` / `ResultsFrame` between the page and the list);
      the `HomePage` and `FavoritesPage` presenters implement it through the
      shared `useBuyTicket` hook: run `startTicketPurchase(show)` (promoted to
      the app-level `web/src/tasks/` because the shows and tickets modules
      must not import each other) and navigate to `/buy-ticket/:showId/hall`
      when authenticated, or to `/login` with `state.from` set to that wizard
      path (the `SignInRedirectState` pattern) when signed out.
- [x] Create `web/src/modules/tickets/routes/BuyTicketPage/`: the wizard shell
      (step header with the show name + step indicator + `<Outlet />`); its
      presenter guards a missing draft show by navigating home, and the index
      route redirects to `hall`.
- [x] Create `HallStep` and `ShowtimeStep` screens: presenters load the
      catalog through `fetchCinemas` on mount (store cache first), expose
      prepared lists/loading/error flags, and on selection run the selection
      Task and navigate to the next step; `ShowtimeStep` without a selected
      hall redirects back to `hall`.
- [x] Mount the nested routes in `web/src/App/Routes/index.tsx` behind the
      `isAuthenticated` guard (`firstMatching`, redirect to `/login` with the
      wizard return path), importing only the screen barrels.
- [x] Write `e2e/buy-ticket.spec.js` first (red): flag on -> Buy Ticket
      visible on cards; click while signed out -> `/login` -> after sign-in
      lands on the hall step; select hall -> showtime step URL lists that
      hall's showtimes; select showtime -> advances.

**Tests:**

- [x] Flag-gating suite for both card variants through
      `useFeatureFlagHarness`: button rendered when `isBuyTicketEnabled` is
      true, absent when false.
- [x] Page presenter suite: `onBuyTicket` dispatches the draft start and
      picks the wizard vs login-redirect destination by session state.
- [x] Step presenter suites: selection advances the route; the showtime step
      without a hall redirects; a missing draft redirects home.
- [x] `npx playwright test e2e/buy-ticket.spec.js` green (stub backend not
      involved — tickets never call TVmaze).

> Recorded decisions: the sign-in Task keeps a guest-started purchase draft
> (logout and a failed boot restore still reset it), so the `/login` detour
> can resume the wizard; the shell/step guards navigate from their presenters
> (Views never call `Navigate`); the showtime step ends at the `/seat` URL —
> its screen arrives in Phase 6.

**When ready:** From Home or Favorites a user reaches
`/buy-ticket/:showId/hall`, picks a hall and a showtime, each step visible in
the URL; signed-out users are returned to the wizard after sign-in.

**Acceptance Criteria:**

- [x] With `isBuyTicketEnabled` true every show card (grid and row) displays
      the button; with the flag false no card displays it.
- [x] Clicking Buy Ticket while signed out redirects to `/login`, and after
      sign-in the user lands on the purchase flow for the chosen show.
- [x] The hall step lists halls from the catalog endpoint; the showtime step
      lists only the selected hall's showtimes.
- [x] Opening the showtime step without a selected hall redirects to the
      earliest incomplete step; a missing draft show redirects home.

### Phase 5: My Tickets Page + Account Bar Link

**Goal:** Signed-in users can open `/tickets` and see the tickets the backend
holds for their email, with an empty state; signed-out users are redirected.

**Affects:** frontend

**Tasks:**

- [x] Create `web/src/modules/tickets/routes/MyTicketsPage/`: presenter runs
      `fetchMyTickets` on mount and exposes prepared flags (`isLoading`,
      `isError`, `isEmpty`, tickets); View renders ticket cards (show, hall,
      showtime, seat) per the canvas design, CSS Module + regenerated `.d.ts`
      (`npm run css-types`).
- [x] Add the `/tickets` route to `web/src/App/Routes/index.tsx` with the
      `FavoritesPage` guard pattern (authenticated -> page, session ready ->
      redirect home).
- [x] Add a "My Tickets" `Link` to `AccountBar` for signed-in users (next to
      the Analytics link; fixed in-app destination, so a declarative link is
      allowed).
- [x] Extend `e2e/buy-ticket.spec.js` (red): `/tickets` while signed out
      redirects; while signed in with no purchases shows the empty state.

**Tests:**

- [x] MyTicketsPage presenter suite: loading -> list, error outcome flag,
      empty list flag (stubbed `requestJson`).
- [x] AccountBar suite: the My Tickets link renders for a signed-in account
      and not for a guest.
- [x] `npx playwright test e2e/buy-ticket.spec.js` green for the new
      assertions.

**When ready:** `/tickets` is reachable from the account bar, lists the
session email's tickets, shows an empty state for a fresh user and redirects
signed-out visitors.

**Acceptance Criteria:**

- [x] My Tickets shows an empty state for a user with no purchases and is
      unreachable (redirect) while signed out.
- [x] The page lists exactly the signed-in user's tickets (backend-owned
      payload stored verbatim).

### Phase 6: Seat Step, Summary + Confirm, Analytics, Full-Flow E2E

**Goal:** The purchase completes: seat selection, summary review, confirmed
purchase persisted on the backend, `ticket_purchased` tracked, and the whole
PRD flow proven by one E2E test.

**Affects:** frontend

**Tasks:**

- [x] Create `SeatStep`: presenter runs `fetchHallSeats(hallId)` on mount,
      exposes the prepared seat map (available / occupied / selected);
      selecting an available seat runs `selectPurchaseSeat` and navigates to
      `summary`; missing hall or showtime redirects to the earliest
      incomplete step.
- [x] Create `SummaryStep`: reads the complete draft through selectors
      (show, hall, showtime, seat); Confirm runs `purchaseTicket`, and on
      success fires a sonner `notify` confirmation, tracks the purchase, runs
      `resetPurchaseDraft` and navigates to `/tickets`; on error exposes the
      message for a toast (the Presenter decides the feedback).
- [x] Analytics: add `TICKET_PURCHASED: 'ticket_purchased'` to
      `libs/analytics/adapters/events.ts`, a typed `trackTicketPurchased`
      helper (attribution stamped at track time), and a `describeEvent`
      template in the viewer so the event renders human-readable; kind stays
      the existing `unknown` fallback — no new filter kind this iteration.
- [x] Extend `e2e/buy-ticket.spec.js` first (red) into the single combined
      flow: sign-in -> Buy Ticket -> hall -> showtime -> seat (occupied seat
      unselectable) -> summary shows all four selections -> confirm -> lands
      on `/tickets` with the purchase -> sign out -> sign in with the same
      email -> ticket still listed; plus: admin toggles `isBuyTicketEnabled`
      off -> the button disappears on Home without a reload.

**Tests:**

- [x] SeatStep suite: occupied seats are not selectable; selection advances;
      prerequisite redirects.
- [x] SummaryStep suite: confirm success path (purchase stored, draft reset,
      navigate `/tickets`, toast) and error path (message exposed, draft
      kept); `trackTicketPurchased` records `ticket_purchased` (catalog
      literal rule enforced by the existing catalog suite).
- [x] `describeEvent` suite updated for the new event name.
- [x] `npx playwright test e2e/buy-ticket.spec.js` green end-to-end;
      `npm run test:all`, `npm run typecheck`, `npm run lint` pass.

**When ready:** A user can complete a purchase from a show card to a persisted
ticket on `/tickets`, the purchase survives re-login, and the event appears in
the `/analytics` viewer.

**Acceptance Criteria:**

- [x] The wizard consists of four distinct routes (hall, showtime, seat,
      summary) under a per-show base path; each step is directly addressable.
- [x] The seat step renders the hall's seat map with occupied seats visually
      distinct and unselectable.
- [x] Opening any wizard step whose prerequisite selection is missing
      redirects to the earliest incomplete step.
- [x] The summary step displays show, hall, showtime and seat; confirming
      creates the purchase and navigates to My Tickets.
- [x] After sign-out and sign-in with the same email (no server restart),
      previously purchased tickets are listed on My Tickets.
- [x] Toggling the flag in the admin panel removes the button on open pages
      without a reload.
- [x] A completed purchase produces a `ticket_purchased` event visible in the
      `/analytics` viewer.
- [x] One E2E spec covers sign-in -> buy -> My Tickets -> re-login
      persistence.

> Recorded decision: the summary drops the draft on the unmount caused by the
> success navigation (a ref-guarded effect cleanup), not immediately before
> it. Resetting while the wizard frame is still mounted lets the shell's
> missing-draft guard race the route change and redirect home. The unit suite
> asserts the reset after the success unmount.
