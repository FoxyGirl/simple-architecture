/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Optional base URL for every API request (see
   * `web/src/libs/apiClient/core/configure.ts`).
   * Unset by default: requests stay same-origin relative (`/api/...`).
   */
  readonly VITE_API_URL?: string;

  /**
   * The admin email that unlocks the AdminPage write controls. Unset by
   * default; local setups define it in the gitignored `web/.env`. The check
   * is cosmetic — the backend's ADMIN_EMAILS allowlist enforces writes.
   */
  readonly VITE_ADMIN_EMAIL?: string;
}
