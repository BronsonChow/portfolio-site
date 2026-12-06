"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

const styles = {
  confirm: "noto-modal m-auto w-confirm-width-mobile max-w-confirm-width rounded-modal border-modal bg-modal p-confirm-padding text-modal-foreground shadow-lg backdrop:bg-modal-backdrop/(--modal-backdrop-opacity) [&:not([open])]:hidden",
  confirm_text: "font-modal text-confirm noto-confirm-text",
  confirm_details: "mt-confirm-gap max-h-confirm-list-max-height overflow-y-auto font-modal text-confirm-list",
  confirm_actions: "mt-confirm-gap flex justify-end gap-confirm-gap",
  confirm_button: "rounded-icon-button px-confirm-button-x py-confirm-button-y font-modal text-confirm-button noto-confirm-button transition-colors focus-visible:outline-2 focus-visible:outline-ring",
  confirm_yes: "bg-icon-button text-icon-button-foreground hover:bg-icon-button-hover hover:text-icon-button-hover-foreground",
  confirm_no: "bg-accent text-accent-foreground hover:bg-accent/50",
};

type ConfirmDialogProps = {
  open: boolean;
  message: string;
  on_confirm: () => void;
  on_cancel: () => void;
  children?: ReactNode;
};

export default function ConfirmDialog({ open, message, on_confirm, on_cancel, children }: ConfirmDialogProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const message_id = useId();

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialog_ref}
      className={styles.confirm}
      aria-labelledby={message_id}

      onCancel={(event) => {
        event.preventDefault();
        on_cancel();
      }}
      onClose={() => {
        if (open) on_cancel();
      }}
    >
      <p id={message_id} className={styles.confirm_text}>
        {message}
      </p>
      {children && <div className={styles.confirm_details}>{children}</div>}
      <div className={styles.confirm_actions}>
        <button type="button" className={`${styles.confirm_button} ${styles.confirm_yes}`} onClick={on_confirm}>
          Yes
        </button>
        <button type="button" className={`${styles.confirm_button} ${styles.confirm_no}`} onClick={on_cancel} autoFocus>
          No
        </button>
      </div>
    </dialog>
  );
}
