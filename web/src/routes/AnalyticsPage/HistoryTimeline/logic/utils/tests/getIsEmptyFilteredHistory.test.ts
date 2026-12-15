import { describe, expect, it } from 'vitest';

import { getIsEmptyFilteredHistory } from '../getIsEmptyFilteredHistory';

describe('getIsEmptyFilteredHistory', () => {
  it('reports a history whose events are all filtered out', () => {
    expect(
      getIsEmptyFilteredHistory({
        isLoading: false,
        isError: false,
        hasSelection: true,
        eventsCount: 2,
        visibleEventsCount: 0,
      }),
    ).toBe(true);
  });

  it('is not filtered-empty while matching events stay visible', () => {
    expect(
      getIsEmptyFilteredHistory({
        isLoading: false,
        isError: false,
        hasSelection: true,
        eventsCount: 2,
        visibleEventsCount: 1,
      }),
    ).toBe(false);
  });

  it('is not filtered-empty without a selection, events or a finished request', () => {
    expect(
      getIsEmptyFilteredHistory({
        isLoading: false,
        isError: false,
        hasSelection: false,
        eventsCount: 2,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
    expect(
      getIsEmptyFilteredHistory({
        isLoading: false,
        isError: false,
        hasSelection: true,
        eventsCount: 0,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
    expect(
      getIsEmptyFilteredHistory({
        isLoading: true,
        isError: false,
        hasSelection: true,
        eventsCount: 2,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
    expect(
      getIsEmptyFilteredHistory({
        isLoading: false,
        isError: true,
        hasSelection: true,
        eventsCount: 2,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
  });
});
