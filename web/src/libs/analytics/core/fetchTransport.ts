import type { AnalyticsTransport } from '../types';

/**
 * The default transport: POSTs the batch as `{ events }` JSON with
 * credentials, so the ingest endpoint can attribute events without an
 * `anonymousId` to the session email. The response is deliberately not
 * parsed — ingestion is fire-and-forget; a non-OK status becomes an error
 * for the flush path to swallow (no retry, no outward throw).
 */
export const fetchAnalyticsTransport: AnalyticsTransport = async (
  url,
  events,
) => {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events }),
  });

  if (!response.ok) {
    throw new Error(`Analytics ingest failed with status ${response.status}`);
  }
};
