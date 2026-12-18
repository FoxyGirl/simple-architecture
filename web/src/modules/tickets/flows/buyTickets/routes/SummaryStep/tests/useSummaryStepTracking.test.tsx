import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';

import {
  navigate,
  resetPurchaseStore,
  resetFlowRouter,
  show,
} from '../../../tests/flowHarness';
import { prepareDraft, renderStep } from './summaryHarness';

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();

  return { ...actual, useNavigate: () => navigate };
});

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/features/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const trackSummaryOpen = vi.mocked(analytics.trackTicketSummaryOpen);
const trackPurchase = vi.mocked(analytics.trackTicketPurchased);

// The funnel's Summary stage: the arrival fires exactly once per mount with
// a complete draft; an incomplete draft fakes neither the summary nor a
// purchase event.
describe('useSummaryStep tracking', () => {
  beforeEach(() => {
    resetFlowRouter();
    resetPurchaseStore();
    trackSummaryOpen.mockClear();
    trackPurchase.mockClear();
  });

  afterEach(cleanup);

  it('tracks the summary arrival once with a complete draft', () => {
    prepareDraft();

    const view = renderStep();

    expect(trackSummaryOpen).toHaveBeenCalledTimes(1);
    expect(trackSummaryOpen).toHaveBeenCalledWith({
      show: show(11),
      hallName: 'Hall 1 · Nova',
      showtimeLabel: 'Sat, Dec 19 · 18:30',
      seatCount: 1,
    });

    view.rerender();

    expect(trackSummaryOpen).toHaveBeenCalledTimes(1);
  });

  it('tracks nothing for an incomplete draft', () => {
    prepareDraft({ withSeat: false });

    renderStep();

    expect(trackSummaryOpen).not.toHaveBeenCalled();
    expect(trackPurchase).not.toHaveBeenCalled();
  });
});
