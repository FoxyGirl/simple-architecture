import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { flushAnalytics } from '../../core/flush';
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
import { ADA, FLAG, IMDB, SHOW } from './fixtures';
import { createHelpersHarness } from './helpersHarness';

// The ticket helpers own their own suite; this one covers the rest of the
// catalog in its declared order.
const NON_TICKET_EVENTS = Object.values(ANALYTICS_EVENT).filter(
  (name) => !name.startsWith('ticket_'),
);

// Drive the real lib through its configuration seam with a fake transport
// and a signed-in session reader; no request leaves the suite.
describe('analytics typed helpers', () => {
  const harness = createHelpersHarness();

  beforeEach(harness.setup);
  afterEach(harness.teardown);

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

    const batch = harness.batches[0] ?? [];

    expect(batch.map((event) => event.name)).toEqual(NON_TICKET_EVENTS);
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
});
