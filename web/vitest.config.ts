import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// Keep aliases in sync with `resolve.alias` in vite.config.ts
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '~': path.join(rootDir, 'src'),
    },
  },
  test: {
    environment: 'happy-dom',
    pool: 'vmThreads',
    // The suites share singleton modules (the Redux store, the lib configs)
    // and register per-file `vi.mock` factories, so file isolation stays on:
    // with `isolate: false` 54 files fail on leaked module state.
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
