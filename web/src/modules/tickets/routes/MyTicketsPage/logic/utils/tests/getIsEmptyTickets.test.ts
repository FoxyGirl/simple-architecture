import { describe, expect, it } from 'vitest';

import { getIsEmptyTickets } from '../getIsEmptyTickets';

describe('getIsEmptyTickets', () => {
  it('reports an empty list for a settled request without tickets', () => {
    expect(
      getIsEmptyTickets({
        isLoading: false,
        isError: false,
        ticketsCount: 0,
      }),
    ).toBe(true);
  });

  it('is not empty while the request loads or has tickets', () => {
    expect(
      getIsEmptyTickets({
        isLoading: true,
        isError: false,
        ticketsCount: 0,
      }),
    ).toBe(false);
    expect(
      getIsEmptyTickets({
        isLoading: false,
        isError: false,
        ticketsCount: 3,
      }),
    ).toBe(false);
  });

  it('is not empty when the request failed', () => {
    expect(
      getIsEmptyTickets({
        isLoading: false,
        isError: true,
        ticketsCount: 0,
      }),
    ).toBe(false);
  });
});
