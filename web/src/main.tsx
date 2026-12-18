/* eslint-disable perfectionist/sort-imports -- react-scan must load before react/react-dom. */
// react-scan must be imported and started before react/react-dom so it can
// observe every render; keep it active in dev builds only.
import { scan } from 'react-scan';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';

scan({ enabled: import.meta.env.DEV });

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root was not found in the document');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
