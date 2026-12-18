import { act, cleanup, renderHook } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { configureAnalytics, resetAnalytics } from '~/libs/analytics';
import { requestJson } from '~/libs/api';

import { store } from '~/store';
import { setFeatureFlags } from '~/store/featureFlags';

import { notify } from '~/features/notification';
import { stubAdminApi } from '~/test/admin-api-mock';
import { useCreateFlagPanel } from '../CreateFlagPanel/logic/useCreateFlagPanel';
import { useDeleteFlagDialog } from '../FlagListPanel/DeleteFlagDialog/logic/useDeleteFlagDialog';
import { useFlagListPanel } from '../FlagListPanel/logic/useFlagListPanel';

vi.mock('~/libs/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('~/libs/api')>();
  return { ...actual, requestJson: vi.fn() };
});
vi.mock('~/features/notification', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

const api = vi.mocked(requestJson);
const FLAGS = { isNeonCardsEnabled: true };
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);
const submitEvent = () =>
  ({ preventDefault: vi.fn() }) as unknown as FormEvent<HTMLFormElement>;
const nameChange = (value: string) =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

// The real analytics domain runs against a transport that always fails:
// every flag operation must complete and stay free of toasts anyway.
describe('admin flag operations with a failing analytics transport', () => {
  beforeEach(() => {
    api.mockReset();
    vi.mocked(notify.error).mockClear();
    store.dispatch(setFeatureFlags(FLAGS));
    configureAnalytics({
      endpoint: '/api/analytics/events',
      flushThreshold: 1,
      transport: async () => {
        throw new Error('ingest down');
      },
    });
  });

  afterEach(() => {
    resetAnalytics();
    cleanup();
  });

  it('create, toggle and delete all succeed without a toast', async () => {
    stubAdminApi(api, {
      createFeatureFlag: () => ({ ...FLAGS, isNew: false }),
      toggleFeatureFlag: () => ({ ...FLAGS, isNeonCardsEnabled: false }),
      deleteFeatureFlag: () => ({}),
    });

    const create = renderHook(() => useCreateFlagPanel(), { wrapper });
    act(() => create.result.current.onNameChange(nameChange('isNew')));
    await act(async () => {
      await create.result.current.onSubmit(submitEvent());
    });
    expect(create.result.current.name).toBe('');

    const list = renderHook(() => useFlagListPanel(), { wrapper });
    await act(async () => {
      await list.result.current.onToggleFlag('isNeonCardsEnabled', false);
    });

    const onClose = vi.fn();
    const dialog = renderHook(
      () => useDeleteFlagDialog({ flagName: 'isNew', onClose }),
      { wrapper },
    );
    await act(async () => {
      await dialog.result.current.onConfirm();
    });

    expect(onClose).toHaveBeenCalled();
    expect(notify.error).not.toHaveBeenCalled();
  });
});
