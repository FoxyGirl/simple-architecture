import { store } from '~/store';
import { setAnalyticsSelection } from '~/store/analytics';

export const setAnalyticsUser = (userId: string) => {
  store.dispatch(setAnalyticsSelection(userId));
};
