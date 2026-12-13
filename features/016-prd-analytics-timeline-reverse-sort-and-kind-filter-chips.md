# PRD: Analytics Timeline Reverse Sort and Kind Filter Chips

**Date**: 2026-12-12
**Status**: Draft

## Purpose

Reviewers of the collected analytics on `/analytics` currently read the
selected identity's history oldest-first and cannot narrow it down: the event
kind legend in the Timeline header is purely decorative. This feature makes
the Timeline show the most recent events first and turns the legend into
multi-select filter chips with an "All events" default, so a reviewer
immediately sees the latest activity of a user or visitor and can focus on the
event kinds they care about.

## User Scenarios

- An admin opens `/analytics` and selects an identity -> the Timeline lists
  the history newest-first: the most recent day group on top, entries inside
  each day in descending time order (the latest event is the first row).
- An admin looks at the Timeline header -> the chip row shows "All events"
  first, then the five kind chips (Browsing, Search, Favorites, Account,
  Flags); with no filter applied "All events" is active and carries the
  accent outline, and the Timeline shows every event of the identity.
- An admin clicks the "Favorites" chip -> the Timeline shows only favorite
  add/remove events; the chip gets the accent outline, "All events" loses its
  active state, and the header meta count shows the filtered number of
  events.
- An admin clicks the "Search" chip while "Favorites" is active -> the
  Timeline shows the union of favorites and search events; both chips carry
  the outline.
- An admin clicks the active "Favorites" chip again -> favorites leaves the
  filter; only search events remain visible and only "Search" stays outlined.
- An admin clicks the last remaining active kind chip -> the filter set
  becomes empty; "All events" becomes active with the outline again and the
  full history returns.
- An admin clicks "All events" while one or more kind chips are selected ->
  the whole selection is cleared and the full history returns.
- An admin applies a filter that matches none of the selected identity's
  events (e.g. only "Flags" for a user who never touched flags) -> the
  Timeline area shows a dedicated "no events match the filters" message
  instead of the list, distinct from the "no events recorded yet" message of
  an identity without any events.
- An admin switches the selected identity while a filter is active -> the
  filter selection survives the switch and is applied to the newly loaded
  history.
- An identity's history contains an event of a kind without a chip (a foreign
  / unknown event name) -> the event is visible only while no kind filter is
  applied ("All events" active) and is hidden as soon as any kind chip is
  selected.

## In scope

- Reverse chronological order of the `/analytics` HistoryTimeline: day groups
  ordered newest day first, entries inside a day ordered by descending event
  time.
- The decorative legend in the HistoryTimeline header becomes a row of
  interactive filter chips: an "All events" chip first (label only, no dot),
  then the existing five kind chips keeping their colored dot and label.
- Multi-select kind filtering of the visible Timeline: the visible events are
  the union of the selected kinds; an empty selection means no filtering.
- Toggle semantics: clicking a kind chip adds it to the selection, clicking
  it again removes it; clicking "All events" clears the selection entirely.
- Active chip visual state: a 1px outline in the existing `--accent` token,
  identical for every active chip including "All events"; inactive and active
  chips occupy the same space (no layout shift on toggle).
- The Timeline header meta event count ("N events · signed-in user" /
  "anonymous visitor") shows the filtered number of visible events and
  updates on every filter change.
- A dedicated empty state for "the identity has events but the active filter
  matches none of them", separate from the existing "no selection" and
  "identity has no events" states.
- The filter selection is presentation state of the Timeline panel: it
  survives identity-selection changes, is not mirrored in the URL and is not
  persisted anywhere.
- Tests per the repository conventions (red -> green): a suite for the pure
  filtering utility, and HistoryTimeline suites covering the reverse order,
  the default "All events" state, single-kind filtering, the multi-select
  union, deselection, the reset via "All events", the active outline and
  pressed state of the chips, the filtered header count and the
  empty-filter message; the existing chronological-order assertions are
  updated to the new order.
- Regenerated CSS Module `.d.ts` declarations for the changed stylesheet.

## Out of scope

- Updating the design canvas `design/ScreenScout-design.pen` for the new chip
  states — this iteration is code-only; the canvas keeps its current legend.
- Server-side filtering, new query parameters or new analytics endpoints —
  filtering happens client-side over the history already loaded into the
  store.
- A sort-direction toggle or any other ordering option — newest-first is the
  only order.
