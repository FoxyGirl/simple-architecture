import type { SearchPage, Show } from '~/types/show';

// Shared fixtures for the ResultsFrame selection-transition Task suites.

const envelope = (over: Partial<SearchPage> = {}): SearchPage => ({
  shows: [],
  page: 1,
  pageCount: 1,
  totalCount: 0,
  ...over,
});

const show = (id: number): Show => ({ id, name: `Show ${id}` }) as Show;

// Data already in the Entity — must be replaced by a successful selection run.
export const SENTINEL = envelope({ shows: [show(99)], totalCount: 99 });

export const PAGE_OK = envelope({
  shows: [show(1)],
  page: 2,
  pageCount: 3,
  totalCount: 5,
});
