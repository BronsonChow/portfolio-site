"use client";

import Modal from "@/components/general/Modal";
import { modal_styles } from "@/components/crusade/lab-5/lib/styles";

type ToggleOptionsModalProps = {
  open: boolean;
  on_close: () => void;
};

export default function ToggleOptionsModal({ open, on_close }: ToggleOptionsModalProps) {
  return (
    <Modal open={open} title="Advanced Toggle Options" size="form" on_request_close={on_close} on_closed={on_close}>
      <div className={modal_styles.body}></div>
    </Modal>
  );
}
