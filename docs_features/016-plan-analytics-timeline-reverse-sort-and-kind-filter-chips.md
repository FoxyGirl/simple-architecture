# Plan: Analytics Timeline Reverse Sort and Kind Filter Chips

**PRD:** docs_features/016-prd-analytics-timeline-reverse-sort-and-kind-filter-chips.md

**Date:** 2026-12-12

> The feature is frontend-only: the backend keeps serving histories ascending,
> filtering and ordering are presentation logic of the HistoryTimeline panel
> (per the PRD technical limitations). Every phase touches `web/` only.
> Phases follow the repository workflow: tests first (red -> green),
> `npm run typecheck`, `npm run lint`, `npm run test` green after each phase.

## Implementation Phases

### Phase 1: Reverse-chronological Timeline (Tracer Bullet)

**Goal:** The selected identity's history reads newest-first — the most
recent day group on top, entries inside each day in descending time order —
with every existing suite updated to the new order contract.

**Affects:** frontend

**Tasks:**

- [x] Rewrite the order assertions of
      `web/src/pages/AnalyticsPage/HistoryTimeline/tests/HistoryTimeline.test.tsx`
      to the new contract (red first): the `Dec 11, 2026` day heading renders
      before `Dec 10, 2026`, and inside a day the later timestamp comes first
      (e.g. the 12:04:33 `analytics_user_select` entry above the 09:58:12
      `app_boot` entry).
- [x] In `HistoryTimeline/logic/useHistoryTimeline.ts`, feed the Entity's
      ascending `selectAnalyticsEvents` array into `buildDayGroups` reversed,
      keeping the util's consecutive-same-day grouping contract untouched (no
      second grouping implementation).
- [x] Update the order contract comments in
      `AnalyticsPage/utils/timelineGroups.ts` and in the `AnalyticsDayGroup`
      type doc of `AnalyticsPage/types.ts` (chronological -> newest-first,
      entries descending inside a day).
- [x] Audit the remaining order-sensitive suites
      (`HistoryTimelineStates.test.tsx`, `AnalyticsPage/tests/*`,
      `e2e/analytics.spec.js`) and adjust only real order assertions (today:
      the E2E spec locates entries by description and stays order-agnostic).

**Tests:**

- [x] The rewritten `HistoryTimeline.test.tsx` order test fails before the
      presenter change and passes after it.
- [x] `HistoryTimelineStates.test.tsx` and the page suites pass unchanged or
      with order-only edits.
- [x] `npm run test -w web`, `npm run typecheck`, `npm run lint` pass;
      `npx playwright test e2e/analytics.spec.js` stays green.

**When ready:** With an identity selected whose events span several days, the
first row of the Timeline is its most recent event and the day headings read
newest to oldest; no suite asserts the old ascending order.

**Acceptance Criteria:**

- [x] PRD "Order" criterion met: newest day group first, entries inside every
      day in descending time order.
- [x] All pre-existing suites pass with no weakened assertions (order
      assertions rewritten to the new contract, not deleted).

### Phase 2: Kind Filter Chips With Multi-Select and Accent Outline

**Goal:** The decorative legend becomes a row of toggle chips ("All events"
first, then the five kinds) that filter the visible Timeline by the union of
the selected kinds, with the accent outline and `aria-pressed` on every
active chip and "All events" as the default/reset state.

**Affects:** frontend

**Tasks:**

- [x] Add the pure util `AnalyticsPage/utils/filterEventsByKinds.ts`
      (`filterEventsByKinds(events, kinds)`: empty selection returns all
      events, otherwise only events whose `eventKind` is selected, so
      `unknown`-kind events survive only the unfiltered state) and export it
      through the `utils/index.ts` barrel.
- [x] Extend the `useHistoryTimeline` presenter with the presentation state
      `selectedKinds` (readonly array), `onToggleKind(kind)` and
      `onSelectAllKinds()`; pipe the Entity events through the util before
      the Phase 1 reverse+grouping step; expose the per-chip active flags and
      handlers to the View (no store writes, no Tasks, no refetches).
- [x] Rework `HistoryTimeline.tsx`: the legend `<span>`s become
      `<button type="button">` chips — "All events" first (label only, no
      dot, label constant in `HistoryTimeline/constants.ts`), then
      `LEGEND_KINDS` chips keeping their dot and label — wired to the
      presenter handlers with `aria-pressed`.
