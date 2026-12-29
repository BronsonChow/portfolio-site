"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Caret from "@/components/general/Caret";
import { create_local_store } from "@/lib/local-store";
import { unit_supply, type Unit } from "@/components/crusade/sheet/lib/data";
import { ARMY_NOTES_ID, useUnitNotes } from "@/components/crusade/sheet/hooks/use-unit-notes";
import { overview_styles as styles } from "@/components/crusade/sheet/lib/styles";

const open_store = create_local_store("crusade-overview-open", true, (data) => data !== false);

export default function ArmyOverview({ units, shown }: { units: Unit[]; shown: Unit[] }) {
  const open = useSyncExternalStore(open_store.subscribe, open_store.read, () => true);
  const [ready, set_ready] = useState(false);
  const [notes, set_notes] = useUnitNotes(ARMY_NOTES_ID);
  const motion = (classes: string) => (ready ? classes : "");

  useEffect(() => {
    const frame = requestAnimationFrame(() => set_ready(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const total = (list: Unit[]) => list.reduce((sum, unit) => sum + unit_supply(unit), 0);

  return (
    <section className={styles.overview} aria-labelledby="overview-heading">
      <h2 id="overview-heading" className={styles.heading}>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => open_store.write(!open)}
          aria-expanded={open}
          aria-controls="overview-body"
        >
          Army Overview
          <Caret size="size-overview-caret" animate={ready} />
        </button>
      </h2>
      <div id="overview-body" className={`${styles.fold} ${motion(styles.fold_motion)} ${open ? styles.fold_open : styles.fold_closed}`} inert={!open}>
        <div className={styles.fold_inner}>
          <div className={styles.body}>
            <p className={styles.label}>
              Current Army Supply Point Total : <span className={styles.value}>{total(shown)}</span>
            </p>
            <p className={styles.label}>
              Whole Army Supply Point Total : <span className={styles.value}>{total(units)}</span>
            </p>
            <textarea
              className={styles.notes_box}
              aria-label="Army personal notes"
              value={notes}
              onChange={(e) => set_notes(e.target.value)}
              placeholder="Notes for the army..."
            />
          </div>
        </div>
      </div>
    </section>
  );
}
