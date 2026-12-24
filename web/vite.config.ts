import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const generatorPath = path.join(rootDir, 'scripts', 'generate-css-types.mjs');

// Disabled intentionally; see AGENTS.md and rules/react-memoization.md.
const reactCompilerEnabled = false;

/**
 * Keeps the generated CSS Module type declarations in sync while the dev
 * server runs, so a new or renamed class is typed the moment it is saved.
 */
const cssModuleTypes = (): Plugin => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const generate = () => {
    spawn(process.execPath, [generatorPath], { stdio: 'ignore' });
  };

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(generate, 100);
  };

  return {
    name: 'css-module-types',
    buildStart() {
      generate();
    },
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (file.endsWith('.module.css')) schedule();
      });
    },
  };
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    // React Compiler runs as a Babel plugin: it auto-memoizes components and
    // hooks at build time ('infer' mode picks up components by naming/usage,
    // no manual annotations needed).
    react({
      babel: reactCompilerEnabled
        ? {
            plugins: [
              ['babel-plugin-react-compiler', { compilationMode: 'infer' }],
            ],
          }
        : undefined,
    }),
    cssModuleTypes(),
  ],
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // The Express backend owns the TVmaze interaction; in dev the browser
    // talks to it through this proxy, so no CORS setup is needed.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
