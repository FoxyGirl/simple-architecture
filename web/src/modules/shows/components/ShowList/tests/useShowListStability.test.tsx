import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';

import { store } from '~/store';

import { useShowList } from '../logic/useShowList';

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('useShowList toggle stability', () => {
  it('keeps the stored toggle stable across a host re-render', () => {
    const { result, rerender } = renderHook(() => useShowList({ shows: [] }), {
      wrapper,
    });
    const toggleFavorite = result.current.toggleFavorite;

    rerender();

    expect(result.current.toggleFavorite).toBe(toggleFavorite);
  });
});
