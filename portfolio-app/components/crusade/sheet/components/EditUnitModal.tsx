"use client";

import Modal from "@/components/general/Modal";
import type { Unit } from "@/components/crusade/sheet/lib/data";
import { modal_styles } from "@/components/crusade/sheet/lib/styles";

type EditUnitModalProps = {
  open: boolean;
  unit: Unit | undefined;
  on_close: () => void;
};

export default function EditUnitModal({ open, unit, on_close }: EditUnitModalProps) {
  return (
    <Modal
      open={open && unit !== undefined}
      title={`Edit ${unit?.name ?? "Unit"}`}
      size="form"
      on_request_close={on_close}
      on_closed={on_close}
    >
      <div className={modal_styles.body} />
    </Modal>
  );
}
