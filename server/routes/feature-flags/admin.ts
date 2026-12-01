import type { Request, Response } from 'express';

import {
  normalizeEmail,
  parseSessionCookie,
  resolveSessionEmail,
} from '@server/auth';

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
 * The write-route guard: resolves the session email and checks it against
 * the allowlist. Answers 401 `{ error }` with no valid session and 403
 * `{ error }` for a signed-in non-admin, short-circuiting with `null`. Runs
 * before body validation, so an unauthorized request never touches the
 * store — the favorites `requireEmail` pattern, extended by one step.
 */
export const requireAdmin = (req: Request, res: Response): string | null => {
  const email = resolveSessionEmail(parseSessionCookie(req.headers.cookie));

  if (email === null) {
    res.status(401).json({ error: 'Authentication required' });
    return null;
  }

  if (!isAdminEmail(email)) {
    res.status(403).json({ error: 'Admin access required' });
    return null;
  }

  return email;
};
