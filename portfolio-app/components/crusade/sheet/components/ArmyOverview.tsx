"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown } from "@fortawesome/free-solid-svg-icons";
import { create_local_store } from "@/lib/local-store";
import { overview_styles as styles } from "@/components/crusade/sheet/lib/styles";

const open_store = create_local_store("crusade-overview-open", true, (data) => data !== false);

export default function ArmyOverview() {
  const open = useSyncExternalStore(open_store.subscribe, open_store.read, () => true);
  const [ready, set_ready] = useState(false);
  const motion = (classes: string) => (ready ? classes : "");

  useEffect(() => {
    const frame = requestAnimationFrame(() => set_ready(true));
    return () => cancelAnimationFrame(frame);
  }, []);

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
          <FontAwesomeIcon icon={faCaretDown} className={`${styles.caret} ${motion(styles.caret_motion)} ${open ? styles.caret_open : ""}`} />
        </button>
      </h2>
      <div id="overview-body" className={`${styles.fold} ${motion(styles.fold_motion)} ${open ? styles.fold_open : styles.fold_closed}`} inert={!open}>
        <div className={styles.fold_inner}>
          <div className={styles.body} />
        </div>
      </div>
    </section>
  );
}
