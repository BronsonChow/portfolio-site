"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import AddUnitForm from "@/components/crusade/lab-3/AddUnitForm";
import ConfirmDialog from "@/components/general/ConfirmDialog";
import type { Unit } from "@/components/crusade/lab-3/data";

const styles = {
  dialog: "noto-modal m-auto flex h-modal-height max-h-modal-max-height w-modal-width-mobile max-w-modal-width flex-col overflow-hidden rounded-modal border-modal bg-modal text-modal-foreground shadow-lg backdrop:bg-modal-backdrop/(--modal-backdrop-opacity) [&:not([open])]:hidden",
  header: "flex shrink-0 items-center border-modal-header bg-modal-header",
  title: "min-w-0 flex-1 truncate px-modal-padding font-modal text-modal-title text-modal-header-foreground noto-modal-title",
  close_button: "inline-flex size-modal-close shrink-0 items-center justify-center rounded-modal-close bg-icon-button text-icon-button-foreground transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  close_icon: "size-modal-close-icon",
};

type AddUnitModalProps = {
  open: boolean;
  on_discard: () => void;
  on_submit: (unit: Omit<Unit, "id">) => void;
};

export default function AddUnitModal({ open, on_discard, on_submit }: AddUnitModalProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const [confirming, set_confirming] = useState(false);
  const [form_key, set_form_key] = useState(0);
  const title_id = useId();

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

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

      <ConfirmDialog
        open={confirming}
        message="Would you like to discard all changes?"
        on_confirm={discard}
        on_cancel={() => set_confirming(false)}
      />
    </dialog>
  );
}
