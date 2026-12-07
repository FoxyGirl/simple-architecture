import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { store } from '~/store';
import { selectSearchState } from '~/store/shows';
import {
  lastSearchCall,
  searchCalls,
  searchSelection,
  stubApi,
} from '~/test/api-mock';

import {
  deferred,
  envelope,
  renderFrame,
  resetFrame,
  selection,
  show,
  storedPage,
} from './frameHarness';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('useResultsFrame', () => {
  beforeEach(() => {
    api.mockReset();
    resetFrame();
  });

  it('prepares the result and selection values from the store', () => {
    const { result } = renderFrame();

    expect(result.current.shows).toEqual(storedPage.shows);
    expect(result.current.pageCount).toBe(3);
    expect(result.current.totalCount).toBe(7);
    expect(result.current.genres).toEqual(['Comedy', 'Drama']);
    expect(result.current.genre).toBe('Drama');
    expect(result.current.queryEcho).toBe('office');
    expect(result.current.page).toBe(2);
    expect(result.current.isSelectionLoad).toBe(false);
  });

  it('runs a page selection through the Task and keeps the frame loading', async () => {
    const pending = deferred();

    stubApi(api, { search: () => pending.promise });

    const { result } = renderFrame();

    act(() => {
      void result.current.selectPage(4);
    });

    expect(searchCalls(api)).toHaveLength(1);
    expect(searchSelection(lastSearchCall(api))?.page).toBe(4);
    expect(selectSearchState(store.getState()).page).toBe(4);
    expect(result.current.isSelectionLoad).toBe(true);
    expect(result.current.page).toBe(4);

    await act(async () => {
      pending.resolve(
        envelope({ shows: [show(4, 'Show Four')], page: 4, pageCount: 4 }),
      );
    });

    expect(result.current.isSelectionLoad).toBe(false);
    expect(result.current.page).toBe(4);
    expect(result.current.shows).toEqual([show(4, 'Show Four')]);
  });

  it('dedupes the page the selection already requests', () => {
    const { result } = renderFrame();

    act(() => {
      void result.current.selectPage(selection.page);
    });

    expect(searchCalls(api)).toHaveLength(0);
    expect(result.current.isSelectionLoad).toBe(false);
  });
});
