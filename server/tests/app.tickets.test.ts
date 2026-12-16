import { beforeEach, describe, expect, it } from 'vitest';

import {
  getTickets,
  getTicketsAnonymous,
  login,
  postTicket,
  postTicketAnonymous,
  resetStores,
  show,
  ticketBody,
} from './tickets-probe';

const ADA = 'ada@example.com';
const GRACE = 'grace@example.com';

describe('tickets API', () => {
  beforeEach(resetStores);

  it('answers 401 { error } on both endpoints without a session cookie', async () => {
    const created = await postTicketAnonymous(ticketBody(11));
    const listed = await getTicketsAnonymous();

    expect(created.status).toBe(401);
    expect(typeof created.body.error).toBe('string');
    expect(listed.status).toBe(401);
    expect(typeof listed.body.error).toBe('string');
  });

  it('POST /api/tickets answers 400 { error } for invalid bodies', async () => {
    const cookie = await login(ADA);

    const cases: object[] = [
      {},
      { ...ticketBody(11), show: { id: 'x', name: '' } },
      { ...ticketBody(11), hallId: 'hall-9' },
      // A showtime of another hall never validates for hall-1.
      { ...ticketBody(11), showtimeId: 'hall-2-st-1' },
      { ...ticketBody(11), seat: { row: 'Z', number: 7 } },
      { ...ticketBody(11), seat: { row: 'C', number: 99 } },
      { ...ticketBody(11), seat: { row: 'C' } },
    ];

    for (const body of cases) {
      const response = await postTicket(cookie, body);

      expect(response.status).toBe(400);
      expect(typeof response.body.error).toBe('string');
    }
  });

  it('POST /api/tickets stores the purchase and answers the created ticket', async () => {
    const cookie = await login(ADA);

    const created = await postTicket(cookie, ticketBody(11));

    expect(created.status).toBe(201);
    expect(created.body).toEqual({
      id: expect.any(String),
      show: show(11),
      hallId: 'hall-1',
      hallName: expect.any(String),
      showtimeId: 'hall-1-st-2',
      startsAt: expect.any(String),
      showtimeLabel: expect.any(String),
      seat: { row: 'C', number: 7 },
      purchasedAt: expect.any(String),
    });
    expect(
      new Date(created.body.purchasedAt as string).getTime(),
    ).not.toBeNaN();

    const listed = await getTickets(cookie);

    expect(listed.status).toBe(200);
    expect(listed.body).toEqual({ tickets: [created.body] });
  });

  it("GET /api/tickets serves only the session email's own tickets", async () => {
    const ada = await login(ADA);
    const grace = await login(GRACE);

    expect((await getTickets(grace)).body).toEqual({ tickets: [] });

    const adaTicket = await postTicket(ada, ticketBody(11));
    const graceTicket = await postTicket(
      grace,
      ticketBody(12, { row: 'A', number: 1 }),
    );

    expect((await getTickets(ada)).body).toEqual({ tickets: [adaTicket.body] });
    expect((await getTickets(grace)).body).toEqual({
      tickets: [graceTicket.body],
    });
  });

  it("GET /api/tickets orders the email's tickets by showtime", async () => {
    const cookie = await login(ADA);

    // Bought out of chronological order: the late December showtime first.
    const late = await postTicket(cookie, {
      ...ticketBody(11),
      hallId: 'hall-3',
      showtimeId: 'hall-3-st-2',
      seat: { row: 'A', number: 1 },
    });
    const early = await postTicket(cookie, ticketBody(12));

    const listed = await getTickets(cookie);

    expect(late.status).toBe(201);
    expect(early.status).toBe(201);
    expect(
      listed.body.tickets.map((ticket: { id: string }) => ticket.id),
    ).toEqual([early.body.id, late.body.id]);
  });
});
