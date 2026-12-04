"use client";

import { useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook } from "@fortawesome/free-solid-svg-icons";
import type { Unit } from "@/data/crusade";
import UnitDetails from "@/components/UnitDetails";
import { stat_columns, styles } from "@/components/crusade-sheet-styles";

function format_stats(unit: Unit) {
  return [
    `${unit.movement}"`,
    `${unit.toughness}`,
    `${unit.save}+`,
    unit.save_invul === null ? "-" : `${unit.save_invul}+`,
    `${unit.wounds}`,
  ];
}

export default function UnitRow({ unit }: { unit: Unit }) {
  const [open, set_open] = useState(false);
  const details_id = useId();

  return (
    <li>
      <div className={styles.row}>
        <h3 className={`${styles.name} ${styles.unit_name}`}>{unit.name}</h3>
        <button
          type="button"
          className={styles.toggle}
          onClick={() => set_open(!open)}
          aria-expanded={open}
          aria-controls={details_id}
          aria-label={`${open ? "Hide" : "Show"} details for ${unit.name}`}
        >
          <FontAwesomeIcon icon={faBook} className={styles.toggle_icon} />
        </button>
        {format_stats(unit).map((value, i) => (
          <span key={stat_columns[i].label} className={`${styles.stat} ${styles.stat_cell} ${styles.stat_value}`}>
            {value}
          </span>
        ))}
      </div>

      <div
        id={details_id}
        className={`${styles.details} ${open ? styles.details_open : styles.details_closed}`}
        inert={!open}
      >
        <div className={styles.details_inner}>
          <UnitDetails unit={unit} />
        </div>
      </div>
    </li>
  );
}
