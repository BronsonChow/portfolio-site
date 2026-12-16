"use client";

import Modal from "@/components/general/Modal";

const styles = {
  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
};

type ShrimpScrapbookModalProps = {
  open: boolean;
  on_close: () => void;
};

export default function ShrimpScrapbookModal({ open, on_close }: ShrimpScrapbookModalProps) {
  return (
    <Modal open={open} title="Shrimp Scrapbook" size="form" on_request_close={on_close} on_closed={on_close}>
      <div className={styles.body} />
    </Modal>
  );
}
