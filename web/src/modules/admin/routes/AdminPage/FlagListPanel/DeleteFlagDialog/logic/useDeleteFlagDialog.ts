import { trackFlagDelete } from '~/libs/analytics';

import { deleteFeatureFlag } from './tasks/deleteFeatureFlag';

import { STATUS } from '~/constants';

import { notify } from '~/features/notification';

type UseDeleteFlagDialogParams = {
  flagName: string;
  onClose: () => void;
};

/**
 * The DeleteFlagDialog presenter: prepares the labels that name the flag and
 * owns the confirmed delete — the dialog closes first, then the delete Task
 * runs and a rejected delete is toasted. Opening and closing stay with the
 * page Presenter.
 */
export const useDeleteFlagDialog = ({
  flagName,
  onClose,
}: UseDeleteFlagDialogParams) => {
  const dialogLabel = `Delete ${flagName}`;
  const title = `Delete ${flagName}?`;

  const onCancel = () => {
    onClose();
  };

  const onConfirm = async () => {
    onClose();

    const result = await deleteFeatureFlag(flagName);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
      return;
    }

    trackFlagDelete(flagName);
  };

  return { dialogLabel, title, onCancel, onConfirm };
};
