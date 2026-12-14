// react-scan must be imported and started before react/react-dom so it can
// observe every render; keep it active in dev builds only.
import { scan } from 'react-scan';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import { App } from './App';
import { SERVER_MESSAGE_TYPE } from './constants';
import { configureAnalytics, trackAppBoot } from './libs/analytics';
import { configureApi, requestJson, sendBeaconJson } from './libs/api';
import { store } from './store';
import { selectSessionEmail } from './store/session';

scan({ enabled: import.meta.env.DEV });

// Compose the API layer once at boot: the libraries stay app-agnostic and
// the app supplies its configured base and push-channel details.
configureApi({
  baseUrl: import.meta.env.VITE_API_URL ?? '',
  messagesPath: '/api/feature-flags/events',
  eventTypes: [SERVER_MESSAGE_TYPE.FLAGS],
});

// Compose the analytics seams once at boot (the same seam pattern): the lib
// queues and batches events for the public ingest endpoint but never
// touches the network — both senders are built on the api lib, which owns
// the base URL (`requestJson` for the batched flushes, `sendBeaconJson` for
// the pagehide beacon) — and the injected reader stamps attribution at
// track time without the lib knowing the store.
configureAnalytics({
  beaconTransport: (path, events) => sendBeaconJson(path, { events }),
  endpoint: '/api/analytics/events',
  getSessionEmail: () => selectSessionEmail(store.getState()),
  transport: async (path, events) => {
    await requestJson(path, { method: 'POST', body: { events } });
  },
});

// The first tracked event: the app started (attributed at track time, so
// it stays anonymous until the session restore signs the user in).
trackAppBoot();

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
