import { describe, expect, it } from 'vitest';

import type { TicketCardModel } from '../../../types';

import { splitTicketCards } from '../splitTicketCards';

const card = (id: string, isPast: boolean): TicketCardModel => ({
  id,
  showName: id,
  posterUrl: null,
  hallName: 'Hall',
  showtimeLabel: 'Sat',
  seatLabel: 'Row A · Seat 1',
  code: '#TKT-1',
  purchasedLabel: 'Purchased today',
  isPast,
});

describe('splitTicketCards', () => {
  it('partitions the cards by their isPast stamp', () => {
    const split = splitTicketCards([card('u1', false), card('p1', true)]);

    expect(split.upcomingCards.map((entry) => entry.id)).toEqual(['u1']);
    expect(split.pastCards.map((entry) => entry.id)).toEqual(['p1']);
  });

  it('keeps the server order for upcoming and reverses past visits', () => {
    const split = splitTicketCards([
      card('p1', true),
      card('u1', false),
      card('p2', true),
      card('u2', false),
    ]);

    expect(split.upcomingCards.map((entry) => entry.id)).toEqual(['u1', 'u2']);
    expect(split.pastCards.map((entry) => entry.id)).toEqual(['p2', 'p1']);
  });

  it('splits an empty list into two empty lists', () => {
    expect(splitTicketCards([])).toEqual({
      upcomingCards: [],
      pastCards: [],
    });
  });
});
