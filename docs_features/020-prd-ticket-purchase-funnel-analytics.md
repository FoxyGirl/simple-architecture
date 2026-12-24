# PRD: Ticket Purchase Funnel Analytics

**Date**: 2026-12-18
**Status**: Draft

## Purpose

Admins need to know whether visitors complete the ticket purchase flow and where they drop off. Today the `/analytics` viewer shows a flat per-identity event timeline: the ticket events added by PRD 017/018 are visible one by one, but nothing aggregates them into a funnel, and the selection events carry no show id, so an event cannot be attributed to a concrete purchase attempt. This feature collects the missing funnel data, aggregates it on the backend and exposes it on a dedicated viewer page.

## User Scenarios

- Admin (email contains `admin`, any case) with the buy-ticket flag enabled opens any page -> the account bar shows a "Tickets Analytics" link right after the existing "Analytics" link -> clicking it opens `/analytics/tickets` with the funnel.
- Signed-out visitor opens `/analytics/tickets` directly -> redirected to the sign-in page and returned to `/analytics/tickets` after signing in.
- Signed-in user whose email does not contain `admin` opens `/analytics/tickets` -> redirected to Home.
- Admin opens `/analytics/tickets` while the buy-ticket flag is off -> redirected to Home, and the account-bar link is not rendered at all.
- Admin opens the funnel after one visitor completed a purchase -> every stage up to `purchased` counts one attempt and the outcomes report one purchased attempt.
- Admin opens the funnel after a visitor who chose a hall and a showtime but never picked a seat -> `showtime_select` is the last reached stage, the attempt is reported as abandoned and "stopped at" lists the showtime stage.
- Admin opens the funnel after a failed purchase attempt -> the outcomes report one error and the error reasons list the backend message with its count.
- Admin opens the funnel after a guest clicked "Buy Ticket" and left for sign-in -> the attempt stays at `flow_start` and is counted in the sign-in detours.
- Admin opens the funnel with an empty analytics storage -> every stage shows zero and the panel renders its empty state.
- Admin opens the funnel while the request is in flight or failed -> the loading and error states render like the existing viewer panels.
- Admin opens the identity timeline of a visitor who reached the Summary step -> the new summary event renders with the Tickets accent and a human-readable description.

## In scope

