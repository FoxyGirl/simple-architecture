import type { Mock } from 'vitest';

import type { PurchaseRequest } from '~/modules/tickets/flows/buyTickets/tasks/purchaseTicket';

import { toCall } from './api-call';

/**
 * The tickets-domain counterpart of `stubApi`: routes every `requestJson`
 * call of the cinema catalog and purchase endpoints to the response its
 * endpoint serves. The tickets Tasks never touch the shows or favorites
 * endpoints, so their suites stub through this seam alone; an unmounted
 * route is a suite mistake and throws.
 */
export type TicketsApiRoutes = {
  cinemas?: () => unknown;
  hallSeats?: (hallId: string) => unknown;
  createTicket?: (body: PurchaseRequest) => unknown;
  myTickets?: () => unknown;
};

export const stubTicketsApi = (
  mock: Mock,
  routes: TicketsApiRoutes = {},
): void => {
  mock.mockImplementation(async (url: string, init?: unknown) => {
    const call = toCall(url, init);

    if (call.path === '/api/cinemas') {
      return routes.cinemas?.();
    }

    if (call.path.startsWith('/api/cinemas/')) {
      const hallId = call.path.slice('/api/cinemas/'.length, -'/seats'.length);

      return routes.hallSeats?.(hallId);
    }

    if (call.path === '/api/tickets' && call.method === 'POST') {
      return routes.createTicket?.(call.body as PurchaseRequest);
    }

    if (call.path === '/api/tickets') {
      return routes.myTickets?.();
    }

    throw new Error(`Unexpected API call: ${call.method} ${url}`);
  });
};
