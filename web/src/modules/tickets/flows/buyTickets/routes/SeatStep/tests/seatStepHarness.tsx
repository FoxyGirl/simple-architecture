import type { ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { setCinemas } from '~/store/ticketPurchase';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';
import type { SeatCell } from '~/types/tickets';

import { useSeatStep } from '../logic/useSeatStep';

import { cinema, show } from '../../../tests/flowHarness';

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

export const renderStep = () => renderHook(() => useSeatStep(), { wrapper });

export const seats = (): SeatCell[] => [
  { row: 'A', number: 1, occupied: false },
  { row: 'A', number: 2, occupied: true },
  { row: 'C', number: 5, occupied: false },
];

export const prepareDraft = ({ withShowtime = true } = {}) => {
  store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
  startTicketPurchase(show(11));
  selectPurchaseHall('hall-1');

  if (withShowtime) {
    selectPurchaseShowtime('hall-1-st-2');
  }
};
