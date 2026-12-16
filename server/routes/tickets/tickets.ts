import { randomUUID } from 'node:crypto';

import { Router, type Request, type Response } from 'express';

import { requireSession } from '@server/auth';
import type { Show } from '@server/types';

import { findShowtime, getCinema } from './catalog';
import { addTicket, getTickets } from './storage';
import type { SeatRef, Ticket } from './types';

/**
 * Ticket purchase routes (PRD 017). Mounted under `/api` by `app.ts`, so
 * they answer `POST /api/tickets` — creating one purchase for the session
 * email and answering 201 with the stored ticket — and `GET /api/tickets`
 * with that email's own tickets, soonest showtime first. Both endpoints
 * require the session cookie (401 otherwise) and operate only on that
 * email's list; serving tickets never calls TVmaze.
 */
export const ticketsRouter = Router();

// Recorded decision: the accepted show snapshot is validated by identity —
// a finite numeric `id` and a non-empty `name` — exactly like the favorites
// route, and stored as-is.
const isShowSnapshot = (value: unknown): value is Show => {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as { id?: unknown; name?: unknown };

  return (
    typeof candidate.id === 'number' &&
    Number.isFinite(candidate.id) &&
    typeof candidate.name === 'string' &&
    candidate.name !== ''
  );
};

// The seat address is validated against the hall geometry: a single
// uppercase row letter inside the hall's rows and an integer seat number
// inside 1..seatsPerRow. Occupancy is deliberately NOT checked — the PRD
// asks for no real availability enforcement.
const isSeatInHall = (
  value: unknown,
  rows: number,
  seatsPerRow: number,
): value is SeatRef => {
  if (typeof value !== 'object' || value === null) return false;

  const candidate = value as { row?: unknown; number?: unknown };

  if (typeof candidate.row !== 'string' || !/^[A-Z]$/.test(candidate.row)) {
    return false;
  }

  if (
    typeof candidate.number !== 'number' ||
    !Number.isInteger(candidate.number)
  ) {
    return false;
  }

  const rowIndex = candidate.row.charCodeAt(0) - 65;

  return (
    rowIndex < rows && candidate.number >= 1 && candidate.number <= seatsPerRow
  );
};

ticketsRouter.post('/tickets', (req: Request, res: Response) => {
  const email = requireSession(req, res);
  if (email === null) return;

  const { show, hallId, showtimeId, seat } = (req.body ?? {}) as {
    show?: unknown;
    hallId?: unknown;
    showtimeId?: unknown;
    seat?: unknown;
  };

  const hall = typeof hallId === 'string' ? getCinema(hallId) : undefined;
  const showtime =
    hall && typeof showtimeId === 'string'
      ? findShowtime(hall.id, showtimeId)
      : undefined;

  if (
    !isShowSnapshot(show) ||
    !hall ||
    !showtime ||
    !isSeatInHall(seat, hall.rows, hall.seatsPerRow)
  ) {
    res.status(400).json({
      error:
        'Request body must carry a valid "show", a known hall showtime and a seat',
    });
    return;
  }

  const ticket: Ticket = {
    id: randomUUID(),
    show,
    hallId: hall.id,
    hallName: hall.name,
    showtimeId: showtime.id,
    startsAt: showtime.startsAt,
    showtimeLabel: showtime.label,
    seat: { row: seat.row, number: seat.number },
    purchasedAt: new Date().toISOString(),
  };

  addTicket(email, ticket);
  res.status(201).json(ticket);
});

ticketsRouter.get('/tickets', (req: Request, res: Response) => {
  const email = requireSession(req, res);
  if (email === null) return;

  res.json({ tickets: getTickets(email) });
});
