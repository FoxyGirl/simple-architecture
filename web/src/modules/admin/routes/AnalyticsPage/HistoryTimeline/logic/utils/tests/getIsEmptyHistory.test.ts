import { describe, expect, it } from 'vitest';

import { getIsEmptyHistory } from '../getIsEmptyHistory';

describe('getIsEmptyHistory', () => {
  it('reports an empty history for a selected identity without events', () => {
    expect(
      getIsEmptyHistory({
        isLoading: false,
        isError: false,
        hasSelection: true,
        eventsCount: 0,
        visibleEventsCount: 0,
      }),
    ).toBe(true);
  });

  it('is not empty without an identity selection', () => {
    expect(
      getIsEmptyHistory({
        isLoading: false,
        isError: false,
        hasSelection: false,
        eventsCount: 0,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
  });

  it('is not empty while events exist, the request loads or it failed', () => {
    expect(
      getIsEmptyHistory({
        isLoading: false,
        isError: false,
        hasSelection: true,
        eventsCount: 2,
        visibleEventsCount: 2,
      }),
    ).toBe(false);
    expect(
      getIsEmptyHistory({
        isLoading: true,
        isError: false,
        hasSelection: true,
        eventsCount: 0,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
    expect(
      getIsEmptyHistory({
        isLoading: false,
        isError: true,
        hasSelection: true,
        eventsCount: 0,
        visibleEventsCount: 0,
      }),
    ).toBe(false);
  });
});
