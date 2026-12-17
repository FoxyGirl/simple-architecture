import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '../../core/configure';
import { flushAnalytics } from '../../core/flush';
import type { AnalyticsEvent } from '../../types';
import { ANALYTICS_EVENT } from '../events';
import {
  trackAnalyticsUserSelect,
  trackAppBoot,
  trackFavoriteToggle,
  trackFlagCreate,
  trackFlagDelete,
  trackFlagToggle,
  trackGenreFilterChange,
  trackPageChange,
  trackPageView,
  trackSearchInput,
  trackSearchSubmit,
  trackShowDetailsOpen,
  trackShowExternalLinkClick,
  trackSignIn,
  trackSignInError,
  trackSignOut,
  trackTicketPurchased,
} from '../track';

const ADA = 'ada@example.com';
const FLAG = 'isNeonCardsEnabled';
const SHOW = { id: 1, name: 'Show One' };
const IMDB = 'https://www.imdb.com/title/tt0903747';
const TICKET = {
  show: SHOW,
  hallName: 'Hall 1 · Nova',
  showtimeLabel: 'Sat, Dec 19 · 18:30',
  seat: { row: 'C', number: 7 },
};

// The helper suites drive the real lib through its configuration seam with
// a fake transport — no request leaves the suite, and the injected session
// reader is signed in so attribution adds no `anonymousId` noise to the
// asserted contract.
describe('analytics typed helpers', () => {
  let sent: AnalyticsEvent[][];

  beforeEach(() => {
    vi.useFakeTimers();
    resetAnalytics();
    sent = [];
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 100,
      getSessionEmail: () => ADA,
      transport: async (_path, events) => {
        sent.push(events);
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    resetAnalytics();
  });

  it('emits one catalog event per helper, in catalog order', () => {
    trackAppBoot();
    trackPageView('/home');
    trackSearchInput('breaking');
    trackSearchSubmit('breaking bad');
    trackGenreFilterChange('Drama');
    trackPageChange(3);
    trackShowDetailsOpen(SHOW);
    trackShowExternalLinkClick(SHOW, IMDB);
    trackFavoriteToggle(SHOW, true);
    trackFavoriteToggle(SHOW, false);
    trackSignIn(ADA);
    trackSignInError('Invalid email');
    trackSignOut();
    trackFlagCreate(FLAG);
    trackFlagToggle(FLAG);
    trackFlagDelete(FLAG);
    trackAnalyticsUserSelect('user-1');
    trackTicketPurchased(TICKET);

    flushAnalytics();

    const batch = sent[0] ?? [];

    expect(batch.map((event) => event.name)).toEqual(
      Object.values(ANALYTICS_EVENT),
    );
    expect(batch.map((event) => event.payload)).toEqual([
      {},
      { path: '/home' },
      { query: 'breaking' },
      { query: 'breaking bad' },
      { genre: 'Drama' },
      { page: 3 },
      { showId: 1, showName: 'Show One' },
      { showId: 1, url: IMDB },
      { showId: 1, showName: 'Show One' },
      { showId: 1, showName: 'Show One' },
      { email: ADA },
      { message: 'Invalid email' },
      {},
      { flagName: FLAG },
      { flagName: FLAG },
      { flagName: FLAG },
      { userId: 'user-1' },
      {
        showId: 1,
        showName: 'Show One',
        hallName: 'Hall 1 · Nova',
        showtimeLabel: 'Sat, Dec 19 · 18:30',
        seat: 'C7',
      },
    ]);
  });
});
