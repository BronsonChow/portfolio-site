"use client";

import { useEffect, useId, useRef, type SubmitEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { modal_styles, search_unit_modal_styles } from "@/components/crusade/lab-3/styles";

const styles = { ...modal_styles, ...search_unit_modal_styles };

type SearchUnitModalProps = {
  open: boolean;
  on_close: () => void;
  on_submit: () => void;
};

export default function SearchUnitModal({ open, on_close, on_submit }: SearchUnitModalProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const form_ref = useRef<HTMLFormElement>(null);
  const title_id = useId();

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    on_submit();
  };

  return (
    <dialog
      ref={dialog_ref}
      className={styles.dialog}
      aria-labelledby={title_id}
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        form_ref.current?.reset();
        on_close();
      }}
    >
      <div className={styles.header}>
        <h2 id={title_id} className={styles.title}>
          Search And Add
        </h2>
        <button
          type="button"
          className={styles.close_button}
          onClick={on_close}
          aria-label="Close"
          title="Close"
        >
          <FontAwesomeIcon icon={faXmark} className={styles.close_icon} />
        </button>
      </div>

      <form ref={form_ref} className={styles.form} onSubmit={submit}>
        <div className={styles.body}>
          <input
            type="search"
            name="query"
            aria-label="Search units"
            placeholder="Search units..."
            autoComplete="off"
            autoFocus
            className={styles.input}
          />
        </div>

        <div className={styles.footer}>
          <button type="submit" className={styles.submit}>
            Submit
          </button>
        </div>
      </form>
    </dialog>
  );
}
