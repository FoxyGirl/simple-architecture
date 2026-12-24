# Plan: Buy Tickets Flow — Manual Navigation, Multi-Tickets and Restructuring

**PRD:** docs_features/018-prd-buy-tickets-flow-navigation-and-multi-seats.md

**Date:** 2026-12-17

## Implementation Phases

### Phase 1: Restructure into `flows/buyTickets` and rename WIZARD → FLOW

**Goal:** All purchase-flow code lives under `web/src/modules/tickets/flows/buyTickets/`, the "wizard" vocabulary is gone, and the `flows/` convention is documented. Pure move + rename — behavior and URLs unchanged (Tracer Bullet).

**Affects:** frontend

**Tasks:**

- [x] Move the flow screens (`BuyTicketPage`, `HallStep`, `ShowtimeStep`, `SeatStep`, `SummaryStep` with their `logic/`, `tests/`, styles and barrels) from `web/src/modules/tickets/routes/` into `web/src/modules/tickets/flows/buyTickets/routes/`; `MyTicketsPage` stays in `modules/tickets/routes/`.
- [x] Move flow-owned code into `flows/buyTickets/`: `tasks/` (`selectPurchaseHall`, `selectPurchaseShowtime`, `selectPurchaseSeat`, `resetPurchaseDraft`, `fetchCinemas`, `fetchHallSeats`, `purchaseTicket`, `types.ts`, `tests/`), `hooks/useCinemas` (+ tests), `constants.ts`, `utils/` (`getPurchaseStepGuardPath`, `getHallRedirectPath` + tests), `tests/wizardHarness.ts`; `tasks/fetchMyTickets` stays at module level (owned by `MyTicketsPage`).
- [x] Rename identifiers and files: `WIZARD_STEPS`→`FLOW_STEPS`, `WIZARD_STEP_LABEL`→`FLOW_STEP_LABEL`, `WIZARD_STEP_TITLE`→`FLOW_STEP_TITLE`, `resolveWizardStep.ts`→`resolveFlowStep.ts`, `getWizardStepMeta.ts`→`getFlowStepMeta.ts` (incl. `WizardStepMeta*` types), `wizardHarness.ts`→`flowHarness.ts`; replace "wizard" with "flow" in comments/JSDoc of all touched files.
- [x] Update all import paths: moved files' internal imports, `web/src/App/Routes/index.tsx` (step + shell imports now from `~/modules/tickets/flows/buyTickets/routes/...`), and any app-level references.
- [x] Add the `flows/<flowName>/routes/` convention for multi-screen scenarios to the "Module grouping" section of `docs/component-organization.md`.

**Tests:**

- [x] Update import paths in all moved suites (`flowHarness` consumers, `useBuyTicketPage.test`, step presenter tests, tasks tests, guard util tests).
- [x] `npm run test:unit`, `npm run typecheck`, `npm run lint` green; targeted `npx playwright test e2e/buy-ticket.spec.js` green without spec changes (URLs and texts unchanged).

**When ready:** Flow screens resolve from `flows/buyTickets/routes/`; case-insensitive search for "wizard" returns no hits in the `tickets` module and its app-level references; the purchase flow works at the same URLs; docs describe the `flows/` convention.

**Acceptance Criteria:**

- [x] All purchase-flow screens live in `web/src/modules/tickets/flows/buyTickets/routes/`; `MyTicketsPage` remains in `web/src/modules/tickets/routes/`; routes `/buy-ticket/:showId/hall|showtime|seat|summary` work as before.
- [x] `docs/component-organization.md` contains the `flows/<flowName>/routes/` rule.
- [x] Constants and utilities are named `FLOW_STEPS`, `FLOW_STEP_LABEL`, `FLOW_STEP_TITLE`, `resolveFlowStep`, `getFlowStepMeta`, `flowHarness`; "wizard" does not appear in the modified files.

### Phase 2: Backend multi-seat ticket contract

**Goal:** `POST /api/tickets` accepts a `seats: SeatRef[]` array and stores one ticket with all seats; `GET /api/tickets` answers the new shape.

**Affects:** backend

**Tasks:**

- [x] `server/routes/tickets/types.ts`: `Ticket.seat: SeatRef` → `Ticket.seats: SeatRef[]`.
- [x] `server/routes/tickets/tickets.ts` POST handler: accept `seats` — must be a non-empty array; validate every element with `isSeatInHall` against the hall geometry; reject duplicate seat addresses; `400` on any violation; create one `Ticket` carrying all seats and answer `201`.
- [x] Update `server/routes/tickets/storage.ts` helpers/fixtures where they build a `Ticket` with a single `seat`.

**Tests:**

- [x] Extend `server/tests/app.tickets.test.ts` first (red → green): valid `seats` array → `201` with one ticket listing all seats; empty array → `400`; duplicate seat → `400`; seat outside the hall geometry → `400`; legacy single `seat` body → `400`; no session → `401` (existing).
- [x] Update `server/routes/tickets/tests/storage.test.ts` and `server/tests/tickets-probe.ts` fixtures to the `seats[]` shape; verify `GET /api/tickets` returns `seats[]` and per-email isolation is unchanged.

