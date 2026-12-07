import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { genresCalls, stubApi } from '~/test/api-mock';

import {
  arrow,
  chip,
  click,
  officeGenres,
  page1,
  page2,
  renderHomePage,
  settle,
  typeQuery,
} from '../../../test/home-flow';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

// The genre list depends only on the query: query-level runs (a debounced
// search) fetch it, selection runs (genre/page) never do.
describe('HomePage genre-list fetching', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    api.mockReset();
    stubApi(api, { search: () => page1, genres: () => officeGenres });
    renderHomePage();
    typeQuery('office');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('a submitted search fetches the genre list of the query', async () => {
    await settle();

    expect(genresCalls(api)).toHaveLength(1);
    expect(genresCalls(api)[0]?.params.get('q')).toBe('office');
  });

  it('a genre selection keeps the stored list and never re-fetches it', async () => {
    await settle();

    await click(chip('Comedy'));

    expect(genresCalls(api)).toHaveLength(1);
    expect(chip('Drama')).toBeInTheDocument();
  });

  it('a page selection keeps the stored list and never re-fetches it', async () => {
    await settle();
    stubApi(api, { search: () => page2, genres: () => officeGenres });

    await click(arrow('Next page'));

    expect(genresCalls(api)).toHaveLength(1);
    expect(chip('Drama')).toBeInTheDocument();
  });

  it('a new query re-fetches its own genre list', async () => {
    await settle();

    typeQuery('friends');
    await settle();

    expect(genresCalls(api)).toHaveLength(2);
    expect(genresCalls(api)[1]?.params.get('q')).toBe('friends');
  });
});
