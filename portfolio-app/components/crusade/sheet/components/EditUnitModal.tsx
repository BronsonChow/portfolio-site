"use client";

import { useId, useRef, useState, type SubmitEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import Modal from "@/components/general/Modal";
import { base_name, renamed_from, type Unit } from "@/components/crusade/sheet/lib/data";
import { update_unit } from "@/components/crusade/sheet/hooks/use-custom-units";
import { modal_styles, edit_unit_modal_styles as styles } from "@/components/crusade/sheet/lib/styles";

function modal_title(unit: Unit | undefined) {
  if (!unit) return "Edit Unit";
  const original = renamed_from(unit);
  return original ? (
    <>
      {unit.name} <span className={styles.original_name}>({original})</span>
    </>
  ) : (
    `Edit ${unit.name}`
  );
}

type EditUnitModalProps = {
  open: boolean;
  unit: Unit | undefined;
  on_close: () => void;
};

export default function EditUnitModal({ open, unit, on_close }: EditUnitModalProps) {
  const [form_key, set_form_key] = useState(0);
  const name_id = useId();
  const name_ref = useRef<HTMLInputElement>(null);
  const original = renamed_from(unit);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!unit) return;
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (name && name !== unit.name) {
      update_unit(unit.id, { name, original_name: unit.original_name ?? base_name(unit.name) });
    }
    on_close();
  };

  return (
    <Modal
      open={open && unit !== undefined}
      title={modal_title(unit)}
      size="form"
      on_request_close={on_close}
      on_closed={() => {
        set_form_key((key) => key + 1);
        on_close();
      }}
    >
      <form key={form_key} className={styles.form} onSubmit={submit}>
        <ul className={`${modal_styles.body} ${styles.list}`}>
          <li className={styles.row}>
            <label htmlFor={name_id} className={styles.label}>Rename :</label>
            <input id={name_id} ref={name_ref} name="name" placeholder={unit?.name} className={styles.input} />
            <button
              type="button"
              className={styles.reset}
              onClick={() => {
                if (name_ref.current && original) name_ref.current.value = original;
              }}
              disabled={!original}
              title={original ? `Reset to ${original}` : "Not renamed"}
            >
              <FontAwesomeIcon icon={faRotateLeft} />
              Reset
            </button>
          </li>
        </ul>

        <div className={modal_styles.footer}>
          <button type="submit" className={modal_styles.submit}>
            Save
          </button>
        </div>
      </form>
    </Modal>
  );
}
