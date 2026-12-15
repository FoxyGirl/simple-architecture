import { getAnalyticsConfig } from '../core/configure';
import { trackEvent } from '../core/trackEvent';

import { ANALYTICS_EVENT } from './events';
import type { AnalyticsEventName } from './events';
import { getVisitorId } from './visitorId';

/** The show fields the events carry: the id and the human-readable name. */
type TrackedShow = { id: number; name: string };

const showPayload = (show: TrackedShow): Record<string, unknown> => ({
  showId: show.id,
  showName: show.name,
});

/**
 * Reads the injected session-email getter — the composition seam: the app
 * passes `() => selectSessionEmail(store.getState())` to
 * `configureAnalytics` at boot, so the lib never imports the store or
 * Redux. A throwing getter is treated as signed out.
 */
const readSessionEmail = (): string | null => {
  try {
    return getAnalyticsConfig().getSessionEmail();
  } catch {
    return null;
  }
};

/**
 * The attribution-aware track core (PRD 015): stamps attribution at track
 * time — signed-in events carry no `anonymousId`, signed-out events carry
 * the localStorage visitor id. Stamping at track time (not at flush time)
 * keeps events queued before sign-in anonymous. Every helper below
 * delegates here with a catalog name only; the write-only `core/` transport
 * owns queueing and delivery.
 */
const track = (
  name: AnalyticsEventName,
  payload: Record<string, unknown> = {},
): void => {
  const email = readSessionEmail();

  trackEvent(name, payload, email === null ? getVisitorId() : undefined);
};

/** The app started; fires once from `main.tsx`. */
export const trackAppBoot = (): void => track(ANALYTICS_EVENT.APP_BOOT);

/** A route became visible; `path` is the location pathname. */
export const trackPageView = (path: string): void =>
  track(ANALYTICS_EVENT.PAGE_VIEW, { path });

/** The search field went quiet for the debounce window. */
export const trackSearchInput = (query: string): void =>
  track(ANALYTICS_EVENT.SEARCH_INPUT, { query });

/** A search was executed. */
export const trackSearchSubmit = (query: string): void =>
  track(ANALYTICS_EVENT.SEARCH_SUBMIT, { query });

/** The genre filter changed; "All genres" travels as its own label. */
export const trackGenreFilterChange = (genre: string): void =>
  track(ANALYTICS_EVENT.GENRE_FILTER_CHANGE, { genre });

/** The pagination page changed. */
export const trackPageChange = (page: number): void =>
  track(ANALYTICS_EVENT.PAGE_CHANGE, { page });

/** The show details card was opened. */
export const trackShowDetailsOpen = (show: TrackedShow): void =>
  track(ANALYTICS_EVENT.SHOW_DETAILS_OPEN, showPayload(show));

/** An external show link was clicked. */
export const trackShowExternalLinkClick = (
  show: TrackedShow,
  url: string,
): void =>
  track(ANALYTICS_EVENT.SHOW_EXTERNAL_LINK_CLICK, {
    showId: show.id,
    url,
  });

/** The favorite toggle flipped; `added` picks add vs remove. */
export const trackFavoriteToggle = (show: TrackedShow, added: boolean): void =>
  track(
    added ? ANALYTICS_EVENT.FAVORITE_ADD : ANALYTICS_EVENT.FAVORITE_REMOVE,
    showPayload(show),
  );

/** A sign-in succeeded; the email appears only in this event. */
export const trackSignIn = (email: string): void =>
  track(ANALYTICS_EVENT.SIGN_IN, { email });

/** A sign-in attempt failed; carries the message, never a password. */
export const trackSignInError = (message: string): void =>
  track(ANALYTICS_EVENT.SIGN_IN_ERROR, { message });

/** The user signed out. */
export const trackSignOut = (): void => track(ANALYTICS_EVENT.SIGN_OUT);

/** A feature flag was created. */
export const trackFlagCreate = (flagName: string): void =>
  track(ANALYTICS_EVENT.FLAG_CREATE, { flagName });

/** A feature flag was toggled. */
export const trackFlagToggle = (flagName: string): void =>
  track(ANALYTICS_EVENT.FLAG_TOGGLE, { flagName });

/** A feature flag was deleted. */
export const trackFlagDelete = (flagName: string): void =>
  track(ANALYTICS_EVENT.FLAG_DELETE, { flagName });

/** A user or visitor entry was selected on the analytics page. */
export const trackAnalyticsUserSelect = (userId: string): void =>
  track(ANALYTICS_EVENT.ANALYTICS_USER_SELECT, { userId });
