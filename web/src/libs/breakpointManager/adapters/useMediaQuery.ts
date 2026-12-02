import { useMatches } from './useMatches';

export const useMediaQuery = (mediaQuery: string) => {
  const isMediaQuery = useMatches(mediaQuery);

  return { isMediaQuery };
};
