import { act, cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { store } from '~/store';
import { setAnalyticsEvents, setAnalyticsSelection } from '~/store/analytics';

import { FLASH_GUARD_DELAY_MS } from '../constants';

import { seedHistory, setup } from './helpers';

const advance = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

// The Timeline states are driven by the props the page presenter prepares and
// by the applied selection of the Entity. The loading and empty states sit
// behind the flash guard, so their suites drive the fake timers.
describe('HistoryTimeline states', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    seedHistory();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders the loading state only after the flash-guard window', async () => {
    setup({ isHistoryLoading: true });

    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    await advance(FLASH_GUARD_DELAY_MS);

    expect(screen.getByRole('status')).toBeVisible();
  });

  it('renders the error state with the prepared message', () => {
    setup({ isHistoryError: true, historyErrorMessage: 'offline' });

    expect(screen.getByRole('alert')).toHaveTextContent('offline');
  });

  it('renders the empty state for an eventless identity after the guard', async () => {
    store.dispatch(setAnalyticsEvents([]));
    setup();

    expect(screen.queryByText(/No events/)).not.toBeInTheDocument();

    await advance(FLASH_GUARD_DELAY_MS);

    expect(screen.getByText(/No events/)).toBeVisible();
  });

  it('asks for a selection while none is applied', () => {
    store.dispatch(setAnalyticsSelection(null));
    setup();

    expect(screen.getByText(/Select an identity/)).toBeVisible();
  });
});
