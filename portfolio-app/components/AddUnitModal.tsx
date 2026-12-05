"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import AddUnitForm from "@/components/AddUnitForm";
import type { Unit } from "@/data/crusade";

const styles = {
  dialog: "noto-modal m-auto flex h-modal-height max-h-modal-max-height w-modal-width-mobile max-w-modal-width flex-col overflow-hidden rounded-modal border-modal bg-modal text-modal-foreground shadow-lg backdrop:bg-modal-backdrop/(--modal-backdrop-opacity) [&:not([open])]:hidden",
  header: "flex shrink-0 items-center border-modal-header bg-modal-header",
  title: "min-w-0 flex-1 truncate px-modal-padding font-modal text-modal-title text-modal-header-foreground noto-modal-title",
  close_button: "inline-flex size-modal-close shrink-0 items-center justify-center rounded-modal-close bg-icon-button text-icon-button-foreground transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  close_icon: "size-modal-close-icon",

  confirm: "noto-modal m-auto w-confirm-width-mobile max-w-confirm-width rounded-modal border-modal bg-modal p-confirm-padding text-modal-foreground shadow-lg backdrop:bg-modal-backdrop/(--modal-backdrop-opacity) [&:not([open])]:hidden",
  confirm_text: "font-modal text-confirm noto-confirm-text",
  confirm_actions: "mt-confirm-gap flex justify-end gap-confirm-gap",
  confirm_button: "rounded-icon-button px-confirm-button-x py-confirm-button-y font-modal text-confirm-button noto-confirm-button transition-colors focus-visible:outline-2 focus-visible:outline-ring",
  confirm_yes: "bg-icon-button text-icon-button-foreground hover:bg-icon-button-hover hover:text-icon-button-hover-foreground",
  confirm_no: "bg-accent text-accent-foreground hover:bg-accent/50",
};

type AddUnitModalProps = {
  open: boolean;
  on_discard: () => void;
  on_submit: (unit: Omit<Unit, "id">) => void;
};

export default function AddUnitModal({ open, on_discard, on_submit }: AddUnitModalProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const confirm_ref = useRef<HTMLDialogElement>(null);
  const [confirming, set_confirming] = useState(false);
  const [form_key, set_form_key] = useState(0);
  const title_id = useId();
  const confirm_id = useId();

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const confirm = confirm_ref.current;
    if (!confirm) return;
    if (confirming && !confirm.open) confirm.showModal();
    if (!confirming && confirm.open) confirm.close();
  }, [confirming]);

  const discard = () => {
    set_confirming(false);
    on_discard();
  };

  return (
    <dialog
      ref={dialog_ref}
      className={styles.dialog}
      aria-labelledby={title_id}

      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        set_confirming(true);
      }}
      
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        set_confirming(false);
        set_form_key((key) => key + 1);
        on_discard();
      }}
    >
      <div className={styles.header}>
        <h2 id={title_id} className={styles.title}>
          Add One Unit Manually
        </h2>
        <button
          type="button"
          className={styles.close_button}
          onClick={() => set_confirming(true)}
          aria-label="Close"
          title="Close"
        >
          <FontAwesomeIcon icon={faXmark} className={styles.close_icon} />
        </button>
      </div>

      <AddUnitForm key={form_key} on_submit={on_submit} />

      <dialog
        ref={confirm_ref}
        className={styles.confirm}
        aria-labelledby={confirm_id}

        onCancel={(event) => {
          event.preventDefault();
          set_confirming(false);
        }}
        onClose={() => set_confirming(false)}
      >
        <p id={confirm_id} className={styles.confirm_text}>
          Would you like to discard all changes?
        </p>
        <div className={styles.confirm_actions}>
          <button
            type="button"
            className={`${styles.confirm_button} ${styles.confirm_yes}`}
            onClick={discard}
          >
            Yes
          </button>
          <button
            type="button"
            className={`${styles.confirm_button} ${styles.confirm_no}`}
            onClick={() => set_confirming(false)}
            autoFocus
          >
            No
          </button>
        </div>
      </dialog>
    </dialog>
  );
}
