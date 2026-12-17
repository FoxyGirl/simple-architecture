import type { ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { setCinemas } from '~/store/ticketPurchase';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseSeat';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';

import { useSummaryStep } from '../logic/useSummaryStep';

import { cinema, show } from '../../../tests/flowHarness';

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

export const renderStep = () => renderHook(() => useSummaryStep(), { wrapper });

export const prepareDraft = ({ withSeat = true } = {}) => {
  store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
  startTicketPurchase(show(11));
  selectPurchaseHall('hall-1');
  selectPurchaseShowtime('hall-1-st-2');

  if (withSeat) {
    selectPurchaseSeat({ row: 'C', number: 7 });
  }
};
