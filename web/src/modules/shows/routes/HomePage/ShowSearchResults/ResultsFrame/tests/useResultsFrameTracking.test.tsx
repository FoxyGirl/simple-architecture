import { act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { stubApi } from '~/test/api-mock';
import { envelope, renderFrame, resetFrame, show } from './frameHarness';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();

  return { ...actual, requestJson: vi.fn() };
});

vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const api = vi.mocked(requestJson);
const trackGenreFilterChange = vi.mocked(analytics.trackGenreFilterChange);
const trackPageChange = vi.mocked(analytics.trackPageChange);

// The frame harness baseline: search 'office', genre 'Drama', page 3.
describe('useResultsFrame browse tracking', () => {
  beforeEach(() => {
    api.mockReset();
    resetFrame();
    trackGenreFilterChange.mockClear();
    trackPageChange.mockClear();
    stubApi(api, {
      search: () => envelope({ shows: [show(10, 'Comedy Only')] }),
    });
  });

  it('records genre_filter_change with the selected genre', async () => {
    const { result } = renderFrame();

    await act(async () => {
      void result.current.selectGenre('Comedy');
    });

    expect(trackGenreFilterChange).toHaveBeenCalledTimes(1);
    expect(trackGenreFilterChange).toHaveBeenCalledWith('Comedy');
    expect(trackPageChange).not.toHaveBeenCalled();
  });

  it('records page_change with the requested page', async () => {
    const { result } = renderFrame();

    await act(async () => {
      void result.current.selectPage(2);
    });

    expect(trackPageChange).toHaveBeenCalledTimes(1);
    expect(trackPageChange).toHaveBeenCalledWith(2);
    expect(trackGenreFilterChange).not.toHaveBeenCalled();
  });

  it('a selection that changes nothing records nothing', async () => {
    const { result } = renderFrame();

    await act(async () => {
      void result.current.selectGenre('Drama');
      void result.current.selectPage(3);
    });

    expect(trackGenreFilterChange).not.toHaveBeenCalled();
    expect(trackPageChange).not.toHaveBeenCalled();
  });
});
