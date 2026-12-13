import { describe, expect, it } from 'vitest';

import { HOME_PATH } from '~/constants';

import { resolveSignInReturnPath } from '../resolveSignInReturnPath';

describe('resolveSignInReturnPath', () => {
  it('returns the in-app path a route guard handed over', () => {
    expect(resolveSignInReturnPath({ from: '/admin-panel' })).toBe(
      '/admin-panel',
    );
  });

  it('falls back to the bare Home when the location carries no path', () => {
    expect(resolveSignInReturnPath(null)).toBe(HOME_PATH);
    expect(resolveSignInReturnPath(undefined)).toBe(HOME_PATH);
    expect(resolveSignInReturnPath('/admin-panel')).toBe(HOME_PATH);
    expect(resolveSignInReturnPath({})).toBe(HOME_PATH);
    expect(resolveSignInReturnPath({ from: 42 })).toBe(HOME_PATH);
    expect(resolveSignInReturnPath({ from: '' })).toBe(HOME_PATH);
  });

  it('rejects paths that would leave the app', () => {
    expect(resolveSignInReturnPath({ from: 'https://example.com' })).toBe(
      HOME_PATH,
    );
    expect(resolveSignInReturnPath({ from: '//example.com' })).toBe(HOME_PATH);
    expect(resolveSignInReturnPath({ from: '/\\example.com' })).toBe(HOME_PATH);
  });
});
