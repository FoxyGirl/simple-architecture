import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import {
  lastSearchCall,
  searchCalls,
  searchSelection,
  stubApi,
} from '~/test/api-mock';

import {
  card,
  chip,
  page1,
  renderHomePage,
  settle,
} from '../../../test/home-flow';

// The presenter runs over the mocked request boundary (vi.mock never hoists
// inside the shared helper, so the mock lives in this suite).
vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

// A stored genre the results do not offer cannot stand once the fetch
// reveals it: the correction keeps the query and page and re-runs with the
// default genre.
describe('HomePage genre correction', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    api.mockReset();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('resets an unknown genre after the fetch replaces it with the default', async () => {
    const empty = { ...page1, shows: [], totalCount: 0, pageCount: 1 };
    stubApi(api, {
      search: (call) =>
        searchSelection(call).genre === 'Horror' ? empty : page1,
    });

    renderHomePage({ search: 'office', genre: 'Horror', page: 1 });
    await settle();
    await settle();

    expect(searchSelection(searchCalls(api)[0])).toEqual({
      genre: 'Horror',
      page: 1,
    });
    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: undefined,
      page: 1,
    });
    expect(chip('All genres')).toHaveAttribute('aria-pressed', 'true');
    expect(card('Show One')).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  });
});
