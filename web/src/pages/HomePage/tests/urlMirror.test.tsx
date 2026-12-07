import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { requestJson } from '~/libs/apiClient';
import { stubApi } from '~/test/api-mock';

import {
  arrow,
  chip,
  click,
  comedyPage,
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

const pushState = vi.spyOn(window.history, 'pushState');

// The URL mirror of the applied selection belongs to the page: an effect in
// the HomePage presenter rewrites the query string after every selection
// change — no history entry is created and nothing navigates, the address
// bar follows the store, never the other way round.
describe('HomePage URL mirror effect', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    api.mockReset();
    pushState.mockClear();
    window.history.replaceState(null, '', '/');
    stubApi(api, { search: () => page1, genres: () => officeGenres });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    window.history.replaceState(null, '', '/');
  });

  it('mirrors the applied selection the page mounts with', async () => {
    stubApi(api, { search: () => page2, genres: () => officeGenres });

    renderHomePage({ search: 'office', genre: 'Comedy', page: 2 });
    await settle();

    expect(window.location.search).toBe('?q=office&genre=Comedy&page=2');
  });

  it('normalizes a hand-edited query-less URL on an idle mount', async () => {
    window.history.replaceState(null, '', '/?genre=Drama&page=2');

    renderHomePage();
    await settle();

    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('');
  });

  it('mirrors an applied search into the query string', async () => {
    renderHomePage();
    typeQuery('office');
    await settle();

    expect(window.location.search).toBe('?q=office');
  });

  it('mirrors page and genre changes, keeping the defaults out', async () => {
    renderHomePage();
    typeQuery('office');
    await settle();

    stubApi(api, { search: () => page2, genres: () => officeGenres });
    await click(arrow('Next page'));
    expect(window.location.search).toBe('?q=office&page=2');

    stubApi(api, { search: () => comedyPage, genres: () => officeGenres });
    await click(chip('Comedy'));
    expect(window.location.search).toBe('?q=office&genre=Comedy');

    stubApi(api, { search: () => page1, genres: () => officeGenres });
    await click(chip('All genres'));
    expect(window.location.search).toBe('?q=office');
  });

  it('returns the mirror to the bare path when the search is cleared', async () => {
    renderHomePage({ search: 'office', genre: 'Comedy', page: 1 });
    await settle();
    expect(window.location.search).toBe('?q=office&genre=Comedy');

    typeQuery('');
    await settle();

    expect(window.location.search).toBe('');
  });

  it('replaces the mirror in place and never pushes a history entry', async () => {
    renderHomePage();
    typeQuery('office');
    await settle();
    await click(arrow('Next page'));

    expect(window.location.search).toBe('?q=office&page=2');
    expect(pushState).not.toHaveBeenCalled();
  });
});
