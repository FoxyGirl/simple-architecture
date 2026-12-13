// The stable per-browser visitor identity (PRD 015): a UUID persisted in
// localStorage under the documented key, created on the first read and
// reused on every later one. It identifies a device/browser, not a person;
// it deliberately never survives storage cleanup and is never synced
// across browsers (the recorded demo limitation).

const VISITOR_ID_KEY = 'screenscout_visitor_id';

// The fallback for hostile storage (private mode, disabled cookies): one
// in-memory id per page load, so anonymous attribution keeps working.
let ephemeralVisitorId: string | null = null;

const fallbackVisitorId = (): string => {
  ephemeralVisitorId ??= crypto.randomUUID();

  return ephemeralVisitorId;
};

/**
 * The visitor id: the stored UUID, created and persisted on the first
 * read, reused afterwards and recreated only when absent. Safe when
 * `localStorage` throws or is unavailable — a readable-but-unwritable
 * store still yields a fresh id (per page load), and a fully denied
 * store falls back to the stable in-memory id.
 */
export const getVisitorId = (): string => {
  try {
    const stored = localStorage.getItem(VISITOR_ID_KEY);

    if (stored !== null && stored !== '') return stored;

    const id = crypto.randomUUID();

    try {
      localStorage.setItem(VISITOR_ID_KEY, id);
    } catch {
      // Readable but unwritable storage: the id stays a per-page one.
    }

    return id;
  } catch {
    return fallbackVisitorId();
  }
};