- Filtering by free text, event name, payload content or date range; only the
  five kind chips plus "All events" exist.
- Filtering or changing the left identity list panel: its per-identity event
  counts stay the totals recorded for each identity, unaffected by the
  Timeline filter.
- Persisting the filter selection (URL, localStorage, session) or sharing it
  between identities as per-identity state — one view-level selection for the
  panel.
- Changes to event collection, the event catalog, event descriptions, the
  `/analytics` access rules and the identity loading flow.

## Technical limitations

- The backend serves an identity's history sorted by ascending timestamp and
  stays unchanged; the reverse order is derived on the client from the
  Entity's ascending array, so the day-grouping step must receive the events
  in the order that produces newest-first groups and entries (the existing
  consecutive-same-day grouping contract of `buildDayGroups` must be
  respected, not duplicated).
- Events whose catalog name maps to the `unknown` kind have no chip of their
  own: by design they are visible only in the unfiltered state and disappear
  under any kind filter; no "Other" chip is added.
- The outline reuses the existing `--accent` design token; no new design
  tokens are introduced, so `web/src/styles/tokens.css` and the canvas
  `CSS VARIABLES` section need no change.
- The filter must not trigger refetches, Tasks or store writes: it is pure
  presentation state of the Timeline presenter, computed over the Entity's
  events.
- Repository conventions apply: TypeScript strict (`noUncheckedIndexedAccess`,
  `verbatimModuleSyntax`, `erasableSyntaxOnly`), `type` aliases only,
  extensionless specifiers with the `~` alias, CSS Modules with generated
  `.d.ts`, colocated `tests/` folders, test-first (red -> green), files within
  the 120-line limit; `npm run typecheck`, `npm run lint` and `npm run test`
  must pass.

## Acceptance Criteria

Order:

- [ ] For a selected identity with events on several days, the Timeline
      renders the newest day group first and the entries inside every day in
      descending time order, so the most recent event of the identity is the
      first row of the list.

Chips and filtering:

- [ ] The Timeline header renders a chip row: "All events" first, then
      Browsing, Search, Favorites, Account, Flags; every chip is a button
      exposing its active state through `aria-pressed`.
- [ ] With no filter applied, "All events" is active (accent outline,
      `aria-pressed=true`), all kind chips are inactive, and the Timeline
      shows every event of the selected identity including `unknown`-kind
      events.
- [ ] Clicking one kind chip shows only the events of that kind; the chip
      gains the accent outline and `aria-pressed=true`, and "All events"
      becomes inactive.
- [ ] Clicking further kind chips shows the union of all selected kinds;
      every selected chip carries the outline simultaneously.
- [ ] Clicking an already selected kind chip removes that kind from the
      filter and removes its outline, leaving the remaining selection
      applied.
- [ ] Removing the last selected kind returns the unfiltered view and makes
      "All events" active with the outline again.
- [ ] Clicking "All events" while kind chips are selected clears the whole
      selection and shows the full history.
- [ ] The active outline is `var(--accent)` on every active chip (kinds and
      "All events" alike), and toggling a chip causes no layout shift of the
      chip row or the header.

Counts and empty states:

- [ ] The header meta shows the filtered event count of the selected identity
      (e.g. "5 events · signed-in user") and updates on every filter change;
      with no filter it equals the identity's total.
- [ ] When the selected identity has events but the active filter matches
      none of them, the Timeline shows the dedicated empty-filter message;
      an identity with zero recorded events still shows the existing
      "no events recorded" message, and an absent selection still shows the
      "select an identity" message.
- [ ] The left identity list and its per-identity counts are unaffected by
      the Timeline filter.

State:

- [ ] The filter selection persists across identity-selection changes and is
      applied to each newly loaded history; it is absent from the URL and
      from any storage after a page reload.

Quality gates:

- [ ] A unit suite for the pure kind-filtering utility and the new/updated
      HistoryTimeline suites cover every scenario above (order, default
      state, single and multi selection, deselection, reset, outline and
      pressed state, filtered count, empty-filter message) and pass.
- [ ] The CSS Module type declarations of the changed stylesheet are
      regenerated, and `npm run typecheck`, `npm run lint` and `npm run test`
      pass in the web workspace.
- [ ] `design/ScreenScout-design.pen` is byte-identical to its state before
      this feature (no canvas edits).
