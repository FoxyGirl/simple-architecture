import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import { setAnalyticsEvents, setAnalyticsSelection } from '~/store/analytics';

import { seedHistory, setup } from './helpers';

// The Timeline states are driven by the props the page presenter prepares and
// by the applied selection of the Entity.
describe('HistoryTimeline states', () => {
  beforeEach(() => seedHistory());

  afterEach(cleanup);

  it('renders the loading state', () => {
    setup({ isHistoryLoading: true });

    expect(screen.getByRole('status')).toBeVisible();
  });

  it('renders the error state with the prepared message', () => {
    setup({ isHistoryError: true, historyErrorMessage: 'offline' });

    expect(screen.getByRole('alert')).toHaveTextContent('offline');
  });

  it('renders the empty state for a selected identity without events', () => {
    store.dispatch(setAnalyticsEvents([]));
    setup();

    expect(screen.getByText(/No events/)).toBeVisible();
  });

  it('asks for a selection while none is applied', () => {
    store.dispatch(setAnalyticsSelection(null));
    setup();

    expect(screen.getByText(/Select an identity/)).toBeVisible();
  });
});
