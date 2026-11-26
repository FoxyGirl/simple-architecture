import { act, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/api/request';
import { store } from '~/store';
import {
  replaceFavoritesSummary,
  setPendingToggleIds,
} from '~/store/favorites';
import { stubApi } from '~/test/api-mock';

import { useShowList } from '../logic/useShowList';

vi.mock('~/api/request', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/api/request')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);

const emptySummary = { count: 0, ids: [] };

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('useShowList pending favorite toggles', () => {
  beforeEach(() => {
    store.dispatch(replaceFavoritesSummary(emptySummary));
    store.dispatch(setPendingToggleIds([]));
    api.mockReset();
    stubApi(api);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('reports the in-flight ids of the stored favorites path', () => {
    act(() => {
      store.dispatch(setPendingToggleIds([7]));
    });

    const { result } = renderHook(() => useShowList({ shows: [] }), {
      wrapper,
    });

    expect(result.current.isPending(7)).toBe(true);
    expect(result.current.isPending(8)).toBe(false);

    act(() => {
      store.dispatch(setPendingToggleIds([]));
    });

    expect(result.current.isPending(7)).toBe(false);
  });

  it('reports the same pending registry for an injected favorites aspect', () => {
    act(() => {
      store.dispatch(setPendingToggleIds([7]));
    });

    const { result } = renderHook(
      () =>
        useShowList({
          shows: [],
          isFavorite: () => true,
          onToggleFavorite: () => {},
        }),
      { wrapper },
    );

    expect(result.current.isPending(7)).toBe(true);

    act(() => {
      store.dispatch(setPendingToggleIds([]));
    });

    expect(result.current.isPending(7)).toBe(false);
  });
});
