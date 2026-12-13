import { beforeEach, describe, expect, it } from 'vitest';
import type { Request, Response } from 'express';

import {
  createSession,
  requireAnalyticsViewer,
  SESSION_COOKIE_NAME,
  sessions,
} from '../index';

type FakeResponse = {
  statusCode: number;
  body: unknown;
  status: (code: number) => FakeResponse;
  json: (payload: unknown) => FakeResponse;
};

// The guards write their 401/403 through the Express response chain; a
// minimal recording stand-in keeps the suite at the unit level (the HTTP
// contract is proven again by the app-level analytics suites).
const fakeResponse = (): FakeResponse => {
  const res: FakeResponse = {
    statusCode: 0,
    body: undefined,
    status: (code) => {
      res.statusCode = code;
      return res;
    },
    json: (payload) => {
      res.body = payload;
      return res;
    },
  };

  return res;
};

const fakeRequest = (cookie?: string): Request =>
  ({ headers: cookie === undefined ? {} : { cookie } }) as unknown as Request;

const signedIn = (email: string): Request =>
  fakeRequest(`${SESSION_COOKIE_NAME}=${createSession(email)}`);

describe('requireAnalyticsViewer', () => {
  beforeEach(() => {
    for (const token of Object.keys(sessions)) delete sessions[token];
  });

  it('answers 401 and null without a session (delegates to requireSession)', () => {
    const res = fakeResponse();

    const email = requireAnalyticsViewer(
      fakeRequest(),
      res as unknown as Response,
    );

    expect(email).toBeNull();
    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ error: 'Authentication required' });
  });

  it('answers 401 for a cookie that resolves to no session', () => {
    const res = fakeResponse();

    const email = requireAnalyticsViewer(
      fakeRequest(`${SESSION_COOKIE_NAME}=unknown-token`),
      res as unknown as Response,
    );

    expect(email).toBeNull();
    expect(res.statusCode).toBe(401);
  });

  it('answers 403 and null for a signed-in email without admin', () => {
    const res = fakeResponse();

    const email = requireAnalyticsViewer(
      signedIn('user@test.dev'),
      res as unknown as Response,
    );

    expect(email).toBeNull();
    expect(res.statusCode).toBe(403);
    expect(res.body).toEqual({ error: 'Analytics access required' });
  });

  it('passes admin@test.dev through without writing a response', () => {
    const res = fakeResponse();

    const email = requireAnalyticsViewer(
      signedIn('admin@test.dev'),
      res as unknown as Response,
    );

    expect(email).toBe('admin@test.dev');
    expect(res.statusCode).toBe(0);
    expect(res.body).toBeUndefined();
  });

  it('matches the admin substring in any case', () => {
    const res = fakeResponse();

    const email = requireAnalyticsViewer(
      signedIn('TeAm.AdMin@test.dev'),
      res as unknown as Response,
    );

    expect(email).toBe('TeAm.AdMin@test.dev');
    expect(res.statusCode).toBe(0);
  });
});
