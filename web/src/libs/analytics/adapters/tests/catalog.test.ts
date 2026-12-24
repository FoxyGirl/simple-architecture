import { describe, expect, it } from 'vitest';

import { ANALYTICS_EVENT } from '../events';

// The catalog is the single source of event-name literals: this suite scans
// the content of every web/src TypeScript file (through Vite's raw glob)
// and fails when an event name appears as a quoted literal anywhere outside
// the adapter catalog. The `core/` kernel is exempt — it is app-agnostic
// (docs/libs.md), so its suites use event names as arbitrary fixture
// strings.
const SOURCES = import.meta.glob<string>(
  [
    '/src/**/*.{ts,tsx}',
    '!/src/libs/analytics/adapters/events.ts',
    '!/src/libs/analytics/core/**',
  ],
  { eager: true, query: '?raw', import: 'default' },
);

describe('analytics event catalog', () => {
  it('declares the catalog names, unique and snake_case', () => {
    const names = Object.values(ANALYTICS_EVENT);

    expect(names).toHaveLength(24);
    expect(new Set(names).size).toBe(24);

    for (const name of names) {
      expect(name).toMatch(/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/);
    }
  });

  it('keeps every event-name literal inside the adapter catalog', () => {
    const offenders: string[] = [];

    for (const [file, content] of Object.entries(SOURCES)) {
      for (const name of Object.values(ANALYTICS_EVENT)) {
        for (const quoted of [`'${name}'`, `"${name}"`, '`' + name + '`']) {
          if (content.includes(quoted)) {
            offenders.push(`${file} -> ${name}`);
          }
        }
      }
    }

    expect(offenders).toEqual([]);
  });
});
