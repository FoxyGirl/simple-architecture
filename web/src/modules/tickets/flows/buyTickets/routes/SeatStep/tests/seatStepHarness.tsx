import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { beginTicketPurchase, setCinemas } from '~/store/ticketPurchase';

import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';

import type { SeatCell } from '~/types/tickets';

import { cinema, show } from '../../../tests/flowHarness';
import { useSeatStep } from '../logic/useSeatStep';

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

export const renderStep = () => renderHook(() => useSeatStep(), { wrapper });

export const seats = (): SeatCell[] => [
  { row: 'A', number: 1, occupied: false },
  { row: 'A', number: 2, occupied: true },
  { row: 'C', number: 5, occupied: false },
];

export const prepareDraft = ({ withShow = true, withShowtime = true } = {}) => {
  store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));

  if (withShow) {
    store.dispatch(beginTicketPurchase(show(11)));
  }

  selectPurchaseHall('hall-1');

  if (withShowtime) {
    selectPurchaseShowtime('hall-1-st-2');
  }
};
