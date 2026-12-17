# PRD: My Tickets — Upcoming / Past Visits Split

**Date**: 2026-12-17
**Status**: Draft

## Purpose

Users need to see at a glance which of their purchased tickets are still valid and which showtimes have already happened. Today the My Tickets page renders every purchase identically under the "Upcoming visits" heading with a green "Confirmed" badge, and because the backend orders tickets soonest-first, long-expired tickets appear at the very top of the "upcoming" list. This feature splits the list into an upcoming section and a separate "Past visits" section whose cards are visually muted and carry a grey "Past visit" badge.

## User Scenarios

- User with both future and past tickets opens My Tickets → future tickets render in the upcoming list exactly as today (green "Confirmed", soonest first); past tickets render below in a "Past visits" section as muted cards with a grey "Past visit" badge, most recent first.
- User whose tickets are all in the past opens My Tickets → a muted one-line note replaces the upcoming list, and the "Past visits" section below lists all of them.
- User with only future tickets opens My Tickets → the page looks exactly as today: one upcoming list, no "Past visits" section and no note.
- User with no tickets opens My Tickets → the existing empty state renders unchanged.
- User opens My Tickets while the request is loading or failed → the existing loading and error panels render unchanged.
- User owns a ticket whose showtime starts exactly at the current moment → the ticket still counts as upcoming.

## In scope

- **Frontend-only expiry rule**: a pure domain utility `getIsPastVisit({ startsAt, now })` in `web/src/modules/tickets/routes/MyTicketsPage/logic/utils/` answering whether a ticket's showtime is strictly in the past against an injected clock.
- **Card model flag**: `buildTicketCards(tickets, now)` stamps every prepared card with `isPast`; `TicketCardModel` gains `isPast: boolean`.
- **Presenter split**: `useMyTicketsPage` exposes `upcomingCards` (server order, soonest first), `pastCards` (most recent first) and the flags `hasUpcoming` / `hasPast`; existing `hasTickets` / `isEmpty` / loading / error semantics are preserved.
- **Page sections**: the upcoming list renders `upcomingCards`; a muted one-line note renders when the user has tickets but none upcoming; a "Past visits" section (heading + card list) renders when `hasPast`.
- **Past card visual state**: the ticket card badge shows "Past visit" with a grey dot and muted label instead of the green "Confirmed"; the past card itself is visually muted (reduced emphasis, no hover glow).
- **Styling from existing tokens only** (`--ended`, `--text-muted`, existing surfaces/borders); CSS Module type declarations regenerated.
- **Design canvas sync**: `design/ScreenScout-design.pen` documents the past card state (grey badge, muted card) and the "Past visits" section on the My Tickets screen.
- **Tests**: a colocated suite for `getIsPastVisit`; updated `buildTicketCards` and `useMyTicketsPage` suites (mixed, past-only and future-only lists); a targeted run of the existing `e2e/buy-ticket.spec.js`.

## Out of scope

- Server-side expiry handling: `GET /api/tickets` keeps returning every ticket of the email unchanged (no filtering, no status field); `POST /api/tickets` still accepts past showtimes.
- Live re-evaluation of expiry while the page stays open (no timers); expiry is evaluated once when the cards are prepared.
- Ticket cancellation, refund, archiving or manual removal of past tickets.
- New design tokens or changes to `web/src/styles/tokens.css`.
- Changes to the My Tickets empty, loading and error states.
- Changes to the buy-tickets flow, the analytics payloads or the backend catalog.

## Technical limitations

- **Backend contract unchanged**: the server answers all of the email's tickets sorted soonest-first (`server/routes/tickets/storage.ts`); the partition into upcoming/past and the most-recent-first order of the past section are frontend presenter work.
- **Client clock**: expiry compares the ticket's `startsAt` against the browser's `Date.now()` at card-preparation time; a page left open across a showtime boundary keeps the stale classification until the next fetch.
- **Hardcoded showtime catalog** (`server/routes/tickets/catalog.ts`, dates 19–23 Dec 2026): once the real clock passes those dates, every dev and E2E ticket becomes "past"; the E2E suite assumes the real clock is before the catalog dates. E2E cannot create a past ticket today (no past showtime exists to purchase), so the split is covered by unit suites and the existing spec as regression.
- **Architecture rules**: View/Presenter pattern (`docs/architecture.md`), derived-state rules (`rules/derived-state.md` — one condition per derived value, `getIs…` utilities with a single object parameter in the owning component's `logic/utils/`), manual memoization while the React Compiler is disabled (`rules/react-memoization.md`), CSS Modules with generated `.d.ts` declarations.
- **Encrypted canvas**: `design/ScreenScout-design.pen` may only be changed through the pen.dev MCP tools.
- **AGENTS testing rules**: 3–5 focused cases per module, no tests for trivial markup, E2E only targeted.

## Acceptance Criteria

- [ ] My Tickets renders tickets with a future `startsAt` in the upcoming list with the green "Confirmed" badge, soonest showtime first — unchanged from today.
- [ ] Tickets with a past `startsAt` never appear in the upcoming list; they appear in a separate "Past visits" section below it, most recent showtime first.
- [ ] Every past ticket card shows a grey "Past visit" badge (grey dot, muted label) instead of "Confirmed" and renders visually muted (reduced emphasis, no hover glow).
- [ ] A ticket whose `startsAt` equals the current moment is classified as upcoming.
- [ ] When the user has tickets but none upcoming, a muted note replaces the upcoming list while the "Past visits" section still renders; with zero tickets the existing empty state renders unchanged.
- [ ] The My Tickets loading and error states behave exactly as before.
- [ ] The backend is untouched: `GET /api/tickets` and `POST /api/tickets` contracts and ordering are unchanged.
- [ ] `design/ScreenScout-design.pen` documents the past card state and the "Past visits" section; no new CSS tokens are introduced.
- [ ] `npm run typecheck`, `npm run lint` and `npm run test:unit` pass without errors; the targeted `npx playwright test e2e/buy-ticket.spec.js` passes.
