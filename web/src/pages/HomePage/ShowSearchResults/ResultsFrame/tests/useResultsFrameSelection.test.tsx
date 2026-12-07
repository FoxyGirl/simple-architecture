import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { selectSearchState, selectShowsError } from '~/store/shows';
import { lastSearchCall, searchSelection, stubApi } from '~/test/api-mock';

import { envelope, renderFrame, resetFrame, show } from './frameHarness';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('useResultsFrame selection runs', () => {
  beforeEach(() => {
    api.mockReset();
    resetFrame();
  });

  it('a genre change requests page 1 with that genre', async () => {
    stubApi(api, {
      search: () => envelope({ shows: [show(10, 'Comedy Only')] }),
    });

    const { result } = renderFrame();

    await act(async () => {
      void result.current.selectGenre('Comedy');
    });

    expect(searchSelection(lastSearchCall(api))).toEqual({
      genre: 'Comedy',
      page: 1,
    });
    expect(selectSearchState(store.getState())).toMatchObject({
      genre: 'Comedy',
      page: 1,
    });
    expect(result.current.isSelectionLoad).toBe(false);
  });

  it('lets a failed selection surface its error through the Entity', async () => {
    stubApi(api, {
      search: () => {
        throw new Error('TVmaze search failed with status 502');
      },
    });

    const { result } = renderFrame();

    await act(async () => {
      void result.current.selectPage(4);
    });

    expect(result.current.isSelectionLoad).toBe(false);
    expect(selectShowsError(store.getState())).toBe(
      'TVmaze search failed with status 502',
    );
  });
});
