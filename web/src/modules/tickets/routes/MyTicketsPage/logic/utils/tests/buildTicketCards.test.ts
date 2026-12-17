import { describe, expect, it } from 'vitest';

import { ticket } from '../../../tests/fixtures';
import { buildTicketCards } from '../buildTicketCards';

const NOW = Date.parse('2026-12-18T12:00:00.000Z');

describe('buildTicketCards', () => {
  it('renders a single seat exactly as before', () => {
    const [card] = buildTicketCards([ticket()], NOW);

    expect(card?.seatLabel).toBe('Row C · Seat 7');
  });

  it('joins every seat of a multi-seat purchase', () => {
    const [card] = buildTicketCards(
      [
        ticket('t-2', [
          { row: 'C', number: 5 },
          { row: 'C', number: 6 },
        ]),
      ],
      NOW,
    );

    expect(card?.seatLabel).toBe('Row C · Seat 5, Row C · Seat 6');
  });

  it('stamps isPast from the showtime against the given clock', () => {
    const [upcoming, past] = buildTicketCards(
      [
        ticket(),
        ticket('t-past', [{ row: 'B', number: 4 }], '2026-12-16T20:00:00.000Z'),
      ],
      NOW,
    );

    expect(upcoming?.isPast).toBe(false);
    expect(past?.isPast).toBe(true);
  });
});
