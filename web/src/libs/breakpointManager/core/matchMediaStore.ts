type MediaQueryStore = {
  mediaQueryList: MediaQueryList;
  listeners: Set<() => void>;
  handleChange: () => void;
};

const mediaQueryStores = new Map<string, MediaQueryStore>();

const getStore = (query: string): MediaQueryStore => {
  let store = mediaQueryStores.get(query);

  if (!store) {
    const mediaQueryList = window.matchMedia(query);
    const listeners = new Set<() => void>();

    const handleChange = () => {
      listeners.forEach((listener) => listener());
    };

    store = { mediaQueryList, listeners, handleChange };
    mediaQueryStores.set(query, store);
  }

  return store;
};

export const subscribeToQuery = (query: string, onChange: () => void) => {
  const store = getStore(query);

  store.listeners.add(onChange);

  if (store.listeners.size === 1) {
    store.mediaQueryList.addEventListener('change', store.handleChange);
  }

  return () => {
    store.listeners.delete(onChange);

    if (store.listeners.size === 0) {
      store.mediaQueryList.removeEventListener('change', store.handleChange);
      mediaQueryStores.delete(query);
    }
  };
};

export const getQueryMatches = (query: string) => {
  return getStore(query).mediaQueryList.matches;
};

export const hasSubscribers = () => {
  return Array.from(mediaQueryStores.values()).some(
    (store) => store.listeners.size > 0,
  );
};
