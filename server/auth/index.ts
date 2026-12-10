// The shared backend authentication module: the session store, the cookie
// transport, the email rules and the request guards. Routes import this
// barrel, never a file inside it.
export {
  clearedSessionCookie,
  parseSessionCookie,
  SESSION_COOKIE_NAME,
  sessionCookieHeader,
} from './cookie';
export { isEmail, normalizeEmail } from './email';
export {
  isAdminEmail,
  readAdminEmails,
  requireAdmin,
  requireAnalyticsViewer,
  requireSession,
} from './guards';
export {
  createSession,
  destroySession,
  resolveSessionEmail,
  sessions,
} from './session';
