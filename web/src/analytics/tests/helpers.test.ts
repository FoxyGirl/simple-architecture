import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AnalyticsEvent } from '~/libs/analytics';
import {
  configureAnalytics,
  flushAnalytics,
  resetAnalytics,
} from '~/libs/analytics';
import { store } from '~/store';
import { clearSession, setSession } from '~/store/session';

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
} from '../track';

const ADA = 'ada@example.com';
const FLAG = 'isNeonCardsEnabled';
const SHOW = { id: 1, name: 'Show One' };
const IMDB = 'https://www.imdb.com/title/tt0903747';

// The helper suites drive the real lib through its configuration seam with
// a fake transport — no request leaves the suite, and the session is signed
// in so attribution adds no `anonymousId` noise to the asserted contract.
describe('analytics typed helpers', () => {
  let sent: AnalyticsEvent[][];

  beforeEach(() => {
    vi.useFakeTimers();
    store.dispatch(clearSession());
    sent = [];
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 100,
      transport: async (_url, events) => {
        sent.push(events);
      },
    });
    store.dispatch(setSession({ email: ADA }));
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
    ]);
  });

  it('picks favorite_add or favorite_remove from the toggle direction', () => {
    trackFavoriteToggle(SHOW, true);
    trackFavoriteToggle(SHOW, false);
    flushAnalytics();

    expect((sent[0] ?? []).map((event) => event.name)).toEqual([
      ANALYTICS_EVENT.FAVORITE_ADD,
      ANALYTICS_EVENT.FAVORITE_REMOVE,
    ]);
  });
});
