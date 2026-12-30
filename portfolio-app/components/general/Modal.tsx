"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

const dialog_base = "noto-modal m-auto flex flex-col overflow-hidden rounded-modal modal-border bg-modal text-modal-foreground shadow-lg backdrop:bg-modal-backdrop/(--modal-backdrop-opacity) [&:not([open])]:hidden";

const size_styles = {
  form: "h-modal-height max-h-modal-max-height w-modal-width-mobile max-w-modal-width",
  search: "h-search-unit-modal-height max-h-search-unit-modal-max-height w-search-unit-modal-width-mobile max-w-search-unit-modal-width",
  login: "max-h-modal-max-height w-login-modal-width-mobile max-w-login-modal-width",
};

export type ModalSize = keyof typeof size_styles;

const styles = {
  header: "flex shrink-0 items-center modal-header-border bg-modal-header",
  title: "min-w-0 flex-1 truncate px-modal-padding font-modal text-modal-title text-modal-header-foreground noto-modal-title",
  close_button: "inline-flex size-modal-close shrink-0 items-center justify-center rounded-modal-close bg-icon-button text-icon-button-foreground transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  close_icon: "size-modal-close-icon",
};

type ModalProps = {
  open: boolean;
  title: ReactNode;
  size: ModalSize;

  on_request_close: () => void;
  on_closed: () => void;

  children: ReactNode;
};

export default function Modal({ open, title, size, on_request_close, on_closed, children }: ModalProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const title_id = useId();

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialog_ref}
      className={`${dialog_base} ${size_styles[size]}`}
      aria-labelledby={title_id}

      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        on_request_close();
      }}
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        on_closed();
      }}
    >
      <div className={styles.header}>
        <h2 id={title_id} className={styles.title}>
          {title}
        </h2>
        <button
          type="button"
          className={styles.close_button}
          onClick={on_request_close}
          aria-label="Close"
          title="Close"
        >
          <FontAwesomeIcon icon={faXmark} className={styles.close_icon} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
