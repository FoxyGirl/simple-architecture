import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import { App } from './App';
import { buildApiUrl } from './api/request';
import { configureFeatureFlags } from './libs/featureFlags';
import { store } from './store';

// Compose the flag stream once at boot: the library stays app-agnostic and
// the app supplies its configured API base (VITE_API_URL aware).
configureFeatureFlags({
  url: buildApiUrl('/api/feature-flags/events'),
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
