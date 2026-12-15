# Derived State Rules (Scope: `web/**/*.ts`, `web/**/*.tsx`)

## 1. One condition per derived value

- A constant holding a UI-state flag MUST be either a single condition or one
  call to a named state utility — never an inline combination of two or more
  conditions.
- The same applies to a condition written inline: a `firstMatching` branch, an
  early return, a guard. Name the condition first, then use the name.

  ```ts
  // MUST NOT: several conditions folded into one derived value.
  const isEmpty =
    !isHistoryLoading &&
    !isHistoryError &&
    selected !== null &&
    events.length === 0;
  const emptyMessage = firstMatching([
    [
      isHistoryReady && !hasSelection,
      () => 'Select an identity to see its history.',
    ],
  ]);
  ```

  ```ts
  // MUST: one named utility call per derived value.
  const isEmpty = getIsEmptyHistory(historyState);
  const emptyMessage = firstMatching([
    [isAwaitingSelection, () => 'Select an identity to see its history.'],
  ]);
  ```

- Extraction is NOT required for a single comparison, a single negation or a
  call that already encapsulates the logic:

  ```ts
  const hasSelection = selected !== null;
  const isHistoryReady = isReady({
    isLoading: isHistoryLoading,
    isError: isHistoryError,
  });
  ```

- Views are exempt: a View MAY compose several prepared flags in one JSX
  branch (`isHistoryReady && hasVisibleEvents`) — see the Minimal Interface
  Contract in `docs/architecture.md`. A View MUST NOT re-derive a flag from
  raw inputs.

## 2. Request-state primitives

- `~/utils/request-state` owns the loading/error interpretation: `isReady`
  (`!isLoading && !isError`), `isFailed` (`!isLoading && isError`) and the
  `RequestState` type both take.
- Domain utilities MUST build on these primitives instead of rewriting the
  flags. A Presenter keeps calling the primitives directly for the flags it
  exposes (`isHistoryReady`, `isHistoryFailed`).
- A presenter that owns a status enum (`SearchStatus`) interprets that enum
  directly — the primitives cover the `isLoading` / `isError` pair only.

## 3. Naming and placement

- Domain state utilities are named after the state they answer, with a `get`
  prefix — `getIs…` / `getHas…`: `getIsEmptyHistory`,
  `getIsEmptyFilteredHistory`, `getIsAwaitingSelection`, `getIsEmptyUserList`,
  `getHasUsers`. The shared primitives keep their plain `is…` names.
- One utility per file, named after its export; files are imported directly —
  a `utils/` folder MUST NOT contain an `index.ts`.
- A utility used by one component lives in its `logic/utils/`; one shared by
  several components lives in the nearest common `utils/` (see
  `docs/component-organization.md`).

## 4. Params contract

- A utility takes ONE explicit object parameter — never positional booleans:

  ```ts
  // MUST NOT
  getIsEmptyHistory(
    isHistoryLoading,
    isHistoryError,
    hasSelection,
    events.length,
  );

  // MUST
  getIsEmptyHistory({
    isLoading: isHistoryLoading,
    isError: isHistoryError,
    hasSelection,
    eventsCount: events.length,
    visibleEventsCount: visibleEvents.length,
  });
  ```

- Each utility declares exactly the fields it reads. Shared shapes live in the
  folder's `types.ts` and extend the primitives' types:

  ```ts
  export type AwaitingSelectionParams = RequestState & {
    hasSelection: boolean;
  };

  export type HistoryStateParams = AwaitingSelectionParams & {
    eventsCount: number;
    visibleEventsCount: number;
  };
  ```

- When several utilities read the same inputs, build one state object and pass
  it to all of them:

  ```ts
  const historyState = {
    isLoading: isHistoryLoading,
    isError: isHistoryError,
    hasSelection,
    eventsCount: events.length,
    visibleEventsCount: visibleEvents.length,
  };

  const isEmpty = getIsEmptyHistory(historyState);
  const isEmptyFiltered = getIsEmptyFilteredHistory(historyState);
  ```

## 5. Tests

- Each utility gets a colocated suite in `utils/tests/` with 3–5 focused cases:
  the positive case, the not-applicable cases (no selection, non-empty data)
  and loading/failed → `false`.

## 6. Scope boundaries

- The rule governs derived UI state in presenters and the helpers that prepare
  it. It does NOT require extracting:
  - a business guard inside a Task (`result.status === STATUS.SUCCESS &&
result.page.page !== next.page`) — the Task is the named owner of that
    decision;
  - internal predicates of `web/src/libs/**` or an already-named utility.
- Extract such a condition only when the same check is reused across call
  sites.
