# PRD: Buy Tickets Flow — Manual Navigation, Multi-Tickets and Restructuring

**Date**: 2026-12-17
**Status**: Draft

## Purpose

Users need a ticket-purchase process they control themselves: Back/Next buttons instead of automatic transitions, the ability to select any number of seats in a single purchase, and free movement between steps up to and including confirmation. The purchase-screen code must be separated from the flat `routes/` of the `tickets` module into a `flows/buyTickets` structure, and the "wizard" naming must be replaced with "flow".

This document is an iteration over PRD 017 (Ticket Purchase Flow) and supersedes its decisions regarding: automatic step advancement, a single seat per purchase, and guard redirects to the earliest incomplete step.

## User Scenarios

- User selects a hall → the selection is stored in the draft with no automatic transition → User clicks **Next** → the showtime step opens.
- User clicks **Back** → returns to the previous step with all earlier selections preserved.
- User clicks any step in the step indicator (including Summary) → navigates to that step regardless of draft completeness.
- User clicks several available seats on the hall map → all of them become selected and a counter shows the number of selected seats; clicking a selected seat again deselects it.
- User opens the Showtime step without choosing a hall → sees an empty state prompting them to choose a hall; no redirect happens.
- User opens the Summary step with an incomplete draft → sees an empty state; confirming the purchase is unavailable.
- User with a complete draft (hall, showtime, ≥1 seat) clicks **Confirm purchase** on Summary → one ticket containing all selected seats is created → the user is redirected to My Tickets.
- User opens My Tickets → the purchase card shows all seats of that ticket.
- User starts a purchase while signed out → behavior is unchanged (redirect to `/login` with a return to the flow, as in PRD 017).

## In scope

- **Restructuring of the `tickets` module**: create `web/src/modules/tickets/flows/buyTickets/` with a `routes/` subfolder holding all purchase-flow screens: `BuyTicketPage` (shell), `HallStep`, `ShowtimeStep`, `SeatStep`, `SummaryStep` together with their `logic/`, `tests/` and styles. Flow-specific `tasks/` (step selections, draft reset, `fetchCinemas`, `fetchHallSeats`, `purchaseTicket`), `hooks/useCinemas`, `constants.ts` and the test harness move into `flows/buyTickets/`. `MyTicketsPage` stays in `modules/tickets/routes/`; `fetchMyTickets` stays at the module level. Imports in `web/src/App/Routes/index.tsx` are updated.
- **Documenting the convention**: `docs/component-organization.md` gains the `flows/<flowName>/routes/` rule for multi-screen scenarios.
- **WIZARD → FLOW renaming** across all touched code: `WIZARD_STEPS` → `FLOW_STEPS`, `WIZARD_STEP_LABEL` → `FLOW_STEP_LABEL`, `WIZARD_STEP_TITLE` → `FLOW_STEP_TITLE`, `resolveWizardStep` → `resolveFlowStep`, `getWizardStepMeta` → `getFlowStepMeta`, `wizardHarness` → `flowHarness`, and "wizard" → "flow" in comments and JSDoc of modified files.
- **Back/Next buttons**: a shared footer in the `BuyTicketPage` shell under `<Outlet/>`. Choosing a hall/showtime/seat no longer performs automatic navigation — it only writes to the draft. **Back** goes to the previous step in `FLOW_STEPS` order and is hidden on the first step (Hall). **Next** goes to the next step and is disabled until the current step's selection is complete (Hall → a hall is chosen, Showtime → a showtime is chosen, Seat → at least one seat is chosen). The Summary step has no Next button — its own Confirm purchase button remains.
- **Any number of tickets**: the purchase draft in the Redux store holds `seats: SeatRef[]` instead of a single `seat`; clicking an available seat adds it to the selection, clicking again removes it (toggle); there is no limit on the number of seats. Choosing a hall or a showtime resets the seat list (as the single seat is reset today).
- **Backend with multiple seats**: `POST /api/tickets` accepts `seats` — a non-empty array of seat addresses; each element is validated against the hall geometry; duplicates are rejected (`400`). One `Ticket` is created with a `seats: SeatRef[]` field (instead of `seat`), answered with `201`. The `Ticket` type changes synchronously in `server/routes/tickets/types.ts` and `web/src/types/tickets.ts`.
- **Displaying multiple seats**: the Seat step shows a selected-seat counter; the Summary step shows the seat list and the ticket count; the My Tickets card (`buildTicketCards`, `TicketCard`) shows all seats of one purchase; the `ticket_purchased` analytics payload (`web/src/libs/analytics`) is updated for multiple seats.
- **Free navigation between steps**: the `StepIndicator` becomes clickable — navigation to any of the four steps is possible at any moment, including Summary. Guard redirects to the earliest incomplete step are removed (the `getPurchaseStepGuardPath` and `getHallRedirectPath` utilities and their tests). The shell's missing-draft show guard stays (redirect home). Steps with unmet prerequisites show explicit empty states instead of a redirect: Showtime without a hall, Seat without a hall/showtime, Summary with an incomplete draft.
- **Redirect after confirmation**: after a successful Confirm the user is redirected to My Tickets (`TICKETS_PATH`) — the behavior is preserved.
- **Tests**: update the affected unit suites (store draft, tasks, step presenters, shell, `buildSeatRows`, `buildSummaryView`, server routes and storage) for the new structure and behavior; update the E2E `e2e/buy-ticket.spec.js` and `e2e/buy-ticket-helpers.js` (selecting multiple seats, Back/Next clicks, a free jump through the indicator, the multi-seat ticket card in My Tickets).