- [x] Rework `HistoryTimeline.module.css`: `.chip` pill button with a
      transparent 1px border and identical padding in both states (no layout
      shift), `.chipActive` setting `border-color: var(--accent)` for kinds
      and "All events" alike; regenerate
      `HistoryTimeline.module.css.d.ts` via `npm run css-types`.
- [x] Add `HistoryTimeline/tests/HistoryTimelineFilterChips.test.tsx`
      covering: default state (All events pressed + outlined, kind chips
      unpressed, `unknown` event visible), single-kind filtering, the
      multi-select union, deselection of one kind, deselecting the last kind
      returning to "All events", the reset via clicking "All events", the
      outline class on exactly the active chips, and equal chip geometry
      active vs inactive.
- [x] Add `AnalyticsPage/utils/tests/filterEventsByKinds.test.ts` for the
      util: empty selection passes everything (including `unknown`), a
      selection keeps only its kinds, multiple kinds union, order of the
      input preserved.

**Tests:**

- [x] Both new suites are written red and turn green with the implementation.
- [x] Phase 1 suites and the page suites stay green; `npm run test -w web`,
      `npm run typecheck`, `npm run lint` pass.

**When ready:** A reviewer can narrow the Timeline to any combination of the
five kinds and return to the full history via "All events" or by deselecting
everything; active chips are visibly outlined with no row jitter.

**Acceptance Criteria:**

- [x] PRD chip-row criterion: "All events" first, then Browsing, Search,
      Favorites, Account, Flags, every chip a button with `aria-pressed`.
- [x] PRD default-state, single-kind, union, deselect, last-deselect and
      reset-via-"All events" criteria met, including `unknown`-kind events
      visible only in the unfiltered state.
- [x] PRD outline criterion met: `var(--accent)` 1px outline on every active
      chip, no layout shift on toggle.
- [x] The changed stylesheet's `.d.ts` is regenerated and committed.

### Phase 3: Filtered Count, Empty-Filter State and Selection Persistence

**Goal:** The header meta count follows the filter, an identity whose events
are all filtered out gets its own message, and the selection behaves as
view-level state: it survives identity switches and disappears on reload.

**Affects:** frontend

**Tasks:**

- [x] Compute the `headingMeta` event count in `useHistoryTimeline` from the
      filtered visible events (with `pluralize`), equal to the identity total
      when no filter is applied; the user/visitor suffix stays as today.
- [x] Split the empty conditions in the presenter and the View: identity with
      zero events keeps "No events recorded for this identity yet.", while
      "has events but none passes the filter" renders the new dedicated
      message; the no-selection message stays untouched.
- [x] Extend `HistoryTimelineFilterChips.test.tsx`: the meta count updates on
      every toggle and equals the total when unfiltered; the empty-filter
      message appears for a filter matching nothing while
      `HistoryTimelineStates.test.tsx` keeps the zero-events and
      no-selection messages green.
- [x] Add a persistence test: apply a filter, switch the selected identity
      through the store selection, assert the same chips stay pressed and the
      filter applies to the new history; assert toggling chips writes nothing
      to `localStorage`/URL and dispatches no analytics Task (events array and
      loading statuses unchanged).
- [x] Assert in the `UserListPanel` suite (or the page suite) that the left
      identity list counts stay the recorded totals while a Timeline filter
      is active.

**Tests:**

- [x] The extended chip suite, the states suite and the UserListPanel/page
      suites pass; `npm run test -w web`, `npm run typecheck`, `npm run lint`
      pass.
- [x] `npm run test:e2e` stays green (the analytics spec is order- and
      filter-agnostic).

**When ready:** The header count always matches the visible Timeline; the
three panel states (no selection / no events / nothing matches the filter)
are distinguishable; a filter set for one identity is still applied after
selecting another and is gone after a page reload.

**Acceptance Criteria:**

- [x] PRD count criterion met: filtered count in the header meta, total when
      unfiltered, updates on every filter change.
- [x] PRD empty-state criterion met: dedicated empty-filter message distinct
      from the zero-events and no-selection messages.
- [x] PRD left-list criterion met: identity list counts unaffected.
- [x] PRD state criterion met: selection persists across identity switches,
      absent from URL and storage after reload.
- [x] PRD quality gates met: util + HistoryTimeline suites cover every PRD
      scenario and pass; `design/ScreenScout-design.pen` shows no diff
      (`git status` clean for the canvas).
