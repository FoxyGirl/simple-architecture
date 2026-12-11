/** App-wide shapes: the TVmaze model, backend envelopes and request-layer
 * primitives. Owner-specific types stay in that owner's `types.ts`. */

export type ShowStatus =
  'Running' | 'Ended' | 'In Development' | 'To Be Determined' | 'Scheduled';

export type ShowImage = {
  medium: string;
  original: string;
};

export type ShowRating = {
  average: number | null;
};

export type ShowNetwork = {
  id: number;
  name: string;
  country: { name: string; code: string } | null;
  officialSite: string | null;
};

export type ShowSchedule = {
  time: string;
  days: string[];
};

export type ShowExternals = {
  tvrage?: number | null;
  thetvdb?: number | null;
  imdb?: string | null;
};

export type Show = {
  id: number;
  name: string;
  type: string;
  language: string;
  genres: string[];
  status: ShowStatus;
  runtime: number | null;
  premiered: string | null;
  ended: string | null;
  officialSite: string | null;
  schedule: ShowSchedule | null;
  rating: ShowRating | null;
  network: ShowNetwork | null;
  webChannel: ShowNetwork | null;
  externals: ShowExternals;
  image: ShowImage | null;
  summary: string | null;
  updated: number;
};

/** The backend `GET /api/search` envelope: the page slice plus its metadata. */
export type SearchPage = {
  shows: Show[];
  page: number;
  pageCount: number;
  totalCount: number;
};

/** The `GET /api/search/genres` response: the genres present in the
 * unfiltered result set of a query — fetched once per debounced search. */
export type GenresResponse = {
  genres: string[];
};

/**
 * The backend favorites summary served by add, remove and count: the
 * favorite count plus the ids the heart states read.
 */
export type FavoritesSummary = {
  count: number;
  ids: number[];
};

/**
 * The backend `GET /api/favorites` list envelope: one favorites page plus
 * the metadata the pagination renders — the same shape as the search page.
 */
export type FavoritesListPage = {
  shows: Show[];
  page: number;
  pageCount: number;
  totalCount: number;
};

/** The shows and total count of the list envelope, stored verbatim. */
export type FavoritesListSnapshot = Pick<
  FavoritesListPage,
  'shows' | 'totalCount'
>;

/** The auth endpoints' session envelope: the signed-in email or `null`. */
export type AuthSession = {
  email: string | null;
};

/** Which identity an event is attributed to: email or visitor id. */
export type AnalyticsUserKind = 'user' | 'anonymous';

/** The `GET /api/analytics/users` row: one identity, its count and time. */
export type AnalyticsUserSummary = {
  id: string;
  kind: AnalyticsUserKind;
  label: string;
  eventCount: number;
  lastEventAt: number;
};

/** The `GET /api/analytics/users/:id/events` row: one stored history event. */
export type AnalyticsEvent = {
  id: string;
  userId: string;
  userKind: AnalyticsUserKind;
  name: string;
  payload: Record<string, unknown>;
  timestamp: number;
};
