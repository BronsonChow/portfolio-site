"use client";

import type { Unit } from "@/components/crusade/sheet/lib/data";
import UnitRow from "@/components/crusade/sheet/components/UnitRow";
import ArmyOverview from "@/components/crusade/sheet/components/ArmyOverview";
import { stat_columns, styles } from "@/components/crusade/sheet/lib/styles";

type CrusadeSheetProps = {
  units: Unit[];
  hidden_ids?: ReadonlySet<number>;
  delete_mode?: boolean;
  selected_ids?: ReadonlySet<number>;
  on_toggle_select?: (id: number) => void;
};

export default function CrusadeSheet({ units, hidden_ids, delete_mode = false, selected_ids, on_toggle_select }: CrusadeSheetProps) {
  const shown = hidden_ids ? units.filter((unit) => !hidden_ids.has(unit.id)) : units;

  return (
    <>
      <section className={styles.hero}>
        <h1 className={styles.hero_title}>Warhammer 40,000 Crusade Sheet</h1>
        <h2 className={styles.hero_subtitle}>10th Edition</h2>
        <p className={styles.hero_paragraph}>
          The purpose of this site is to <em>hopefully</em> reduce the billions of open tabs of Wahapedia.
        </p>
      </section>

      <ArmyOverview units={units} shown={shown} />

      <section className={styles.army_sheet} aria-labelledby="army-heading">
        <h2 id="army-heading" className={styles.sheet_heading}>Local Army Datasheet</h2>

        <div className={styles.header_row}>
          <span className={`${styles.name} ${styles.name_title}`}>Name</span>
          <span className={styles.toggle_spacer} />
          {stat_columns.map((col) => (
            <abbr key={col.label} title={col.title} className={`${styles.stat} ${styles.abbr}`}>
              {col.label}
            </abbr>
          ))}
          {delete_mode && <span className={styles.delete_spacer} />}
        </div>

        {shown.length === 0 ? (
          <p className={styles.empty}>
            {units.length === 0 ? "Add units to your army so they appear here." : "All units are hidden."}
          </p>
        ) : (
          <ul>
            {shown.map((unit) => (
              <UnitRow
                key={unit.id}
                unit={unit}
                delete_mode={delete_mode}
                selected={selected_ids?.has(unit.id) ?? false}
                on_toggle_select={() => on_toggle_select?.(unit.id)}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
