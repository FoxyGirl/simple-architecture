import { randomUUID } from 'node:crypto';

import { Router, type Request, type Response } from 'express';

import type { Ticket } from './types';

import { requireSession } from '@server/auth';
import { findShowtime, getCinema } from './catalog';
import { addTicket, getTickets } from './storage';
import { isSeatListInHall, isShowSnapshot } from './validation';

/**
 * Ticket purchase routes (PRD 017/018). Mounted under `/api` by `app.ts`, so
 * they answer `POST /api/tickets` — creating one purchase for the session
 * email and answering 201 with the stored ticket — and `GET /api/tickets`
 * with that email's own tickets, soonest showtime first. Both endpoints
 * require the session cookie (401 otherwise) and operate only on that
 * email's list; serving tickets never calls TVmaze.
 */
export const ticketsRouter = Router();

ticketsRouter.post('/tickets', (req: Request, res: Response) => {
  const email = requireSession(req, res);
  if (email === null) return;

  const { show, hallId, showtimeId, seats } = (req.body ?? {}) as {
    show?: unknown;
    hallId?: unknown;
    showtimeId?: unknown;
    seats?: unknown;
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
    !isSeatListInHall(seats, hall.rows, hall.seatsPerRow)
  ) {
    res.status(400).json({
      error:
        'Request body must carry a valid "show", a known hall showtime and a non-empty list of unique seats',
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
    seats: seats.map((seat) => ({ row: seat.row, number: seat.number })),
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
