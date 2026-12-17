import { describe, expect, it } from 'vitest';

import { ticket } from '../../../tests/fixtures';
import { buildTicketCards } from '../buildTicketCards';

describe('buildTicketCards', () => {
  it('renders a single seat exactly as before', () => {
    const [card] = buildTicketCards([ticket()]);

    expect(card?.seatLabel).toBe('Row C · Seat 7');
  });

  it('joins every seat of a multi-seat purchase', () => {
    const [card] = buildTicketCards([
      ticket('t-2', [
        { row: 'C', number: 5 },
        { row: 'C', number: 6 },
      ]),
    ]);

    expect(card?.seatLabel).toBe('Row C · Seat 5, Row C · Seat 6');
  });
});
