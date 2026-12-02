import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_BREAKPOINTS } from '../constants';

import { stubMatchMedia } from './matchMediaHarness';

type BreakpointsModule = typeof import('../breakpoints');
type MatchMediaStoreModule = typeof import('../matchMediaStore');

let breakpoints: BreakpointsModule;
let store: MatchMediaStoreModule;

beforeEach(async () => {
  vi.resetModules();
  vi.spyOn(console, 'log').mockImplementation(() => {});
  stubMatchMedia({});
  breakpoints = await import('../breakpoints');
  store = await import('../matchMediaStore');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('breakpoint configuration', () => {
  it('uses the default breakpoints when nothing is configured', () => {
    expect(breakpoints.getBreakpoints()).toEqual(DEFAULT_BREAKPOINTS);
  });

  it('merges partial overrides over the current values', () => {
    breakpoints.configureBreakpoints({ xl: 1200 });
    breakpoints.configureBreakpoints({ lg: 900 });

    expect(breakpoints.getBreakpoints()).toEqual({
      sm: 321,
      md: 640,
      lg: 900,
      xl: 1200,
    });
  });

  it('derives the queries from the configured values', () => {
    breakpoints.configureBreakpoints({ xl: 1200 });

    expect(breakpoints.getLabelQueries()).toEqual({
      xs: '(max-width: 320px)',
      sm: '(min-width: 321px) and (max-width: 639px)',
      md: '(min-width: 640px) and (max-width: 767px)',
      lg: '(min-width: 768px) and (max-width: 1199px)',
      xl: '(min-width: 1200px)',
    });
    expect(breakpoints.getDesktopQuery()).toBe('(min-width: 1200px)');
    expect(breakpoints.getLaptopQuery()).toBe('(min-width: 768px)');
    expect(breakpoints.getMobileQuery()).toBe('(max-width: 767px)');
  });

  it('resolves labels at the default boundaries', () => {
    const cases: Array<[number, string]> = [
      [320, 'xs'],
      [320.5, 'sm'],
      [321, 'sm'],
      [639, 'sm'],
      [640, 'md'],
      [767, 'md'],
      [768, 'lg'],
      [1023, 'lg'],
      [1024, 'xl'],
    ];

    cases.forEach(([width, label]) => {
      expect(breakpoints.getLabelForWidth(width)).toBe(label);
    });
  });

  it('resolves labels with a custom config', () => {
    breakpoints.configureBreakpoints({ sm: 480, md: 768, lg: 1024, xl: 1280 });

    const cases: Array<[number, string]> = [
      [479, 'xs'],
      [480, 'sm'],
      [767, 'sm'],
      [768, 'md'],
      [1023, 'md'],
      [1024, 'lg'],
      [1279, 'lg'],
      [1280, 'xl'],
    ];

    cases.forEach(([width, label]) => {
      expect(breakpoints.getLabelForWidth(width)).toBe(label);
    });
  });

  it('rejects non-ascending or non-finite breakpoints', () => {
    expect(() => breakpoints.configureBreakpoints({ lg: 500 })).toThrow(
      /ascending/i,
    );
    expect(() => breakpoints.configureBreakpoints({ xl: Number.NaN })).toThrow(
      /finite/i,
    );
    expect(breakpoints.getBreakpoints()).toEqual(DEFAULT_BREAKPOINTS);
  });

  it('warns when configured after components subscribed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    store.subscribeToQuery(breakpoints.getDesktopQuery(), vi.fn());

    breakpoints.configureBreakpoints({ xl: 1200 });

    expect(warn).toHaveBeenCalledOnce();
  });

  it('resets to the defaults', () => {
    breakpoints.configureBreakpoints({ xl: 1200 });
    breakpoints.resetBreakpoints();

    expect(breakpoints.getBreakpoints()).toEqual(DEFAULT_BREAKPOINTS);
  });
});