- **Funnel data on the client**: `showId` and `showName` added to the `ticket_hall_select`, `ticket_showtime_select` and `ticket_seat_select` payloads (the typed helpers move to a single object parameter); a new catalog event `ticket_summary_open` with its typed helper, emitted once per Summary step mount and only when the draft is complete.
- **Backend aggregate**: `GET /api/analytics/funnel`, served from the in-memory analytics storage behind the existing viewer guard (`requireAnalyticsViewer`), answering attempt and identity counts per funnel stage, the outcome counts, the "stopped at" distribution, the purchase error reasons, the sign-in detour count and a generation timestamp. No query filters in this iteration; an empty storage answers zeros, never an error.
- **Attempt segmentation rule** (backend): `ticket_flow_start` opens an attempt and carries its `showId`; a following event advances the attempt when its `payload.showId` matches; an event without `showId` (older clients) advances the last open attempt of the same identity; the next `flow_start` closes the previous attempt as abandoned; `seat_select` is reached on the first seat event with `selected: true`; the outcome precedence is purchased > error > abandoned.
- **Web Entity and Task**: a third region (`funnel`, `funnelStatus`) in the `analytics` slice with its actions and selectors, plus a `loadFunnel` Task mirroring `loadAnalyticsUsers` (in-flight abort, region statuses, the shared load-result type promoted to the `admin` module's shared location).
- **New page** `web/src/modules/admin/routes/AnalyticsTicketsPage/`: View + Presenter per `docs/architecture.md`, a `FunnelPanel` sub-component with its own presenter and derived-state utilities (stage rows with counts, conversion against the started attempts, drop-off from the previous stage, bar width; empty/has-funnel flags), a heading, a link back to `/analytics`, and loading / error / empty states.
- **Route** `/analytics/tickets` with the `firstMatching` guard matrix used by `/analytics`: authenticated viewer email -> the page, authenticated non-viewer -> Home, session ready -> sign-in redirect with the return path.
- **Account bar link** "Tickets Analytics", rendered after the "Analytics" link only when the session email passes `isAnalyticsViewerEmail` and `useFeatureFlag(FEATURE_FLAG.BUY_TICKET)` is on.
- **Flag gate in the page presenter**: `useFeatureFlag(FEATURE_FLAG.BUY_TICKET)` with a redirect to Home when off — the `MyTicketsPage` pattern.
- **Viewer timeline support**: the new event joins the `TICKETS` accent kind and gains a description template.
- **Styling from existing tokens only**; CSS Module type declarations regenerated.
- **Docs**: `AGENTS.md` (the new endpoint and page) and `docs/architecture.md` (Routes and analytics sections).
- **Tests**: unit suites for the segmentation/aggregation, the route guard, the Task, the page presenter, the derived-state utilities, the account-bar link and the catalog/helpers.

## Out of scope

- Backend enforcement of the buy-ticket flag on the funnel endpoint: only the viewer guard applies, the flag stays a client-side UX gate.
- Filters (`showId`, date range), pagination, sorting controls, chart libraries and CSV export.
- Stitching a guest-started attempt with its signed-in continuation (no shared key is added to the payloads; attribution rules of PRD 015 stay as they are).
- Per-identity funnel drill-down inside the HistoryTimeline and any change to the existing `/analytics` page layout, panels and filters.
- Design canvas updates: the new page and panel are code-only, `design/ScreenScout-design.pen` is untouched (the PRD 016 precedent).
- New design tokens or changes to `web/src/styles/tokens.css`.
- Durable analytics storage: the in-memory store and its restart behavior stay as they are.
- New E2E specs; only targeted runs of the existing analytics and buy-ticket specs as regression.
- Changes to the purchase flow behavior itself (steps, guards, navigation, prices, seat availability).

## Technical limitations

- **Feature flags arrive asynchronously**: flags are fed by the SSE stream (`applyFeatureFlags`), and `useFeatureFlag` narrows the pre-snapshot `undefined` to `false`. A deep link to `/analytics/tickets` can therefore be redirected to Home before the first snapshot lands. This is accepted: `/tickets` (`MyTicketsPage`) behaves the same way today.
- **Identity split at sign-in**: attribution is stamped at track time and a valid `anonymousId` wins over the session email at ingest, so a guest-started attempt is stored under the visitor id while its continuation is stored under the email. The funnel counts them as two identities and surfaces the scale through the sign-in detour count; no stitching is attempted.
- **In-memory analytics storage**: a server restart clears every event, so the funnel is not durable and counts reset.
- **Ingest-time timestamps and batching**: events are batched (interval flush, `pagehide` beacon with `keepalive`), so ordering inside one timestamp is arrival order and the last events of an abandoned attempt may arrive after the funnel was read.
- **Mixed client versions**: events tracked before this feature carry no `showId`; the backward-compatible fallback advances the last open attempt, which can mis-attribute an attempt when one identity runs two shows in parallel.
- **Catalog discipline**: event-name literals may only live in the analytics catalog (`catalog.test.ts` enforces it) and the catalog-size assertion must be updated with the new event.
- **Architecture rules**: View/Presenter (`docs/architecture.md`), derived-state rules (`rules/derived-state.md`), manual memoization while the React Compiler is disabled (`rules/react-memoization.md`), module boundaries (`modules/admin` owns both viewer pages; a lateral module import is forbidden), lib seam rules (`docs/libs.md`), the 120-line file limit, CSS Modules with generated `.d.ts`.
- **AGENTS testing rules**: 3-5 focused cases per module, no tests for trivial markup or prop passing, E2E only targeted.

## Acceptance Criteria

- [ ] A signed-in viewer email with the buy-ticket flag on sees a "Tickets Analytics" link immediately after "Analytics" in the account bar, pointing at `/analytics/tickets`; the link is absent for guests, for non-viewer emails and while the flag is off.
- [ ] `/analytics/tickets` renders the funnel page for an authenticated viewer email; an authenticated non-viewer is redirected to Home; a signed-out visitor is redirected to sign-in and lands back on `/analytics/tickets` after signing in.
- [ ] An authenticated viewer opening `/analytics/tickets` while the buy-ticket flag is off is redirected to Home.
- [ ] `GET /api/analytics/funnel` answers 200 with the aggregate to a viewer, 401 without a session and 403 to a signed-in non-viewer, and it does not depend on the buy-ticket flag.
- [ ] An attempt is segmented from its `ticket_flow_start`, advanced only by events carrying the same `showId` (events without `showId` advance the last open attempt of that identity) and closed by the next `flow_start` or by the end of the identity's history.
- [ ] The response reports attempt and identity counts for the stages `flow_start`, `hall_select`, `showtime_select`, `seat_select`, `summary_open` and `purchased`, plus `outcomes` (`purchased` / `error` / `abandoned`), `stoppedAt`, `errorReasons` (message and count), `signInDetours` and `generatedAt`.
- [ ] `seat_select` is counted once per attempt, on the first seat event with `selected: true`; a deselection never removes the stage.
- [ ] An empty analytics storage produces zeros and the page renders its empty state; a failed request renders the error panel; an in-flight request renders the loading state.
- [ ] `ticket_hall_select`, `ticket_showtime_select` and `ticket_seat_select` payloads carry `showId` and `showName`; no selection event is tracked when the flow has no show in the draft.
- [ ] `ticket_summary_open` is emitted exactly once per Summary step mount when the draft is complete and never for an incomplete draft.
- [ ] The new event renders in the HistoryTimeline with the Tickets accent kind and a human-readable description.
- [ ] The funnel page introduces no new CSS tokens and no `design/ScreenScout-design.pen` changes.
- [ ] `AGENTS.md` and `docs/architecture.md` document the new page and the new endpoint.
- [ ] `npm run typecheck`, `npm run lint`, `npm run test:unit` and `npm run test:all` pass without errors.
