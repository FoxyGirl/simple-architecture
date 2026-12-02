import { cleanup, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';

import { renderHomePage, settle } from '../../../test/home-flow';
import {
  dramaPage2,
  expectRestoredView,
  resetDeferredSearches,
  resolveNextSearch,
  RESTORATION_SELECTION,
  stubDeferredSearch,
} from './helpers';

// The presenter runs over the mocked request boundary (vi.mock never hoists
// inside the shared helper, so the mock lives in this suite).
vi.mock('~/libs/apiClient', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/apiClient')>();

  return { ...actual, requestJson: vi.fn() };
});

const api = vi.mocked(requestJson);

// A boot with a mirrored selection must present the provisional loading
// state from the very first render: the mount run is already in flight, so
// the unfetched selection may never surface as an empty success.
describe('HomePage restoration loading state', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    api.mockReset();
    resetDeferredSearches();
    stubDeferredSearch(api);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const busyResults = (container: HTMLElement) =>
    container.querySelector('section[aria-busy="true"]');

  it('shows the loading frame — never the empty state — while the mount fetch is in flight', () => {
    const { container } = renderHomePage(RESTORATION_SELECTION);

    expect(busyResults(container)).not.toBeNull();
    expect(screen.queryByText('No shows found.')).toBeNull();
    expect(screen.queryByText('Page 2 of 2')).toBeNull();
  });

  it('settles the provisional loading into the restored results', async () => {
    const { container } = renderHomePage(RESTORATION_SELECTION);
    resolveNextSearch(dramaPage2);
    await settle();

    expect(busyResults(container)).toBeNull();
    expectRestoredView();
  });

  it('stays idle on a mount without a mirrored search', () => {
    const { container } = renderHomePage();

    expect(busyResults(container)).toBeNull();
    expect(screen.queryByText('No shows found.')).toBeNull();
  });
});
