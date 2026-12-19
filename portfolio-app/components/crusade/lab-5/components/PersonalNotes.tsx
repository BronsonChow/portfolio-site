"use client";

import { useId } from "react";
import type { Unit } from "@/components/crusade/lab-5/lib/data";
import { useUnitNotes } from "@/components/crusade/lab-5/hooks/use-unit-notes";
import { styles } from "@/components/crusade/lab-5/lib/styles";

export default function PersonalNotes({ unit }: { unit: Unit }) {
  const [notes, set_notes] = useUnitNotes(unit.id, unit.notes);
  const notes_id = useId();

  return (
    <>
      <h4 className={`${styles.details_heading} ${styles.section_start}`}>
        <label htmlFor={notes_id}>Personal Notes</label>
      </h4>
      <div className={styles.notes_wrap}>
        <textarea
          id={notes_id}
          className={styles.notes_box}
          value={notes}
          onChange={(e) => set_notes(e.target.value)}
          placeholder={`Notes for ${unit.name}...`}
        />
      </div>
    </>
  );
}
