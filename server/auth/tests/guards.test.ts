import { afterEach, describe, expect, it, vi } from 'vitest';

import { isAdminEmail, readAdminEmails } from '../guards';

describe('admin allowlist', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('yields no admins while ADMIN_EMAILS is unset, empty or separators', () => {
    expect(readAdminEmails()).toEqual([]);

    for (const value of ['', ' , , ']) {
      vi.stubEnv('ADMIN_EMAILS', value);

      expect(readAdminEmails()).toEqual([]);
    }
  });

  it('splits on commas, normalizes entries and drops empties', () => {
    vi.stubEnv('ADMIN_EMAILS', ' Admin@Example.com , ,boss@test.io');

    expect(readAdminEmails()).toEqual(['admin@example.com', 'boss@test.io']);
  });

  it('matches normalization-tolerantly', () => {
    vi.stubEnv('ADMIN_EMAILS', ' Admin@Example.com ');

    expect(isAdminEmail('admin@example.com')).toBe(true);
    expect(isAdminEmail('ADMIN@EXAMPLE.COM')).toBe(true);
    expect(isAdminEmail('other@example.com')).toBe(false);
  });

  it('admits nobody while ADMIN_EMAILS is unset', () => {
    expect(isAdminEmail('admin@example.com')).toBe(false);
  });
});
