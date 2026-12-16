"use client";

import { useState } from "react";
import AddUnitForm from "@/components/crusade/lab-5/components/AddUnitForm";
import ConfirmDialog from "@/components/general/ConfirmDialog";
import Modal from "@/components/general/Modal";
import type { Unit } from "@/components/crusade/lab-5/lib/data";

type AddUnitModalProps = {
  open: boolean;
  on_discard: () => void;
  on_submit: (unit: Omit<Unit, "id">) => void;
};

export default function AddUnitModal({ open, on_discard, on_submit }: AddUnitModalProps) {
  const [confirming, set_confirming] = useState(false);
  const [form_key, set_form_key] = useState(0);

  const discard = () => {
    set_confirming(false);
    on_discard();
  };

  return (
    <Modal
      open={open}
      title="Add One Unit Manually"
      size="form"
      on_request_close={() => set_confirming(true)}
      on_closed={() => {
        set_confirming(false);
        set_form_key((key) => key + 1);
        on_discard();
      }}
    >
      <AddUnitForm key={form_key} on_submit={on_submit} />

      <ConfirmDialog
        open={confirming}
        message="Would you like to discard all changes?"
        on_confirm={discard}
        on_cancel={() => set_confirming(false)}
      />
    </Modal>
  );
}
