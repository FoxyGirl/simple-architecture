import request from 'supertest';

import { createApp } from '@server/app';
import { sessions } from '@server/auth';
import { ticketsByEmail } from '@server/routes/tickets';
import type { Show } from '@server/types';

// Shared supertest probes for the tickets app-level suites: every helper
// authenticates through the real login endpoint and replays the returned
// session cookie explicitly, so no suite depends on a shared cookie jar (the
// favorites-probe.ts pattern). The catalog reads are public and take no
// cookie; the purchase reads/writes carry one.
type Headers = Record<string, string | string[] | undefined>;

const setCookieOf = (response: { headers: Headers }): string => {
  const header = response.headers['set-cookie'];
  const value = Array.isArray(header) ? header[0] : header;

  return typeof value === 'string' ? value : '';
};

const cookieOf = (response: { headers: Headers }): string =>
  setCookieOf(response).split(';')[0] ?? '';

export const show = (id: number): Show =>
  ({ id, name: `Show ${id}`, genres: ['Drama'] }) as Show;

export const login = async (email: string): Promise<string> =>
  cookieOf(await request(createApp()).post('/api/auth/login').send({ email }));

export const getCinemas = () => request(createApp()).get('/api/cinemas');

export const getSeats = (hallId: string) =>
  request(createApp()).get(`/api/cinemas/${hallId}/seats`);

export const postTicket = (cookie: string, body: object) =>
  request(createApp()).post('/api/tickets').set('Cookie', cookie).send(body);

export const postTicketAnonymous = (body: object) =>
  request(createApp()).post('/api/tickets').send(body);

export const getTickets = (cookie: string) =>
  request(createApp()).get('/api/tickets').set('Cookie', cookie);

export const getTicketsAnonymous = () =>
  request(createApp()).get('/api/tickets');

/** A purchase body for the catalog's first hall and its second showtime. */
export const ticketBody = (
  showId: number,
  seats: unknown = [{ row: 'C', number: 7 }],
) => ({
  show: show(showId),
  hallId: 'hall-1',
  showtimeId: 'hall-1-st-2',
  seats,
});

/** The pre-018 single-seat body: the new contract must reject it. */
export const legacySeatBody = (showId: number) => ({
  show: show(showId),
  hallId: 'hall-1',
  showtimeId: 'hall-1-st-2',
  seat: { row: 'C', number: 7 },
});

/** The restart stand-in: both in-memory stores lose everything. */
export const resetStores = (): void => {
  for (const email of Object.keys(ticketsByEmail)) {
    delete ticketsByEmail[email];
  }
  for (const token of Object.keys(sessions)) delete sessions[token];
};
