import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  // The E2E suite runs against Vite's dev server, whose on-demand transforms
  // and /api proxy can stall briefly under parallel workers. The wider expect
  // budget and a single retry keep genuine failures visible while tolerating
  // transient slowness (the observed auth-guest logout flake, 2026-12-02).
  expect: { timeout: 10_000 },
  retries: 1,
  // The heaviest flows (browse pagination under parallel workers) exceed the
  // 30s default on a loaded machine while still being correct.
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      command: 'node e2e/stub/tvmaze.js',
      url: 'http://localhost:3002/__hits',
      // Never reuse leftovers: stale backend caches and hit counters from an
      // earlier run silently break the stateful cache spec. A taken port
      // fails fast instead of serving old in-memory state.
      reuseExistingServer: false,
    },
    {
      command: 'npm run server',
      env: { TVMAZE_BASE_URL: 'http://localhost:3002' },
      port: 3001,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
    },
  ],
});
