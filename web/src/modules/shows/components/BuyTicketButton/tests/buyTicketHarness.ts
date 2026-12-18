import { vi } from 'vitest';

// The router surface the Buy Ticket entry suites mock and assert against.
export const navigate = vi.fn();

export const resetBuyTicketRouter = () => {
  navigate.mockReset();
};