## Out of scope

- Real seat availability tracking or conflict prevention — occupied seats remain hardcoded, and two users may purchase the same seat (as in PRD 017).
- Payments, ticket cancellation, refund or modification after purchase.
- A limit on the number of tickets per purchase, adjacent-seat recommendations, pricing.
- Migration of previously stored tickets in the old `seat` format — backend storage is in-memory, so old data does not survive a server restart.
- Changes to the My Tickets Page beyond displaying multiple seats in a card.
- Updating the `design/ScreenScout-design.pen` design canvas — the new controls (Back/Next footer, clickable indicator, seat counter) use the existing design tokens and the UI-kit.
- Changes to the flow's sign-in gate or to the `isBuyTicketEnabled` feature flag behavior.
- Changes to the backend hall/showtime/seat catalogs (`GET /api/cinemas`, `GET /api/cinemas/:hallId/seats`).

## Technical limitations

- **In-memory backend storage**: changing the `Ticket` shape (`seat` → `seats`) requires no data migration, but the frontend and backend must change synchronously — mixed versions are incompatible on the `POST /api/tickets` and `GET /api/tickets` contracts.
- **The Redux store is the single source of truth**: the purchase draft (including the seat list) lives in the store; the URL is never read back for selection state (the PRD 010/017 rule is preserved). Navigation decisions belong to presenters; Views stay declarative.
- **Architecture rules**: the `flows/` folder is a new convention for `docs/component-organization.md`; until it is documented, the change conflicts with the currently documented module structure, so the document is updated in the same iteration. Modules may not import each other.
- **The React Compiler is disabled**: manual memoization per `rules/react-memoization.md` (`React.memo`, `useCallback`/`useMemo` where that document requires).
- **E2E dependencies**: existing E2E helpers rely on the "Row C · Seat 5" texts and the flow step URLs; they are updated together with the feature. `npx playwright install chromium` is assumed to have been run.
- **AGENTS testing rules**: 3–5 focused cases per module, no tests for trivial markup; run `npm run test:unit` while iterating, E2E only in a targeted way (`npx playwright test e2e/buy-ticket.spec.js`).

## Acceptance Criteria

- [ ] All purchase-flow screens (`BuyTicketPage`, `HallStep`, `ShowtimeStep`, `SeatStep`, `SummaryStep`) live in `web/src/modules/tickets/flows/buyTickets/routes/`; `MyTicketsPage` stays in `web/src/modules/tickets/routes/`; the flow routes work at the same URLs (`/buy-ticket/:showId/hall|showtime|seat|summary`).
- [ ] `docs/component-organization.md` contains the `flows/<flowName>/routes/` convention.
- [ ] "wizard" (case-insensitive search) no longer appears in the modified files of the `tickets` module and related code; constants and utilities use the names `FLOW_STEPS`, `FLOW_STEP_LABEL`, `FLOW_STEP_TITLE`, `resolveFlowStep`, `getFlowStepMeta`, `flowHarness`.
- [ ] Selecting a hall, showtime or seat does not trigger an automatic transition to the next step.
- [ ] Every step except Summary shows a footer with Back and Next buttons; the Hall step has no Back button; Next is disabled until the current step's selection is complete; Summary has no Next button and offers the Confirm purchase button.
- [ ] Back navigates to the previous step in `FLOW_STEPS` order, preserving all draft selections.
- [ ] On the Seat step any number of available seats can be selected (no limit); clicking a selected seat again deselects it; selected seats are visually distinct; the step shows a selected-seat counter.
- [ ] Occupied seats still cannot be selected.
- [ ] The `StepIndicator` allows navigating to any of the four steps at any moment, including Summary, regardless of draft completeness; the current step is visually highlighted.
- [ ] Guard redirects to the earliest incomplete step are removed: the Showtime step without a chosen hall, the Seat step without a hall/showtime and the Summary step with an incomplete draft show an empty state instead of a redirect; the shell's redirect home when the draft show is missing is preserved.
- [ ] `POST /api/tickets` with a valid body (`show`, `hallId`, `showtimeId`, a non-empty `seats` array without duplicates, each seat inside the hall geometry) answers `201` and creates one `Ticket` with `seats: SeatRef[]`; an invalid body (empty array, duplicate, seat outside the geometry) — `400`; no session — `401`.
- [ ] `GET /api/tickets` returns tickets with `seats: SeatRef[]`; per-email session isolation is preserved.
- [ ] Summary with a complete draft shows the list of all selected seats and the ticket count; Confirm purchase is unavailable with an incomplete draft.
- [ ] After a successful confirmation the user is redirected to My Tickets, where one ticket listing all purchased seats is displayed.
- [ ] The `ticket_purchased` event in `/analytics` reflects the multi-seat purchase.
- [ ] `npm run typecheck`, `npm run lint` and `npm run test:unit` pass without errors; the updated E2E spec `e2e/buy-ticket.spec.js` passes and covers: selecting ≥2 seats, Back/Next transitions, a free jump through the indicator, confirmation, and the multi-seat ticket card.
