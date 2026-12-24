import { describe, expect, it } from 'vitest';

import type { TicketFunnel } from '~/types/analytics';

import { getIsEmptyFunnel } from '../getIsEmptyFunnel';

const funnel = (attempts: number): TicketFunnel => ({
  stages: [{ stage: 'flow_start', attempts, identities: attempts }],
  outcomes: { purchased: 0, error: 0, abandoned: 0 },
  stoppedAt: [],
  errorReasons: [],
  signInDetours: 0,
  generatedAt: 0,
});

describe('getIsEmptyFunnel', () => {
  it('reports empty only for a ready zero-attempt aggregate', () => {
    expect(
      getIsEmptyFunnel({
        isLoading: false,
        isError: false,
        funnel: funnel(0),
      }),
    ).toBe(true);
  });

  it('is not empty for a ready aggregate with attempts', () => {
    expect(
      getIsEmptyFunnel({
        isLoading: false,
        isError: false,
        funnel: funnel(3),
      }),
    ).toBe(false);
  });

  it('is not empty while the request is loading or failed', () => {
    expect(
      getIsEmptyFunnel({
        isLoading: true,
        isError: false,
        funnel: funnel(0),
      }),
    ).toBe(false);
    expect(
      getIsEmptyFunnel({
        isLoading: false,
        isError: true,
        funnel: funnel(0),
      }),
    ).toBe(false);
  });

  it('is not empty before the first aggregate arrives', () => {
    expect(
      getIsEmptyFunnel({ isLoading: false, isError: false, funnel: null }),
    ).toBe(false);
  });
});
