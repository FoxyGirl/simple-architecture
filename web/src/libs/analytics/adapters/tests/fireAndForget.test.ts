import { afterEach, describe, expect, it } from 'vitest';

import type { AnalyticsTransport } from '../../types';

import { configureAnalytics, resetAnalytics } from '../../core/configure';
import { flushAnalytics } from '../../core/flush';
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

const SHOW = { id: 1, name: 'Show One' };

// The threshold of 1 flushes every tracked event into the broken transport.
const configureFailing = (transport: AnalyticsTransport) =>
  configureAnalytics({
    endpoint: '/api/analytics/events',
    flushThreshold: 1,
    transport,
  });

const rejecting: AnalyticsTransport = async () => {
  throw new Error('ingest down');
};

describe('fire-and-forget contract', () => {
  afterEach(resetAnalytics);

  it('every helper survives a rejecting transport', () => {
    configureFailing(rejecting);

    expect(() => {
      trackAppBoot();
      trackPageView('/home');
      trackSearchInput('office');
      trackSearchSubmit('office');
      trackGenreFilterChange('Drama');
      trackPageChange(2);
      trackShowDetailsOpen(SHOW);
      trackShowExternalLinkClick(SHOW, 'https://v.qq.com/');
      trackFavoriteToggle(SHOW, true);
      trackSignIn('ada@example.com');
      trackSignInError('Invalid email');
      trackSignOut();
      trackFlagCreate('isNew');
      trackFlagToggle('isNew');
      trackFlagDelete('isNew');
      trackAnalyticsUserSelect('user-1');
      flushAnalytics();
    }).not.toThrow();
  });

  it('every helper survives a synchronously throwing transport', () => {
    configureFailing((() => {
      throw new Error('ingest down');
    }) as AnalyticsTransport);

    expect(() => {
      trackPageView('/home');
      flushAnalytics();
    }).not.toThrow();
  });
});
