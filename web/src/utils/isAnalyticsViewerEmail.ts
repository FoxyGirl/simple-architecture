/**
 * The client-side analytics-viewer rule (PRD 015): an email containing the
 * substring `admin`, in any case, may see the Analytics link and open the
 * `/analytics` page. It is distinct from the admin panel's `isAdminEmail`
 * allowlist, which stays untouched; the backend re-enforces the same
 * substring rule on the viewer endpoints, so this check is a UX gate, not a
 * security boundary.
 */
export const isAnalyticsViewerEmail = (email: string | null): boolean =>
  email !== null && email.toLowerCase().includes('admin');
