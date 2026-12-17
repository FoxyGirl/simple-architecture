import { getAnalyticsConfig } from '../core/configure';
import { trackEvent } from '../core/trackEvent';

import type { AnalyticsEventName } from './events';
import { getVisitorId } from './visitorId';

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
 * keeps events queued before sign-in anonymous. The typed helpers delegate
 * here with a catalog name only; the write-only `core/` transport owns
 * queueing and delivery.
 */
export const track = (
  name: AnalyticsEventName,
  payload: Record<string, unknown> = {},
): void => {
  const email = readSessionEmail();

  trackEvent(name, payload, email === null ? getVisitorId() : undefined);
};
