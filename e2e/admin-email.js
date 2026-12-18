// E2E-only admin identity. Playwright passes it to the backend
// (`ADMIN_EMAILS`) and to the Vite dev server (`VITE_ADMIN_EMAIL`) so the
// admin spec never depends on (or reveals) the gitignored local `.env` files.
export const ADMIN_EMAIL = 'admin@example.test';
