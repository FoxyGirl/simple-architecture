import { describe, expect, it } from 'vitest';

import type { TicketFunnel } from '~/types/analytics';

import { getHasFunnel } from '../getHasFunnel';

const funnel = (attempts: number): TicketFunnel => ({
  stages: [{ stage: 'flow_start', attempts, identities: attempts }],
  outcomes: { purchased: 0, error: 0, abandoned: 0 },
  stoppedAt: [],
  errorReasons: [],
  signInDetours: 0,
  generatedAt: 0,
});

describe('getHasFunnel', () => {
  it('has rows only for a ready aggregate with attempts', () => {
    expect(
      getHasFunnel({
        isLoading: false,
        isError: false,
        funnel: funnel(3),
      }),
    ).toBe(true);
  });

  it('has no rows for a ready zero-attempt or absent aggregate', () => {
    expect(
      getHasFunnel({
        isLoading: false,
        isError: false,
        funnel: funnel(0),
      }),
    ).toBe(false);
    expect(
      getHasFunnel({ isLoading: false, isError: false, funnel: null }),
    ).toBe(false);
  });

  it('has no rows while the request is loading or failed', () => {
    expect(
      getHasFunnel({
        isLoading: true,
        isError: false,
        funnel: funnel(3),
      }),
    ).toBe(false);
    expect(
      getHasFunnel({
        isLoading: false,
        isError: true,
        funnel: funnel(3),
      }),
    ).toBe(false);
  });
});
