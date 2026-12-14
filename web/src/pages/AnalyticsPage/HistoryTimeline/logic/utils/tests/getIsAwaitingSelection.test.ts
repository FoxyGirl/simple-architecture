import { describe, expect, it } from 'vitest';

import { getIsAwaitingSelection } from '../getIsAwaitingSelection';

describe('getIsAwaitingSelection', () => {
  it('asks for a selection once a finished request has none applied', () => {
    expect(
      getIsAwaitingSelection({
        isLoading: false,
        isError: false,
        hasSelection: false,
      }),
    ).toBe(true);
  });

  it('stays silent once an identity is selected', () => {
    expect(
      getIsAwaitingSelection({
        isLoading: false,
        isError: false,
        hasSelection: true,
      }),
    ).toBe(false);
  });

  it('stays silent while the request is loading or failed', () => {
    expect(
      getIsAwaitingSelection({
        isLoading: true,
        isError: false,
        hasSelection: false,
      }),
    ).toBe(false);
    expect(
      getIsAwaitingSelection({
        isLoading: false,
        isError: true,
        hasSelection: false,
      }),
    ).toBe(false);
  });
});
