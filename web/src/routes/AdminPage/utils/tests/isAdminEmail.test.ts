import { afterEach, describe, expect, it, vi } from 'vitest';

import { isAdminEmail } from '../isAdminEmail';

describe('isAdminEmail', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('matches the configured address after trim and lowercase normalization', () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', '  !23Admin@Example.COM  ');

    expect(isAdminEmail('!23admin@example.com')).toBe(true);
    expect(isAdminEmail('  !23ADMIN@EXAMPLE.COM ')).toBe(true);
  });

  it('rejects other addresses and an absent session email', () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', '!23admin@example.com');

    expect(isAdminEmail('ada@example.com')).toBe(false);
    expect(isAdminEmail('!23admin@example.com.evil.test')).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
  });

  it('rejects the admin address when the variable is unset or empty', () => {
    vi.stubEnv('VITE_ADMIN_EMAIL', undefined);
    expect(isAdminEmail('!23admin@example.com')).toBe(false);

    vi.stubEnv('VITE_ADMIN_EMAIL', '');
    expect(isAdminEmail('!23admin@example.com')).toBe(false);
  });
});
