import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { stubApi } from '~/test/api-mock';

import { deferred, envelope, renderFrame, resetFrame } from './frameHarness';

vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

describe('useResultsFrame in-flight runs', () => {
  beforeEach(() => {
    api.mockReset();
    resetFrame();
  });

  it('a superseded run never clears the newer run loading flag', async () => {
    const older = deferred();
    const newer = deferred();
    let call = 0;

    stubApi(api, {
      search: () => {
        call += 1;

        return call === 1 ? older.promise : newer.promise;
      },
    });

    const { result } = renderFrame();

    act(() => {
      void result.current.selectPage(4);
      void result.current.selectPage(5);
    });

    expect(result.current.isSelectionLoad).toBe(true);

    // The older response arrives after its request was superseded: it must
    // not clear the flag the newer run owns.
    await act(async () => {
      older.resolve(envelope({ page: 4 }));
    });

    expect(result.current.isSelectionLoad).toBe(true);

    await act(async () => {
      newer.resolve(envelope({ page: 5 }));
    });

    expect(result.current.isSelectionLoad).toBe(false);
  });
});
