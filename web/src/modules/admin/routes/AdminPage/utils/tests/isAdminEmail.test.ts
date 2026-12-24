import { afterEach, describe, expect, it, vi } from 'vitest';

import { isAdminEmail } from '../isAdminEmail';

const ADMIN_EMAIL = 'admin@example.test';

describe('isAdminEmail', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('matches the configured address after trim and lowercase normalization', () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', '  Admin@Example.test  ');

    expect(isAdminEmail(ADMIN_EMAIL)).toBe(true);
    expect(isAdminEmail('  ADMIN@EXAMPLE.TEST ')).toBe(true);
  });

  it('rejects other addresses and an absent session email', () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', ADMIN_EMAIL);

    expect(isAdminEmail('ada@example.com')).toBe(false);
    expect(isAdminEmail('admin@example.test.evil')).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
  });

  it('rejects the admin address when the variable is unset or empty', () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', undefined);
    expect(isAdminEmail(ADMIN_EMAIL)).toBe(false);

    vi.stubEnv('VITE_ADMIN_EMAIL', '');
    expect(isAdminEmail(ADMIN_EMAIL)).toBe(false);
  });
});
