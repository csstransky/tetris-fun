import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/**
 * Opens and closes a native modal dialog to match `isOpen`.
 *
 * @returns The ref to put on the `<dialog>`.
 */
export const useModalDialog = (isOpen: boolean): RefObject<HTMLDialogElement | null> => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return dialogRef;
};
