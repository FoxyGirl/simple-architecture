# Plan: Ticket Purchase Funnel Analytics

**PRD:** docs_features/020-prd-ticket-purchase-funnel-analytics.md

**Date:** 2026-12-18

## Implementation Phases

### Phase 1: Funnel event data on the client (Tracer Bullet)

**Goal:** The ticket events carry everything a funnel needs — the show identity on every selection and an explicit Summary-step arrival — and the new event is readable in the existing `/analytics` timeline. No new page, no backend change: the minimum work path that makes the aggregate possible.

**Affects:** frontend

**Tasks:**

- [x] `web/src/libs/analytics/adapters/events.ts`: add `TICKET_SUMMARY_OPEN: 'ticket_summary_open'` immediately before `TICKET_PURCHASED`, keeping the funnel order of the catalog (23 -> 24 names).
- [x] `web/src/libs/analytics/adapters/trackTickets.ts`: switch `trackTicketHallSelect`, `trackTicketShowtimeSelect` and `trackTicketSeatSelect` to a single object parameter that carries the flow's show, and add `showId` / `showName` to their payloads; add `trackTicketSummaryOpen({ show, hallName, showtimeLabel, seatCount })`; export it from `web/src/libs/analytics/index.ts`.
- [x] `useHallStep`, `useShowtimeStep`, `useSeatStep`: read the draft show through `selectPurchaseShow`, pass it to the helpers and skip tracking while it is `null` (an incomplete draft renders the step's empty state).
- [x] `useSummaryStep`: fire `trackTicketSummaryOpen` once per mount through a `useRef` guard and only when `hasSummary`, so a StrictMode double-mount and an incomplete draft never duplicate or fake the stage. (Landed as the `SummaryStep/logic/useTrackSummaryOpen.ts` helper hook the presenter calls with `hasSummary` — the inline effect pushed `useSummaryStep.ts` past the 120-line limit; mirrors the `useStepNavigation` precedent.)
- [x] `HistoryTimeline/logic/utils/eventKind.ts`: add `TICKET_SUMMARY_OPEN` to the `TICKETS` group; `describeEvent.ts`: add its template ("Opened the purchase summary for {showName} — {hallName}, {showtimeLabel}, {seatCount} seats").

**Tests:**

- [x] `adapters/tests/catalog.test.ts`: catalog size 23 -> 24 (the literal-scan case keeps passing).
- [x] `adapters/tests/trackTickets.test.ts`: the three selection payloads carry `showId` / `showName`; the `ticket_summary_open` payload and the catalog order of the ticket helpers.
- [x] `eventKind.test.ts` and `describeEventTickets.test.ts`: the new name maps to the Tickets kind and renders its description.
- [x] `useSummaryStep.test.tsx`: `trackTicketSummaryOpen` fires once with a complete draft; the incomplete-draft case fires neither the summary event nor a purchase event. (Landed in the new `useSummaryStepTracking.test.tsx` — `useSummaryStep.test.tsx` was at the 120-line limit; both existing summary suites moved to the shared `analyticsSpiesFactory` mock.)
- [x] `useHallStep.test.tsx` / `useShowtimeStep.test.tsx` / `useSeatStepSelection.test.tsx`: updated helper arguments (with the show) and one no-show case per step where nothing is tracked. (The seat-step tracking cases live in the new `useSeatStepTracking.test.tsx` — `useSeatStepSelection.test.tsx` was at the 120-line limit and keeps the draft-behavior cases.)

**When ready:** `npm run test:unit -w web` and `npm run typecheck` are green; a completed purchase shows `ticket_summary_open` in the identity timeline with the Tickets accent; the flow behavior is unchanged.

**Acceptance Criteria:**

- [x] `ticket_hall_select`, `ticket_showtime_select` and `ticket_seat_select` payloads carry `showId` and `showName`.
- [x] No selection event is tracked while the draft has no show.
- [x] `ticket_summary_open` is emitted exactly once per Summary step mount with a complete draft and never for an incomplete one.
- [x] The event name literal exists only in the analytics catalog; the timeline shows the new event with the Tickets kind and a description.

### Phase 2: Backend funnel aggregate

**Goal:** `GET /api/analytics/funnel` answers the aggregated funnel — attempts and identities per stage, outcomes, where attempts stopped, purchase error reasons and sign-in detours — computed from the in-memory storage behind the existing viewer guard.

**Affects:** backend

**Tasks:**

- [x] `server/routes/analytics/constants.ts`: `FUNNEL_STAGE` (`flow_start`, `hall_select`, `showtime_select`, `seat_select`, `summary_open`, `purchased`) and `FUNNEL_OUTCOME` (`purchased`, `error`, `abandoned`) as the wire vocabulary, with the unions in `types.ts`.
- [x] `server/routes/analytics/types.ts`: `TicketFunnel`, `FunnelStageCount`, `FunnelOutcomeCounts`, `FunnelStopReason`, `FunnelErrorReason` — the response contract, documented as the viewer's source.
- [x] `server/routes/analytics/funnel.ts`: `buildTicketFunnel(eventsByUserId)` — per identity in timestamp order, segment attempts on `ticket_flow_start`, advance a stage only when `payload.showId` matches the attempt (an event without `showId` advances the last open attempt for backward compatibility), count `seat_select` on the first event with `selected: true`, resolve the outcome as purchased > error > abandoned, close an attempt on the next `flow_start`, and aggregate stage/identity counters, `stoppedAt`, `errorReasons` and `signInDetours`. (Segmentation lives in `funnelAttempts.ts` and the ordered stage/event map in `funnelStages.ts` — `funnel.ts` exceeded the 120-line limit as one file; `stoppedAt` lists the last reached stage of every non-purchased attempt in funnel order and `errorReasons` counts one message per error outcome.)
- [x] `server/routes/analytics/analytics.ts`: mount `GET /analytics/funnel` behind `requireAnalyticsViewer` (no flag check), answering `buildTicketFunnel(eventsByUserId)`; extend the router JSDoc; keep every file within the 120-line limit.

**Tests:**

- [x] `server/routes/analytics/tests/funnel.test.ts`: a full pass reaches every stage; an attempt stopped at each stage lands in `stoppedAt`; two attempts of one identity count separately; an event of another `showId` does not advance the attempt; legacy events without `showId` advance the last open attempt; a deselection keeps `seat_select`; error reasons are grouped by message; a guest `flow_start` with `requiresSignIn` counts as a detour; events without a `flow_start` are ignored. (The segmentation cases live in the new `funnelSegmentation.test.ts` and the event factory in `funnelFixtures.ts` — both files stay within the 120-line limit.)
- [x] `server/tests/app.analyticsFunnel.test.ts` (supertest with `analytics-probe.ts`): 401 without a session, 403 for a signed-in non-viewer, 200 with the documented shape for a viewer email, zeros on an empty storage, and the same 200 while the buy-ticket flag is off. (The empty-storage and flag-off cases share one suite case; the probe gained `getFunnel` / `getFunnelAnonymous`.)

**When ready:** `npm run test:unit -w server` and `npm run typecheck` are green; a viewer session receives the aggregate from the seeded storage; the frontend is untouched.

**Acceptance Criteria:**

- [x] The endpoint answers 200 to a viewer, 401 without a session, 403 to a non-viewer, and never depends on the buy-ticket flag.
- [x] Attempts are segmented per `ticket_flow_start` and advanced only by events of the same `showId` (legacy events without `showId` advance the last open attempt).
- [x] The response carries per-stage attempt and identity counts, `outcomes`, `stoppedAt`, `errorReasons`, `signInDetours` and `generatedAt`.
- [x] An empty storage answers zeros instead of an error.

### Phase 3: Funnel Entity region and load Task

**Goal:** The web store owns the funnel as a third region of the analytics Entity and a Task loads it with the same in-flight and status discipline as the identity list — the page of Phase 4 only reads it.

**Affects:** frontend

**Tasks:**

- [x] `web/src/types/analytics.ts`: mirror the funnel wire types (`TicketFunnel`, `FunnelStageCount`, `FunnelOutcomeCounts`, `FunnelStopReason`, `FunnelErrorReason`). (The stage/outcome unions derive from the new `FUNNEL_STAGE` / `FUNNEL_OUTCOME` constants in `web/src/constants/analytics.ts`, mirroring the server vocabulary per the constants convention.)
- [x] `web/src/store/analytics/`: `types.ts` gains `funnel: TicketFunnel | null` and `funnelStatus`; `analyticsSlice.ts` gains the region in `EMPTY_STATE` plus `setAnalyticsFunnel` / `setAnalyticsFunnelStatus` (payload writes settle the region, mirroring the users/events reducers); `selectors.ts` and `index.ts` export them.
- [x] Promote `AnalyticsLoadResult` from `AnalyticsPage/logic/tasks/types.ts` to `web/src/modules/admin/tasks/types.ts` — the nearest common ancestor of the two viewer pages — and update the existing task imports.
- [x] `web/src/modules/admin/routes/AnalyticsTicketsPage/logic/tasks/loadFunnel.ts`: `GET /api/analytics/funnel` through `requestJson`, aborting the previous in-flight run, marking the region loading up front and settled on every outcome, returning the shared load result (the page folder is created here; its View lands in Phase 4).

**Tests:**

- [x] `loadFunnel.test.ts`: a success stores the payload verbatim and settles the region; a failure keeps the stored funnel and sets the error status with the backend message. (The success case also asserts the loading status up front; the shared fixtures live in `tests/helpers.ts`.)
- [x] `loadFunnelAbort.test.ts`: a superseded run returns `ABORTED` and never overwrites the newer payload (mirroring `loadAnalyticsUsersAbort.test.ts`).
- [x] The existing `AnalyticsPage` task suites stay green after the `AnalyticsLoadResult` move. (The analytics Entity and store smoke suites also gained the new funnel fields and the Entity funnel round-trip.)

**When ready:** `npm run test:unit -w web` and `npm run typecheck` are green; the funnel region and its Task are covered; no UI exists yet.

**Acceptance Criteria:**

- [x] The analytics Entity exposes `funnel` / `funnelStatus` with selectors, and a fresh app holds `null` and `idle`.
- [x] `loadFunnel` aborts a superseded run, settles the region on every outcome and stores the backend payload verbatim.
- [x] The shared load-result type lives in `modules/admin/tasks/` and both viewer pages' tasks import it from there.

### Phase 4: AnalyticsTicketsPage and FunnelPanel

**Goal:** The viewer page renders the funnel — stage rows with conversion and drop-off, outcomes, where attempts stopped, error reasons and sign-in detours — with loading, error and empty states, and redirects to Home while the buy-ticket flag is off.

**Affects:** frontend

**Tasks:**

- [x] `AnalyticsTicketsPage/logic/utils/buildFunnelRows.ts` (+ `types.ts`): pure stage rows — label, attempts, identities, conversion against the started attempts, drop-off from the previous stage, bar width — one object parameter per `rules/derived-state.md`. (Prepared labels carry the display text, so the View only renders them; missing stages render as zero rows in canonical order.)
- [x] `AnalyticsTicketsPage/logic/utils/getIsEmptyFunnel.ts` and `getHasFunnel.ts`: single-condition derived flags over the request state and the loaded aggregate. (The pre-load `null` aggregate is neither empty nor has-data, so the first run never flashes the empty state.)
- [x] `AnalyticsTicketsPage/logic/useAnalyticsTicketsPage.ts`: `useFeatureFlag(FEATURE_FLAG.BUY_TICKET)` with a `navigate(HOME_PATH, { replace: true })` effect when off (the `MyTicketsPage` pattern), `loadFunnel` once on mount behind a `hasFetched` ref, a local `funnelErrorMessage`, and the prepared loading/error flags through `~/utils/request-state`.
- [x] `AnalyticsTicketsPage/FunnelPanel/`: View + `logic/useFunnelPanel.ts` + CSS Module from existing tokens only (panel styling of `/analytics`), rendering the stage rows, the outcomes, the stopped-at list, the error reasons, the sign-in detour count and the loading / error / empty states. (The side-list View lives in the private `FunnelPanel/FunnelList/` child with its own CSS Module — the single FunnelPanel View file exceeded the 120-line limit.)
- [x] `AnalyticsTicketsPage.tsx`, `index.ts`, `types.ts` and the page CSS Module: heading, a link back to `/analytics` and the panel; regenerate the CSS Module declarations (`npm run css-types`). (The page types hold the prepared `FunnelRow` / `FunnelStatRow` models; the generated declarations are committed.)

**Tests:**

- [x] `buildFunnelRows.test.ts`: conversion and drop-off for a full funnel, zeros for an empty aggregate, stable row order.
- [x] `getIsEmptyFunnel.test.ts`: empty while loading or failed, empty for a zero-attempt funnel, non-empty otherwise. (A sibling `getHasFunnel.test.ts` covers the complementary has-data flag.)
- [x] `useAnalyticsTicketsPage.test.tsx`: loads the funnel once on mount, exposes the backend message on failure, and redirects to Home while the flag is off (mock `~/libs/featureFlags` as `AccountBarTicketsLink.test.tsx` does).
- [x] One `FunnelPanel` states case (loading / empty / error) only where the panel prepares data itself; no tests for trivial markup. (One page integration case also proves the stubbed aggregate reaches the rendered stages, outcomes, error reasons and detour count.)

**When ready:** With a stubbed funnel response the page renders the stages, outcomes and stop reasons; with the flag off it redirects to Home; `npm run test:unit -w web`, `npm run typecheck` and `npm run lint` are green.

**Acceptance Criteria:**

- [x] The page shows per-stage attempts with conversion against the started attempts and the drop-off from the previous stage.
- [x] Outcomes, the stopped-at distribution, the purchase error reasons and the sign-in detour count are visible.
- [x] Loading, error and empty states render like the existing viewer panels, with the error message of the failed run.
- [x] An authenticated viewer is redirected to Home while `FEATURE_FLAG.BUY_TICKET` is off.
- [x] No new CSS tokens are introduced and `design/ScreenScout-design.pen` is untouched.

### Phase 5: Route, account bar link, docs and final verification

**Goal:** The page is reachable — a guarded `/analytics/tickets` route and a "Tickets Analytics" account-bar link after "Analytics" — and the repository documentation and checks reflect the feature.

**Affects:** frontend

**Tasks:**

- [x] `web/src/constants/routes.ts`: `ANALYTICS_TICKETS_PATH = '/analytics/tickets'` with JSDoc (viewer email + buy-ticket flag), exported from the constants barrel.
- [x] `App/Routes/logic/useRoutes.ts`: prepare `analyticsTicketsRedirectState` next to the existing redirect states.
- [x] `App/Routes/index.tsx`: the route with the `firstMatching` guard matrix — authenticated viewer email -> `AnalyticsTicketsPage`, authenticated non-viewer -> Home, session ready -> sign-in redirect with the `/analytics/tickets` return path.
- [x] `App/Layout/AccountBar/AccountBar.tsx`: the "Tickets Analytics" link directly after the "Analytics" link, rendered only for `isAnalyticsViewer && canBuyTicket` (the flag is already read in the View through `useFeatureFlag`).
- [x] Docs: `AGENTS.md` (the `/api/analytics/funnel` endpoint and the `/analytics/tickets` page in the analytics description) and `docs/architecture.md` (the Routes guard list and the analytics lib/viewer section).
- [x] Final verification: `npm run css-types`, `npm run test:unit`, `npm run test:all`, `npm run typecheck`, `npm run lint`, `npx prettier --check` on the touched files, and the targeted `npx playwright test e2e/analytics.spec.js` plus `npx playwright test e2e/buy-ticket.spec.js`. (The analytics E2E helper's link/heading locators became `exact` so `Analytics` no longer also matches `Tickets Analytics`; both targeted specs pass.)

**Tests:**

- [x] `App/Routes/tests/Routes.analyticsTicketsRoute.test.tsx` (mirroring `Routes.analyticsRoute.test.tsx` with `routesHarness`): a signed-out deep link goes to sign-in and returns to `/analytics/tickets`; a signed-in non-viewer lands on Home; a viewer email renders the page heading.
- [x] `App/Layout/AccountBar/tests/AccountBarTicketsAnalyticsLink.test.tsx` (mirroring `AccountBarTicketsLink.test.tsx` / `AccountBarAnalyticsLink.test.tsx`): the link is hidden for guests, hidden for a non-viewer email, hidden while the flag is off, and visible with the `/analytics/tickets` href for a viewer with the flag on. (The visible case also proves the link sits immediately after `Analytics`.)

**When ready:** A viewer with the flag on reaches the funnel from the account bar and by deep link, every guard redirects as specified, and all repository checks pass.

**Acceptance Criteria:**

- [x] The "Tickets Analytics" link renders immediately after "Analytics" only for a viewer email with the buy-ticket flag on, and points at `/analytics/tickets`.
- [x] The route guard matrix matches `/analytics`: viewer -> page, authenticated non-viewer -> Home, signed-out -> sign-in with the return path.
- [x] `AGENTS.md` and `docs/architecture.md` document the new endpoint and page.
- [x] `npm run typecheck`, `npm run lint`, `npm run test:unit` and `npm run test:all` pass without errors, and the targeted E2E specs pass.

## Verification Notes

- Per AGENTS rules: iterate with `npm run test:unit`, run `npm run test:all` before finishing, and run E2E only targeted (`npx playwright test e2e/analytics.spec.js`, `e2e/buy-ticket.spec.js`). No new E2E spec is written — the funnel adds no new critical browser flow beyond the guarded route, which the route suite covers.
- Phases are stoppable and each leaves a workable app: after Phase 1 the timeline carries the funnel data; after Phase 2 the aggregate is queryable (e.g. through the existing probe helper); after Phase 3 the store region and Task exist; after Phase 4 the page renders but is not yet routed; Phase 5 wires the route, the link and the docs.
- Phase 4 before Phase 2 is possible only with a stubbed response — the page renders its error state against a missing endpoint, which is the intended degraded behavior.
- The guest -> sign-in identity split is accepted (PRD "Technical limitations"): guest attempts stay at `flow_start` and are reported through `signInDetours`; no payload stitching is added.
- The design canvas is intentionally untouched (code-only iteration, the PRD 016 precedent); the panel reuses the existing `/analytics` panel styling and tokens.
- No commits are made by the agent — work is left staged/unstaged per the repository git workflow.
