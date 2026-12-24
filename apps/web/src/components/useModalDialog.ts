import { useEffect, useRef, type MouseEvent } from "react";

/**
 * The shell of a native modal dialog: `ref` goes on the `<dialog>`, which is
 * shown with showModal() while `open` and closed with close() when it stops
 * being so — a dialog that is mounted only while shown leaves `open` out.
 * `close` is the way out for its buttons, `closeOnBackdrop` its `onClick`:
 * a click on the dialog itself, not on what is inside, is one on the backdrop.
 */
export function useModalDialog(open = true) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  const close = () => ref.current?.close();
  const closeOnBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) close();
  };
  return { ref, close, closeOnBackdrop };
}
