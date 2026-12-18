import { act, cleanup, renderHook } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';
import { Provider } from 'react-redux';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as analytics from '~/libs/analytics';
import { ApiError, requestJson } from '~/libs/api';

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
vi.mock('~/libs/analytics', async (importOriginal) =>
  (await import('~/test/analytics-mock')).analyticsSpiesFactory(importOriginal),
);

const api = vi.mocked(requestJson);
const trackFlagCreate = vi.mocked(analytics.trackFlagCreate);
const trackFlagToggle = vi.mocked(analytics.trackFlagToggle);
const trackFlagDelete = vi.mocked(analytics.trackFlagDelete);

const FLAGS = { isNeonCardsEnabled: true };
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);
const submitEvent = () =>
  ({ preventDefault: vi.fn() }) as unknown as FormEvent<HTMLFormElement>;
const nameChange = (value: string) =>
  ({ target: { value } }) as ChangeEvent<HTMLInputElement>;

describe('admin flag tracking', () => {
  beforeEach(() => {
    api.mockReset();
    trackFlagCreate.mockClear();
    trackFlagToggle.mockClear();
    trackFlagDelete.mockClear();
    vi.mocked(notify.error).mockClear();
    store.dispatch(setFeatureFlags(FLAGS));
  });

  afterEach(cleanup);

  it('records flag_create with the flag name after a success', async () => {
    stubAdminApi(api, {
      createFeatureFlag: () => ({ ...FLAGS, isNew: false }),
    });
    const { result } = renderHook(() => useCreateFlagPanel(), { wrapper });

    act(() => result.current.onNameChange(nameChange('isNew')));
    await act(async () => {
      await result.current.onSubmit(submitEvent());
    });

    expect(trackFlagCreate).toHaveBeenCalledTimes(1);
    expect(trackFlagCreate).toHaveBeenCalledWith('isNew');
  });

  it('a rejected creation records nothing and keeps the toast', async () => {
    stubAdminApi(api, {
      createFeatureFlag: () => {
        throw new ApiError('Feature flag "isNew" already exists', 409);
      },
    });
    const { result } = renderHook(() => useCreateFlagPanel(), { wrapper });

    act(() => result.current.onNameChange(nameChange('isNew')));
    await act(async () => {
      await result.current.onSubmit(submitEvent());
    });

    expect(trackFlagCreate).not.toHaveBeenCalled();
    expect(notify.error).toHaveBeenCalled();
  });

  it('records flag_toggle with the flag name after a success', async () => {
    stubAdminApi(api, { toggleFeatureFlag: () => FLAGS });
    const { result } = renderHook(() => useFlagListPanel(), { wrapper });

    await act(async () => {
      await result.current.onToggleFlag('isNeonCardsEnabled', false);
    });

    expect(trackFlagToggle).toHaveBeenCalledTimes(1);
    expect(trackFlagToggle).toHaveBeenCalledWith('isNeonCardsEnabled');
  });

  it('records flag_delete with the flag name after a confirmed success', async () => {
    stubAdminApi(api, { deleteFeatureFlag: () => ({}) });
    const onClose = vi.fn();
    const { result } = renderHook(
      () => useDeleteFlagDialog({ flagName: 'isNeonCardsEnabled', onClose }),
      { wrapper },
    );

    await act(async () => {
      await result.current.onConfirm();
    });

    expect(onClose).toHaveBeenCalled();
    expect(trackFlagDelete).toHaveBeenCalledTimes(1);
    expect(trackFlagDelete).toHaveBeenCalledWith('isNeonCardsEnabled');
  });
});
