import type { ReactNode } from "react";
import { is_weapon, type Note, type Unit } from "@/components/crusade/lab-5/lib/data";
import PersonalNotes from "@/components/crusade/lab-5/components/PersonalNotes";
import Wargear from "@/components/crusade/lab-5/components/Wargear";
import { styles } from "@/components/crusade/lab-5/lib/styles";

export default function UnitDetails({ unit }: { unit: Unit }) {
  const wargear = unit.wargear ?? [];
  const weapons = wargear.filter(is_weapon);
  const notes = wargear.filter((entry): entry is Note => !is_weapon(entry));
  const core = unit.abilities?.core ?? [];
  const faction = unit.abilities?.faction ?? null;
  const unit_abilities = unit.abilities?.unit ?? [];
  const det_abilities = unit.det_abilities ?? [];
  const leader = unit.leader ?? [];

  const sections: { key: string; content: ReactNode }[] = [];

  if (wargear.length > 0) {
    sections.push({ key: "wargear", content: <Wargear unit={unit} weapons={weapons} notes={notes} /> });
  }

  const wargear_options = unit.wargear_options ?? [];
  if (wargear_options.length > 0) {
    sections.push({
      key: "wargear_options",
      content: (
        <>
          <h4 className={styles.details_heading}>Wargear Options</h4>
          <ul className={styles.details_list}>
            {wargear_options.map((option, i) => (
              <li key={`${i}-${option}`} className={styles.ability_item}>{option}</li>
            ))}
          </ul>
        </>
      ),
    });
  }

  if (core.length > 0 || faction || unit_abilities.length > 0) {
    sections.push({
      key: "abilities",
      content: (
        <>
          <h4 className={styles.details_heading}>Abilities</h4>
          <ul className={styles.details_list}>
            {core.length > 0 && (
              <li><span className={styles.ability_label}>Core:</span> {core.join(", ")}</li>
            )}
            {faction && (
              <li><span className={styles.ability_label}>Faction:</span> {faction}</li>
            )}
            {unit_abilities.map((a) => (
              <li key={a.name} className={styles.ability_item}><span className={styles.ability_label}>{a.name}:</span> {a.desc}</li>
            ))}
          </ul>
        </>
      ),
    });
  }

  if (det_abilities.length > 0) {
    sections.push({
      key: "det_abilities",
      content: (
        <>
          <h4 className={styles.details_heading}>Detachment Abilities</h4>
          <ul className={styles.details_list}>
            {det_abilities.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </>
      ),
    });
  }

  const composition_desc = unit.composition_desc ?? [];
  if (unit.composition.length > 0 || composition_desc.length > 0) {
    sections.push({
      key: "composition",
      content: (
        <>
          <h4 className={styles.details_heading}>Unit Composition</h4>
          <ul className={styles.details_list}>
            {composition_desc.map((line, i) => (
              <li key={`${i}-${line}`}>{line}</li>
            ))}
            {unit.composition.map((c, i) => (
              <li key={i}>
                {c.desc ?? `${c.models} ${c.models === 1 ? "model" : "models"}`} = {c.add_on && "+"}
                {c.supply_limit} supply limit
              </li>
            ))}
          </ul>
        </>
      ),
    });
  }

  const orders = unit.orders ?? 0;
  if (leader.length > 0 || orders > 0 || unit.orders_desc) {
    sections.push({
      key: "leader",
      content: (
        <div className={styles.split}>
          <div>
            <h4 className={styles.details_heading}>Leader: can lead</h4>
            {leader.length > 0 ? (
              <ul className={styles.details_list}>
                {leader.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            ) : (
              <p className={styles.details_body}>None</p>
            )}
          </div>
          <div className={styles.split_right}>
            <h4 className={styles.details_heading}>Orders</h4>
            <p className={`${styles.details_body} ${styles.ability_item}`}>
              {unit.orders_desc ??
                (orders > 0
                  ? `This officer can issue ${orders} ${orders === 1 ? "order" : "orders"} to regiment units.`
                  : "None")}
            </p>
          </div>
        </div>
      ),
    });
  }

  if (unit.keywords.length > 0) {
    sections.push({
      key: "keywords",
      content: (
        <>
          <h4 className={styles.details_heading}>Keywords</h4>
          <p className={styles.details_body}>{unit.keywords.join(", ")}</p>
        </>
      ),
    });
  }

  sections.push({ key: "notes", content: <PersonalNotes unit={unit} /> });

  return sections.map((s, i) => (
    <div key={s.key} className={i > 0 ? styles.section_divider : undefined}>
      {s.content}
    </div>
  ));
}
