import type { ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';

import { store } from '~/store';
import { setCinemas } from '~/store/ticketPurchase';
import { selectPurchaseHall } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseHall';
import { selectPurchaseShowtime } from '~/modules/tickets/flows/buyTickets/tasks/selectPurchaseShowtime';
import { togglePurchaseSeat } from '~/modules/tickets/flows/buyTickets/tasks/togglePurchaseSeat';
import { startTicketPurchase } from '~/tasks/startTicketPurchase';
import type { SeatRef } from '~/types/tickets';

import { useSummaryStep } from '../logic/useSummaryStep';

import { cinema, show } from '../../../tests/flowHarness';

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
  startTicketPurchase(show(11));
  selectPurchaseHall('hall-1');
  selectPurchaseShowtime('hall-1-st-2');

  if (withSeat) {
    for (const seat of seats) togglePurchaseSeat(seat);
  }
};
