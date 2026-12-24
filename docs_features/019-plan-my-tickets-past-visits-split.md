# Plan: My Tickets — Upcoming / Past Visits Split

**PRD:** docs_features/019-prd-my-tickets-past-visits-split.md

**Date:** 2026-12-17

## Implementation Phases

### Phase 1: Past-visit rule and card model (Tracer Bullet)

**Goal:** The expiry rule exists as a pure, tested domain utility and flows into every prepared card model as `isPast`. No visual change yet — the page renders exactly as today while the rule is proven end-to-end through the Presenter layer's input.

**Affects:** frontend

**Tasks:**

- [x] Create `web/src/modules/tickets/routes/MyTicketsPage/logic/utils/getIsPastVisit.ts`: pure `getIsPastVisit({ startsAt, now })` → `new Date(startsAt).getTime() < now` (strict less-than; an injected `now` keeps it deterministic); declare its params type in the folder's `logic/utils/types.ts` per `rules/derived-state.md` (single object parameter, one utility per file).
- [x] `logic/utils/buildTicketCards.ts`: signature becomes `buildTicketCards(tickets, now)`; every model is stamped with `isPast` via `getIsPastVisit`; add `isPast: boolean` to `TicketCardModel` in `MyTicketsPage/types.ts`. All existing model fields stay byte-identical. (The presenter call site now passes a per-visit clock snapshot `visitNow` — a lazy `useState(() => Date.now())` — because the repo's `react-hooks/purity` rule forbids `Date.now()` inside the render/memo path.)

**Tests:**

- [x] New `logic/utils/tests/getIsPastVisit.test.ts` (red → green), 3 cases: future `startsAt` → `false`; past `startsAt` → `true`; `startsAt` exactly equal to `now` → `false`.
- [x] Extend `logic/utils/tests/buildTicketCards.test.ts`: pass an explicit `now`; assert `isPast: false` for the fixture ticket and `isPast: true` for a ticket with a past `startsAt` (extend `tests/fixtures.ts` with an optional `startsAt` override; its default is now real-clock-relative so upcoming assertions never flip); existing seat-label cases keep passing. The `useMyTicketsPage` exact-shape assertion gained `isPast: false` in the same pass to keep the suite green.

**When ready:** `npm run test:unit -w web` and `npm run typecheck` green; the My Tickets page looks and behaves exactly as before (the flag is produced but not yet consumed).

**Acceptance Criteria:**

- [x] `getIsPastVisit` implements strict less-than against an injected clock and lives in `MyTicketsPage/logic/utils/` with a single object parameter.
- [x] Every `TicketCardModel` carries `isPast`; all previously prepared fields are unchanged.

### Phase 2: Split the My Tickets list into upcoming and past sections

**Goal:** The page partitions the prepared cards: the upcoming list keeps today's look and order, past tickets move into a "Past visits" section below (most recent first), and a muted note covers the "tickets exist but none upcoming" case. Past cards still wear the default styling — the visual state lands in Phase 3.

**Affects:** frontend

**Tasks:**

- [x] `logic/useMyTicketsPage.ts`: partition the cards already prepared against the per-visit clock snapshot (`visitNow`, established in Phase 1): derive `upcomingCards` (`!isPast`, server order) and `pastCards` (`isPast`, reversed to most-recent-first) plus the single-comparison flags `hasUpcoming` / `hasPast`; keep `hasTickets`, `isEmpty`, loading and error semantics untouched; expose the new lists and flags.
- [x] `MyTicketsPage.tsx`: the upcoming list renders `upcomingCards`; a muted one-line note (e.g. "No upcoming visits left — your past visits are below.") renders when `hasTickets && !hasUpcoming`; a "Past visits" section (section heading + card list) renders when `hasPast`; empty/loading/error branches unchanged.
- [x] `MyTicketsPage.module.css`: add `.pastSection` (top spacing), `.sectionTitle` (muted section heading) and `.sectionNote` (muted note line) from existing tokens only; regenerate the `.module.css.d.ts` (`npm run css-types`).

**Tests:**

- [x] Extend `tests/useMyTicketsPage.test.tsx`: mixed list (one future + one past ticket via the fixture `startsAt` override) partitions into `upcomingCards` / `pastCards` with the past entry most-recent-first; past-only list → `hasUpcoming === false`, `hasPast === true`; future-only list → `hasPast === false`; existing cases updated for the new presenter shape. (The two partition cases live in a colocated `tests/useMyTicketsPageSplit.test.tsx` — the main suite already sits at the `max-lines` limit; same precedent as `useSummaryStep` / `useSummaryStepFailure`.)
- [x] `npm run test:unit` and `npm run typecheck` green; targeted `npx playwright test e2e/buy-ticket.spec.js` green as regression (purchased showtimes are future-dated, so the card stays in the upcoming list; the spec asserts no badge text).

**When ready:** Opening My Tickets with mixed purchases shows two sections in the correct orders; the past-only case shows the note plus the past section; the zero-ticket, loading and error states are unchanged.

**Acceptance Criteria:**

- [x] Upcoming tickets render in the upcoming list soonest-first; past tickets render only under a "Past visits" heading, most recent first.
- [x] The muted note renders only when tickets exist but none are upcoming; the existing empty state still renders for zero tickets.
- [x] Loading and error panels behave exactly as before.
- [x] The backend is untouched: `GET /api/tickets` and `POST /api/tickets` contracts and ordering remain as-is (the split is pure presenter work).

### Phase 3: Past card visual state, design canvas sync and final verification

**Goal:** Past cards read as past at a glance — grey "Past visit" badge and muted card — and the design canvas documents the new state so canvas and code stay the source-of-truth pair.

**Affects:** frontend

**Tasks:**

- [x] `TicketCard/TicketCard.tsx`: consume `isPast` — badge label switches between "Confirmed" and "Past visit" and the badge/card take modifier classes via `clsx`; no other markup changes.
- [x] `TicketCard/TicketCard.module.css`: rename `.confirmed` / `.confirmedDot` to `.badge` / `.badgeDot` driven by a `--badge-dot` custom property (default `var(--running)`, mirroring the `ShowStatusBadge` pattern); add `.badgePast` (dot `var(--ended)`, label `var(--text-muted)`) and a `.cardPast` muted modifier (reduced emphasis, hover glow removed); regenerate the `.module.css.d.ts`.
- [x] Update `design/ScreenScout-design.pen` through the pen.dev MCP tools: the past card state (grey "Past visit" badge, muted card) and the "Past visits" section on the My Tickets screen; reuse existing tokens only (`--ended`, `--text-muted`), so `web/src/styles/tokens.css` stays untouched.
- [x] Final verification: `npm run test:unit`, `npm run typecheck`, `npm run lint`, `npx prettier --check` on the touched files, and the targeted `npx playwright test e2e/buy-ticket.spec.js`.

**Tests:**

- [x] No new unit suites (the phase is visual state; AGENTS rules forbid tests for trivial markup) — regression coverage comes from the Phase 1–2 suites plus the updated `useMyTicketsPage` shape assertions.
- [x] Targeted `npx playwright test e2e/buy-ticket.spec.js` green with the new badge markup; visual cross-check of the implemented past card and section against the updated canvas frame (screenshots of the My Tickets screen and the past card detail).

**When ready:** Past cards render muted with the grey "Past visit" badge; upcoming cards are pixel-identical to today; the canvas My Tickets screen documents both states; every repository check passes.

**Acceptance Criteria:**

- [x] Past ticket cards show the grey "Past visit" badge (grey dot, muted label) and a muted card without hover glow; upcoming cards keep the green "Confirmed" badge and current styling.
- [x] `design/ScreenScout-design.pen` contains the past card state and the "Past visits" section; no new CSS tokens were added.
- [x] `npm run typecheck`, `npm run lint`, `npm run test:unit` and the targeted E2E spec pass without errors.

## Verification Notes

- Per AGENTS rules: iterate with `npm run test:unit`; E2E only targeted (`npx playwright test e2e/buy-ticket.spec.js`). No new E2E spec is written — the split adds no new critical browser flow, and a past ticket cannot be purchased today because the hardcoded catalog holds only future showtimes; unit suites own the partition logic.
- Phases are stoppable: after Phase 1 the app is unchanged but the rule is proven; after Phase 2 the split works with default card styling; Phase 3 finishes the visual state and the canvas.
- No commits are made by the agent — work is left staged/unstaged per the repository git workflow.
