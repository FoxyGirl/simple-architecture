import { useLocation } from 'react-router-dom';

// Renders the router location the navigation suites assert against.
export const LocationProbe = () => {
  const location = useLocation();

  return (
    <output data-testid="location">
      {location.pathname}
      {location.search}
    </output>
  );
};
