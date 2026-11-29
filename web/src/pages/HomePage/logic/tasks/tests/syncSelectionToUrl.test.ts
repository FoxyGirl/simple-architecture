import { afterEach, describe, expect, it, vi } from 'vitest';

import { ALL_GENRES } from '~/constants';

import { syncSelectionToUrl } from '../syncSelectionToUrl';

const replaceState = vi.spyOn(window.history, 'replaceState');

const mirroredUrl = () => replaceState.mock.calls.at(-1)?.[2];

describe('syncSelectionToUrl Task', () => {
  afterEach(() => {
    replaceState.mockClear();
  });

  it('mirrors the applied selection into the query string', () => {
    syncSelectionToUrl({ search: 'office', genre: 'Comedy', page: 2 });

    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(mirroredUrl()).toBe(
      `${window.location.pathname}?q=office&genre=Comedy&page=2`,
    );
  });

  it('mirrors the idle selection as the bare pathname', () => {
    syncSelectionToUrl({ search: '', genre: ALL_GENRES, page: 1 });

    expect(mirroredUrl()).toBe(window.location.pathname);
  });

  it('replaces the current entry instead of pushing a new one', () => {
    const pushState = vi.spyOn(window.history, 'pushState');

    syncSelectionToUrl({ search: 'office', genre: ALL_GENRES, page: 1 });

    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(pushState).not.toHaveBeenCalled();

    pushState.mockRestore();
  });
});
