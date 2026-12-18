/**
 * The status vocabulary shared by every Task result and page presenter: a
 * Task sets one on the outcome it returns, presenters compare it to branch.
 * `'idle'` is the empty-selection outcome, `'aborted'` a superseded request;
 * `'loading'` only ever appears as a page presentation status.
 */
export const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
  ABORTED: 'aborted',
} as const;
