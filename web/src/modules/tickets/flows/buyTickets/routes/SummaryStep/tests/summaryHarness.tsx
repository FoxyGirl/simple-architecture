import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { beginTicketPurchase, setCinemas } from '~/store/ticketPurchase';

import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { togglePurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/togglePurchaseSeat';

import type { SeatRef } from '~/types/tickets';

import { cinema, show } from '../../../tests/flowHarness';
import { useSummaryStep } from '../logic/useSummaryStep';

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

export const renderStep = () => renderHook(() => useSummaryStep(), { wrapper });

type PrepareDraftParams = {
  withSeat?: boolean;
  seats?: SeatRef[];
};

export const prepareDraft = ({
  withSeat = true,
  seats = [{ row: 'C', number: 7 }],
}: PrepareDraftParams = {}) => {
  store.dispatch(setCinemas([cinema('hall-1', 'Hall 1 · Nova')]));
  store.dispatch(beginTicketPurchase(show(11)));
  selectPurchaseHall('hall-1');
  selectPurchaseShowtime('hall-1-st-2');

  if (withSeat) {
    for (const seat of seats) togglePurchaseSeat(seat);
  }
};
