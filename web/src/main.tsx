// react-scan must be imported and started before react/react-dom so it can
// observe every render; keep it active in dev builds only.
import { scan } from 'react-scan';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import { App } from './App';
import { configureApiClient, resolveApiUrl } from './libs/apiClient';
import { configureFeatureFlags } from './libs/featureFlags';
import { store } from './store';

scan({ enabled: import.meta.env.DEV });

// Compose the API layer once at boot: the libraries stay app-agnostic and
// the app supplies its configured base (VITE_API_URL aware).
configureApiClient({ baseUrl: import.meta.env.VITE_API_URL ?? '' });

configureFeatureFlags({
  url: resolveApiUrl('/api/feature-flags/events'),
});

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root was not found in the document');
}

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
    ,
  </StrictMode>,
);
