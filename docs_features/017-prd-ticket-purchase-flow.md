# PRD: Ticket Purchase Flow

**Date**: 2026-12-17
**Status**: Draft

## Purpose

Users browsing TV shows on ScreenScout need a way to buy a cinema ticket for a show and keep a personal, persistent list of their upcoming visits. Purchases must belong to the specific signed-in user and remain available after re-authentication.

## User Scenarios

- User views a show card while `isBuyTicketEnabled` is on → a **Buy Ticket** button is visible on the card.
- User clicks Buy Ticket while signed in → the purchase wizard opens at the hall-selection step for that show.
- User clicks Buy Ticket while signed out → redirected to `/login`; after successful sign-in the user returns to the purchase flow.
- User selects a hall → proceeds to the showtime step listing that hall's showtimes.
- User selects a showtime → proceeds to the seat map step.
- User selects an available seat → proceeds to the summary step.
- User reviews the summary (show, hall, showtime, seat) and confirms → the purchase is saved and the user lands on the My Tickets page.
- User signs out and signs back in with the same email → all previously purchased tickets are still listed.
- Admin toggles `isBuyTicketEnabled` off in the admin panel → the Buy Ticket button disappears from all cards live, without a page reload.

## In scope

- **Buy Ticket button** on every show card (grid `ShowCard` and row `ShowRowCard` variants), gated by a new live feature flag `isBuyTicketEnabled`, seeded `true` in the server flag storage and delivered through the existing SSE pipeline.
- **Multi-step purchase wizard with one route per step** (hall → showtime → seat → summary/confirm), nested under a per-show base path. The purchase draft lives in the Redux store so it survives navigation between step routes.
- **Step guards**: a step opened without its required prior selection redirects to the earliest incomplete step; the whole wizard redirects unauthenticated users to `/login` with a return path.
- **Backend mock catalog endpoints** serving hardcoded data: halls with showtimes, and a per-hall seat map with some seats hardcoded as occupied.
- **Backend persistence of purchases**, keyed by the session email (the favorites pattern): create ticket, list own tickets. No session → `401`.
- **My Tickets page** (`/tickets`, signed-in only) listing the user's upcoming visits with show, hall, showtime and seat, plus an empty state, and a navigation link in the account bar.
- **Analytics**: a `ticket_purchased` event in the event catalog; page views of the new routes through the existing tracking.
- **Design canvas first**: frames for all wizard steps, the My Tickets page and the card button state added to `design/ScreenScout-design.pen` using existing design tokens before implementation.
- **Tests**: unit suites for the new backend routes and frontend tasks/presenters; one combined E2E spec covering the full purchase flow and re-login persistence.

## Out of scope

- Real seat availability tracking or conflict prevention — occupied seats are hardcoded, and two users may purchase the same seat.
- Payment processing or any payment-system integration.
- Ticket cancellation, refund or modification after purchase.
- Persistence beyond the server process lifetime (all storage stays in-memory, consistent with favorites, sessions and flags).
- Pagination, sorting controls or filtering on the My Tickets page.
- Admin editing of the hall/showtime/seat catalog.
- Any TVmaze integration for the ticket feature — catalog and purchases are served entirely from the backend's own mock data.

## Technical limitations

- **In-memory backend storage**: tickets, sessions and flags are lost on server restart. Personalization is keyed by the normalized session email, not a durable user record — tickets remain accessible after re-login only while the server process lives (same guarantee as favorites).
- **Feature-flag pipeline**: the new flag must be seeded in the server flag storage; runtime toggling and live delivery come from the existing SSE mechanism (`useFeatureFlag`), with no new flag infrastructure.
- **Architecture rules**: the Redux store is the single source of truth and the URL is never read back for selection state — the wizard draft must live in the store, not in route/query state. Navigation decisions belong to presenters; Views stay declarative.
- **Module boundaries**: modules may not import each other. The Buy Ticket button rendered by `shows` module cards must be a `shows`-owned component navigating via app-level path constants; wizard and My Tickets screens live in a `tickets` module.
- **Design token sync**: any new token introduced on the canvas must be mirrored identically in `web/src/styles/tokens.css`.

## Acceptance Criteria

- [ ] With `isBuyTicketEnabled` true, every show card (grid and row variants) displays a Buy Ticket button; with the flag false, no card displays it.
- [ ] Toggling the flag in the admin panel adds/removes the button on open pages without a reload.
- [ ] Clicking Buy Ticket while signed out redirects to `/login`, and after sign-in the user lands on the purchase flow for the chosen show.
- [ ] The wizard consists of four distinct routes (hall, showtime, seat, summary) under a per-show base path; each step is directly addressable by URL.
- [ ] The hall step lists halls from the catalog endpoint; the showtime step lists only the selected hall's showtimes; the seat step renders the hall's seat map with occupied seats visually distinct and unselectable.
- [ ] Opening a wizard step whose prerequisite selection is missing redirects to the earliest incomplete step.
- [ ] The summary step displays the selected show, hall, showtime and seat; confirming creates the purchase and navigates to the My Tickets page.
- [ ] Ticket create/list endpoints return `401 { error }` without a valid session cookie.
- [ ] The list endpoint returns only tickets belonging to the session email — a second signed-in email never sees the first user's tickets.
- [ ] After sign-out and sign-in with the same email (no server restart), previously purchased tickets are listed on My Tickets.
- [ ] My Tickets shows an empty state for a user with no purchases and is unreachable (redirect) while signed out.
- [ ] A completed purchase produces a `ticket_purchased` event visible in the `/analytics` viewer.
- [ ] Frames for all new screens exist on the pen.dev design canvas and use existing design tokens.
- [ ] Unit tests cover the ticket routes (auth, validation, per-email isolation), the catalog endpoints, the purchase/list tasks and the flag gating of the button; one E2E spec covers sign-in → buy → My Tickets → re-login persistence.
