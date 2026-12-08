import { useCallback, useState } from 'react';

import { STATUS } from '~/constants';
import { notify } from '~/notification';

import { deleteFeatureFlag } from './tasks';

type UseDeleteConfirmationParams = {
  isAdmin: boolean;
};

/**
 * Owns the delete-confirmation state: requesting names the flag, cancelling
 * closes without a request and confirming closes first, then runs the delete
 * Task. Only the admin may open or confirm; a rejected delete is toasted.
 */
export const useDeleteConfirmation = ({
  isAdmin,
}: UseDeleteConfirmationParams) => {
  const [flagToDelete, setFlagToDelete] = useState<string | null>(null);

  const onRequestDelete = useCallback(
    (name: string) => {
      if (!isAdmin) return;

      setFlagToDelete(name);
    },
    [isAdmin],
  );

  const onCancelDelete = useCallback(() => {
    setFlagToDelete(null);
  }, []);

  const onConfirmDelete = async () => {
    if (!isAdmin || flagToDelete === null) return;

    const name = flagToDelete;
    setFlagToDelete(null);

    const result = await deleteFeatureFlag(name);

    if (result.status === STATUS.ERROR) {
      notify.error(result.message);
    }
  };

  return { flagToDelete, onRequestDelete, onCancelDelete, onConfirmDelete };
};
