/** The backend's email normalization: trim + lowercase, both sides. */
const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/**
 * Whether the session email is the admin configured for the UI
 * (`VITE_ADMIN_EMAIL`), compared in normalized form — the same rule the
 * backend's ADMIN_EMAILS allowlist applies. An absent session email, an unset
 * variable or an empty value never matches. The check only decides which
 * write controls render; the backend still enforces POST/DELETE.
 */
export const isAdminEmail = (email: string | null): boolean => {
  if (email === null) return false;

  const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;

  console.log(
    `isAdminEmail: session email = ${email}, admin email = ${adminEmail}`,
  );

  if (adminEmail === undefined || adminEmail.trim() === '') return false;

  const result = normalizeEmail(email) === normalizeEmail(adminEmail);
  console.log(`isAdminEmail: result = ${result}`);

  return normalizeEmail(email) === normalizeEmail(adminEmail);
};
