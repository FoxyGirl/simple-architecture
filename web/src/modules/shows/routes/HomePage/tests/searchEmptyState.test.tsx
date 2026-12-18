import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/api';

import { store } from '~/store';

import type { SearchPage } from '~/types/show';
import { IDLE_SEARCH_STATE } from '~/utils/search-state/idleSearchState';

import { searchCalls, stubApi } from '~/test/api-mock';
import {
  click,
  officeGenres,
  renderHomePage,
  settle,
  typeQuery,
} from '../../../../../test/home-flow';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

const emptyPage: SearchPage = {
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
};

const input = () =>
  screen.getByRole('textbox', { name: 'Search for TV shows' });

describe('HomePage empty-state clearing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    api.mockReset();
    stubApi(api, { search: () => emptyPage, genres: () => officeGenres });
    renderHomePage();
    typeQuery('zzzz');
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('the empty-state action clears the field, the store and returns to idle', async () => {
    await settle();

    expect(screen.getByText('No shows found.')).toBeInTheDocument();

    // The field's own clear button also reads "Clear search"; the panel
    // action is the one with that text, so the text query picks it.
    await click(screen.getByText('Clear search'));

    expect(input()).toHaveValue('');
    expect(input()).toHaveFocus();
    expect(screen.queryByText('No shows found.')).toBeNull();
    expect(store.getState().shows.selection).toEqual(IDLE_SEARCH_STATE);
    expect(searchCalls(api)).toHaveLength(1);
  });
});
