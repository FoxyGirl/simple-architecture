import { afterEach, describe, expect, it, vi } from 'vitest';

import { syncFavoritesPageToUrl } from '../syncFavoritesPageToUrl';

const replaceState = vi.spyOn(window.history, 'replaceState');

const mirroredUrl = () => replaceState.mock.calls.at(-1)?.[2];

describe('syncFavoritesPageToUrl Task', () => {
  afterEach(() => {
    replaceState.mockClear();
  });

  it('mirrors a page beyond the first into the query string', () => {
    syncFavoritesPageToUrl({ page: 2 });

    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(mirroredUrl()).toBe(`${window.location.pathname}?page=2`);
  });

  it('mirrors the first page as the bare pathname', () => {
    syncFavoritesPageToUrl({ page: 1 });

    expect(mirroredUrl()).toBe(window.location.pathname);
  });

  it('replaces the current entry instead of pushing a new one', () => {
    const pushState = vi.spyOn(window.history, 'pushState');

    syncFavoritesPageToUrl({ page: 3 });

    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(pushState).not.toHaveBeenCalled();

    pushState.mockRestore();
  });
});
