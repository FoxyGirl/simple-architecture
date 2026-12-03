import type { ChangeEvent, FormEvent } from 'react';
import { vi } from 'vitest';

// The router surface both useSignInPage suites mock and assert against.
export const navigate = vi.fn();

// The location the presenter reads: suites set the router state a guard
// hands over before rendering the page.
export const routerLocation: { state: unknown } = { state: null };

export const change = (value: string) =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

export const submit = () =>
  ({ preventDefault: vi.fn() }) as unknown as FormEvent<HTMLFormElement>;

export const setLocationState = (state: unknown) => {
  routerLocation.state = state;
};

export const resetRouter = () => {
  navigate.mockReset();
  routerLocation.state = null;
};
