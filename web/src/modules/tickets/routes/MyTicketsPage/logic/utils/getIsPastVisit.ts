import type { PastVisitParams } from './types';

/**
 * Whether a ticket's showtime has already happened: the showtime start is
 * strictly before the given clock. The clock is injected, so the rule stays
 * pure and deterministic for its suites; a showtime starting exactly at `now`
 * is still an upcoming visit.
 */
export const getIsPastVisit = ({ startsAt, now }: PastVisitParams): boolean =>
  new Date(startsAt).getTime() < now;
