import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { STATUS } from '~/constants';
import { requestJson } from '~/libs/api';
import type { AnalyticsTransport } from '~/libs/analytics';
import {
  configureAnalytics,
  flushAnalytics,
  resetAnalytics,
} from '~/libs/analytics';
import { notify } from '~/notification';
import { store } from '~/store';
import { setFavoritesIds } from '~/store/favorites';
import { toggleShowFavorite } from '~/tasks/toggleShowFavorite';
import { stubApi } from '~/test/api-mock';
import type { Show } from '~/types/show';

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

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);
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
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    store.dispatch(setFavoritesIds({ count: 0, ids: [] }));
  });

  afterEach(resetAnalytics);

  it('every helper survives a rejecting transport without a toast', () => {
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

    expect(notify.error).not.toHaveBeenCalled();
  });

  it('every helper survives a synchronously throwing transport', () => {
    configureFailing((() => {
      throw new Error('ingest down');
    }) as AnalyticsTransport);

    expect(() => {
      trackPageView('/home');
      flushAnalytics();
    }).not.toThrow();

    expect(notify.error).not.toHaveBeenCalled();
  });

  it('the favorite toggle completes while analytics is down', async () => {
    configureFailing(rejecting);
    stubApi(api, { addFavorite: () => ({ count: 1, ids: [1] }) });

    const result = await toggleShowFavorite(
      { ...SHOW, genres: ['Drama'] } as Show,
      false,
    );

    expect(result.status).toBe(STATUS.SUCCESS);
    expect(notify.error).not.toHaveBeenCalled();
  });
});
