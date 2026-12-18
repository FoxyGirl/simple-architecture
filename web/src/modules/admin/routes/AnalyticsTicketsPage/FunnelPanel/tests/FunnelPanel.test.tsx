import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { store } from '~/store';
import { setAnalyticsFunnel } from '~/store/analytics';

import { FUNNEL_OK } from '../../logic/tasks/tests/helpers';

import type { TicketFunnel } from '~/types/analytics';

import { FunnelPanel } from '../FunnelPanel';

const EMPTY_FUNNEL: TicketFunnel = {
  ...FUNNEL_OK,
  stages: FUNNEL_OK.stages.map((row) => ({
    ...row,
    attempts: 0,
    identities: 0,
  })),
  outcomes: { purchased: 0, error: 0, abandoned: 0 },
  stoppedAt: [],
  errorReasons: [],
  signInDetours: 0,
};

const panel = (
  over: Partial<React.ComponentProps<typeof FunnelPanel>> = {},
) => (
  <Provider store={store}>
    <FunnelPanel
      isLoading={false}
      isError={false}
      errorMessage={null}
      {...over}
    />
  </Provider>
);

describe('FunnelPanel states', () => {
  beforeEach(() => {
    store.dispatch(setAnalyticsFunnel(FUNNEL_OK));
  });

  afterEach(cleanup);

  it('renders the loading, error and empty states from the prepared props', () => {
    const { rerender } = render(panel({ isLoading: true }));

    expect(screen.getByRole('status')).toHaveTextContent('Loading funnel');

    rerender(panel({ isError: true, errorMessage: 'funnel offline' }));

    expect(screen.getByRole('alert')).toHaveTextContent('funnel offline');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    store.dispatch(setAnalyticsFunnel(EMPTY_FUNNEL));
    rerender(panel());

    expect(
      screen.getByText('No purchase attempts have been recorded yet.'),
    ).toBeVisible();
  });
});
