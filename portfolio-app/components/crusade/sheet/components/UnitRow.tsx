"use client";

import { useId, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faSquareMinus } from "@fortawesome/free-solid-svg-icons";
import { renamed_from, type Unit } from "@/components/crusade/sheet/lib/data";
import UnitDetails from "@/components/crusade/sheet/components/UnitDetails";
import SupplyPicker from "@/components/crusade/sheet/components/SupplyPicker";
import { stat_columns, styles } from "@/components/crusade/sheet/lib/styles";

function format_stats(unit: Unit) {
  return [
    `${unit.movement}"`,
    `${unit.toughness}`,
    `${unit.save}+`,
    unit.save_invul === null ? "-" : `${unit.save_invul}+`,
    `${unit.wounds}`,
  ];
}

type UnitRowProps = {
  unit: Unit;
  delete_mode?: boolean;
  selected?: boolean;
  on_toggle_select?: () => void;
};

export default function UnitRow({ unit, delete_mode = false, selected = false, on_toggle_select }: UnitRowProps) {
  const [open, set_open] = useState(false);
  const details_id = useId();

  const row_class = [
    styles.row,
    styles.unit_row,
    delete_mode ? styles.row_selectable : "",
    delete_mode && selected ? styles.row_selected : "",
  ].join(" ");

  return (
    <li className={styles.unit_item}>
      <div className={row_class} onClick={delete_mode ? on_toggle_select : undefined}>
        <h3 className={`${styles.name} ${styles.unit_name} ${styles.unit_name_color}`} title={renamed_from(unit)}>
          {unit.name}
        </h3>
        <button
          type="button"
          className={styles.toggle}
          onClick={(e) => {
            e.stopPropagation();
            set_open(!open);
          }}
          aria-expanded={open}
          aria-controls={details_id}
          aria-label={`${open ? "Hide" : "Show"} details for ${unit.name}`}
        >
          <FontAwesomeIcon icon={faBook} className={styles.toggle_icon} />
        </button>
        {format_stats(unit).map((value, i) => (
          <span key={stat_columns[i].label} className={`${styles.stat} ${styles.stat_cell} ${styles.stat_value} ${styles.unit_stat_color}`}>
            {value}
          </span>
        ))}
        {delete_mode && (
          <button
            type="button"
            className={styles.delete_toggle}
            onClick={(e) => {
              e.stopPropagation();
              on_toggle_select?.();
            }}
            aria-pressed={selected}
            aria-label={`Select ${unit.name} for deletion`}
          >
            <FontAwesomeIcon icon={faSquareMinus} className={styles.delete_icon} />
          </button>
        )}
        <SupplyPicker unit={unit} />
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
