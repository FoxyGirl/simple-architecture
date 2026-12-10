import type { Request, Response } from 'express';

import { parseSessionCookie } from './cookie';
import { normalizeEmail } from './email';
import { resolveSessionEmail } from './session';

// The shared request guards (extracted from the feature-flags routes per
// PRD 015 Step 0): session resolution and the `ADMIN_EMAILS` allowlist
// check live in the auth module so every route folder reuses one 401/403
// contract. Each guard answers the error itself and short-circuits with
// `null`; a non-null return is the resolved session email.

/**
 * The admin allowlist for the feature-flag write endpoints (PRD 011): the
 * `ADMIN_EMAILS` environment variable holds a comma-separated list of admin
 * emails. It is parsed per request — the lazy `process.env` read of the
 * TVmaze base URL — so the suites toggle it per case without recreating the
 * app. Entries normalize through `normalizeEmail` (trim + lowercase) and
 * empties drop; when the variable is unset or empty there are no admins and
 * every write answers 403.
 */
export const readAdminEmails = (): string[] =>
  (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map(normalizeEmail)
    .filter((email) => email !== '');

/** Whether the session email is on the allowlist; both sides normalize. */
export const isAdminEmail = (email: string): boolean =>
  readAdminEmails().includes(normalizeEmail(email));

/**
 * The session-only guard (the favorites `requireEmail` pattern): resolves
 * the session email, answering 401 `{ error }` and short-circuiting with
 * `null` when none resolves, otherwise returning the email. No allowlist
 * step — `PATCH` value changes are open to any signed-in user (the
 * 2026-12-02 PRD revision).
 */
export const requireSession = (req: Request, res: Response): string | null => {
  const email = resolveSessionEmail(parseSessionCookie(req.headers.cookie));

  if (email === null) {
    res.status(401).json({ error: 'Authentication required' });
    return null;
  }

  return email;
};

/**
 * The admin guard for `POST`/`DELETE`: delegates the session resolution to
 * `requireSession` (401), then checks the allowlist — a signed-in non-admin
 * answers 403 `{ error }` and short-circuits with `null`. Both checks run
 * before body validation, so an unauthorized request never touches the
 * store.
 */
export const requireAdmin = (req: Request, res: Response): string | null => {
  const email = requireSession(req, res);

  if (email === null) return null;

  if (!isAdminEmail(email)) {
    res.status(403).json({ error: 'Admin access required' });
    return null;
  }

  return email;
};

/**
 * The analytics viewer guard (PRD 015): distinct from the `ADMIN_EMAILS`
 * allowlist above — any session email containing the substring `admin`, in
 * any case, may read the analytics viewer. Delegates the session resolution
 * to `requireSession` (401), then answers 403 `{ error }` and short-circuits
 * with `null` for a signed-in email without the substring.
 */
export const requireAnalyticsViewer = (
  req: Request,
  res: Response,
): string | null => {
  const email = requireSession(req, res);

  if (email === null) return null;

  if (!email.toLowerCase().includes('admin')) {
    res.status(403).json({ error: 'Analytics access required' });
    return null;
  }

  return email;
};