**When ready:** Server suites pass (`npm run test:unit -w server`); the endpoint rejects the old single-seat body.

**Acceptance Criteria:**

- [x] `POST /api/tickets` with a valid body (`show`, `hallId`, `showtimeId`, non-empty duplicate-free `seats` inside the hall geometry) answers `201` and creates one `Ticket` with `seats: SeatRef[]`; invalid bodies answer `400`; no session answers `401`.
- [x] `GET /api/tickets` returns tickets with `seats: SeatRef[]`; per-email session isolation is preserved.

### Phase 3: Frontend adaptation to the `seats[]` contract

**Goal:** The frontend speaks the new contract while the UX still selects a single seat — the app is workable end-to-end again (the draft's one seat is sent as a 1-element array).

**Affects:** frontend

**Tasks:**

- [x] `web/src/types/tickets.ts`: `Ticket.seat` → `Ticket.seats: SeatRef[]`.
- [x] `flows/buyTickets/tasks/purchaseTicket.ts`: `PurchaseRequest.seat` → `seats: SeatRef[]`; `useSummaryStep` passes `seats: [seat]` (single-seat draft at this stage).
- [x] `MyTicketsPage/logic/utils/buildTicketCards.ts`: build the seat label from `ticket.seats` (all seats joined, one seat renders exactly as today: `Row C · Seat 5`); adjust `TicketCard` model/types only if needed.
- [x] `web/src/libs/analytics/adapters/track.ts`: `TrackedTicket.seats: { row; number }[]`; the `ticket_purchased` payload carries the joined seat list and the ticket count instead of a single `seat`.

**Tests:**

- [x] Update `purchaseTasks.test.ts` (request body carries `seats`), `buildTicketCards` assertions in the My Tickets suite, and `web/src/libs/analytics/adapters/tests/helpers.test.ts` for the new payload.
- [x] `npm run test:unit`, `npm run typecheck` green; targeted E2E `e2e/buy-ticket.spec.js` green without spec changes (single-seat display texts unchanged).

**When ready:** A full purchase (one seat) completes through the new backend contract; My Tickets and analytics render the new payload.

**Acceptance Criteria:**

- [x] The purchase request sends `seats: SeatRef[]` and the created ticket renders in My Tickets with the same visible texts as before for a single seat.
- [x] The `ticket_purchased` event payload reflects the seats array and count; the viewer timeline still shows the purchase.

### Phase 4: Manual navigation — Back/Next footer, no auto-advance

**Goal:** Selecting a hall/showtime/seat only records the choice; a shared footer in the `BuyTicketPage` shell drives Back/Next between steps.

**Affects:** frontend

**Tasks:**

- [x] Update `e2e/buy-ticket-helpers.js` first (red): `completePurchase` clicks **Next** after each selection and asserts one **Back** round-trip preserving the draft.
- [x] `useBuyTicketPage`: derive `backPath` (previous step in `FLOW_STEPS`, `null` on Hall), `nextPath`, `canGoNext` (Hall → `hallId !== null`, Showtime → `showtimeId !== null`, Seat → a seat is selected) and expose `onBack`/`onNext` navigating via `getBuyTicketStepPath`; the missing-draft show guard stays.
- [x] `BuyTicketPage` View: render the footer under `<Outlet/>` with `~/ui-kit/Button` — Back hidden on the first step, Next disabled unless `canGoNext`, no Next on Summary (its own Confirm purchase button remains); footer styles in `BuyTicketPage.module.css` (+ regenerated `.d.ts`).
- [x] Remove the auto-`navigate` from `useHallStep.onSelectHall`, `useShowtimeStep.onSelectShowtime` and `useSeatStep.onSelectSeat` — selections only dispatch their tasks.

**Tests:**

- [x] `useBuyTicketPage.test.tsx`: `canGoNext` per step state; `backPath === null` on Hall; Back/Next navigate to the adjacent `FLOW_STEPS` routes.
- [x] Update `useHallStep`, `useShowtimeStep`, `useSeatStep` suites: selecting records the choice and does not navigate.
- [x] Targeted E2E passes with the Next-driven walkthrough and the Back round-trip.

**When ready:** The flow is completable only through Back/Next (and Summary's Confirm); going Back and forward again preserves all selections.

**Acceptance Criteria:**

- [x] Selecting a hall, showtime or seat does not trigger an automatic transition.
- [x] Every step except Summary shows the Back/Next footer; Hall has no Back; Next is disabled until the current step's selection is complete; Summary has no Next and offers Confirm purchase.
- [x] Back navigates to the previous step in `FLOW_STEPS` order preserving all draft selections.

### Phase 5: Multi-seat selection (any number of tickets)

**Goal:** The draft stores `seats: SeatRef[]`; the seat map toggles any number of available seats and shows a counter; Summary and My Tickets display all seats.

**Affects:** frontend

**Tasks:**

- [x] Update E2E first (red): `completePurchase` selects two available seats, asserts the counter, the Summary seat list + ticket count, and the two-seat card in My Tickets.
- [x] `web/src/store/ticketPurchase`: draft `seat: SeatRef | null` → `seats: SeatRef[]` (`types.ts`, `EMPTY_DRAFT`); `applyPurchaseSeat` → `togglePurchaseSeat` (append / remove by address, selection order preserved, no limit); `applyPurchaseHall`/`applyPurchaseShowtime` reset `seats: []`; selectors: `selectPurchaseSeat` → `selectPurchaseSeats`.
- [x] Flow task `selectPurchaseSeat` → `togglePurchaseSeat` dispatching the new action.
- [x] `SeatStep`: `onSelectSeat` toggles via the task; `buildSeatRows(seats, selected: SeatRef[])` marks every selected seat; legend "Your seat" → "Your seats"; the step renders the selected-seat counter (also wired through the shell subhead via `getFlowStepMeta`); shell `canGoNext` for Seat becomes `seats.length > 0`.
- [x] `SummaryStep`: `useSummaryStep` reads `selectPurchaseSeats` and sends the whole array; `getHasPurchaseSummary.hasSeat` → `hasSeats` (`length > 0`); `buildSummaryView` renders a "Seats" row listing every selected seat and a "Tickets" row with the count.
- [x] `buildTicketCards`: seat label lists all seats of the ticket (e.g. `Row C · Seat 5, Row C · Seat 6`).

**Tests:**

- [x] `draftTasks.test.ts`: toggle adds, second toggle removes, hall/showtime change clears the list.
- [x] `useSeatStepSelection.test.tsx`: multi-select toggling; occupied seats never reach the task.
- [x] Update `buildSeatRows` / `buildSummaryView` / `getHasPurchaseSummary` / My Tickets card assertions; targeted E2E passes with two seats.

**When ready:** A purchase with any number of seats completes; Summary, My Tickets and the analytics event show all of them.

**Acceptance Criteria:**

- [x] Any number of available seats can be selected with no limit; clicking a selected seat deselects it; selected seats are visually distinct; the step shows a selected-seat counter.
- [x] Occupied seats still cannot be selected.
- [x] Summary with a complete draft shows all selected seats and the ticket count; Confirm purchase is unavailable while no seat is selected.
- [x] After confirmation the user lands on My Tickets with one ticket listing all purchased seats; the `ticket_purchased` event reflects the multi-seat purchase.

### Phase 6: Free step navigation, guard removal and empty states

**Goal:** The `StepIndicator` is clickable — any step (including Summary) is reachable at any moment; earliest-incomplete-step redirects are replaced by explicit empty states.

**Affects:** frontend

**Tasks:**

- [x] Update E2E first (red): jump from Hall directly to Summary through the indicator, see the empty state, walk the steps freely, then complete the purchase.
- [x] `StepIndicator`/`useStepIndicator`: items become buttons with an `onSelectStep(step)` from the shell (navigates via `getBuyTicketStepPath`); the current step renders as a non-clickable highlighted label; done/upcoming styling preserved.
- [x] Delete `flows/buyTickets/utils/getPurchaseStepGuardPath.ts` and `getHallRedirectPath.ts` with their tests; remove the redirect effects from `useShowtimeStep`, `useSeatStep` and `useSummaryStep`.
- [x] Add empty states: Showtime without a hall ("Choose a hall first"), Seat without hall/showtime, Summary with an incomplete draft ("Complete the previous steps") replacing the current `return null`; the shell's missing-draft show → home redirect stays.

**Tests:**

- [x] Update `useShowtimeStep`, `useSeatStep`, `useSummaryStep` suites: no redirect on missing prerequisites; the empty-state flags drive the View.
- [x] Delete the guard util suites; targeted E2E passes with the free-jump walkthrough.
- [x] Final verification: `npm run test:unit`, `npm run typecheck`, `npm run lint` green; `npx playwright test e2e/buy-ticket.spec.js` green.

**When ready:** No step forces a redirect anymore (except the missing-draft home guard); every step is directly reachable through the indicator and shows a meaningful empty state when its prerequisites are missing.

**Acceptance Criteria:**

- [x] The `StepIndicator` navigates to any of the four steps at any moment, including Summary, regardless of draft completeness; the current step is visually highlighted.
- [x] Showtime without a hall, Seat without hall/showtime and Summary with an incomplete draft show an empty state instead of redirecting; the shell's redirect home when the draft show is missing is preserved.
- [x] `npm run typecheck`, `npm run lint` and `npm run test:unit` pass; the updated E2E spec covers ≥2 seats, Back/Next transitions, a free jump through the indicator, confirmation and the multi-seat ticket card.

## Verification Notes

- Per AGENTS rules: iterate with `npm run test:unit`; run `npm run test:all` once before finishing the feature; E2E only targeted (`npx playwright test e2e/buy-ticket.spec.js` or `npm run test:e2e:changed`).
- Phases 2 and 3 must land together before any deployment: the single-seat frontend is incompatible with the `seats[]` backend contract (mixed versions break `POST /api/tickets`).
- No commits are made by the agent — work is left staged/unstaged per the repository git workflow.
