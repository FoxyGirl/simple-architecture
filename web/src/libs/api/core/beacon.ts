import { buildApiUrl } from './request';

/**
 * Fire-and-forget beacon send of a JSON `body` to the API `path` — the
 * transport that survives a document teardown (`pagehide`), where a fetch
 * would be cancelled. The URL resolves exactly like a request's (the
 * configured base URL + the path), the body travels as an
 * `application/json` `Blob` and the browser attaches the session cookies.
 * Returns whether the browser accepted the batch for delivery; `false`
 * means "refused or unavailable" (no `navigator.sendBeacon` outside a
 * browser, an oversized payload, a throwing call), so the caller can fall
 * back to a regular request. Never throws.
 */
export const sendBeaconJson = (path: string, body: unknown): boolean => {
  if (
    typeof navigator === 'undefined' ||
    typeof navigator.sendBeacon !== 'function'
  ) {
    return false;
  }

  try {
    const blob = new Blob([JSON.stringify(body)], {
      type: 'application/json',
    });

    return navigator.sendBeacon(buildApiUrl(path), blob);
  } catch {
    // A failing beacon is a failed best effort, never a consumer error.
    return false;
  }
};
