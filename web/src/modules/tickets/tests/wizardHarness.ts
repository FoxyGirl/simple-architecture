import { vi } from 'vitest';

import { store } from '~/store';
import { clearSession } from '~/store/session';
import { clearTicketPurchase } from '~/store/ticketPurchase';
import type { Show } from '~/types/show';
import type { Cinema } from '~/types/tickets';

// The router surface the wizard presenter suites mock and assert against.
export const navigate = vi.fn();

export const routerLocation: { pathname: string; state: unknown } = {
  pathname: '/',
  state: null,
};

export const setPathname = (pathname: string) => {
  routerLocation.pathname = pathname;
};

export const resetWizardRouter = () => {
  navigate.mockReset();
  routerLocation.pathname = '/';
  routerLocation.state = null;
};

// The draft a suite shares: the store is the single source of truth.
export const resetPurchaseStore = () => {
  store.dispatch(clearTicketPurchase());
  store.dispatch(clearSession());
};

export const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

export const cinema = (id: string, name: string): Cinema => ({
  id,
  name,
  rows: 6,
  seatsPerRow: 10,
  features: ['Dolby Atmos'],
  showtimes: [
    {
      id: `${id}-st-1`,
      hallId: id,
      startsAt: '2026-12-19T15:00:00.000Z',
      label: 'Sat, Dec 19 · 15:00',
    },
    {
      id: `${id}-st-2`,
      hallId: id,
      startsAt: '2026-12-19T18:30:00.000Z',
      label: 'Sat, Dec 19 · 18:30',
    },
  ],
});
