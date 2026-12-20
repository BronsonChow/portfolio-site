"use client";

import { useId, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faCaretUp, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { is_weapon, type Note, type Unit } from "@/components/crusade/sheet/lib/data";
import PersonalNotes from "@/components/crusade/sheet/components/PersonalNotes";
import SectionToggle from "@/components/crusade/sheet/components/SectionToggle";
import Wargear, { weapon_groups } from "@/components/crusade/sheet/components/Wargear";
import { styles } from "@/components/crusade/sheet/lib/styles";

const first_heading = `${styles.details_heading} ${styles.section_start}`;

export default function UnitDetails({ unit }: { unit: Unit }) {
  const [hidden_open, set_hidden_open] = useState(false);
  const hidden_id = useId();
  const wargear = unit.wargear ?? [];
  const weapons = wargear.filter(is_weapon);
  const notes = wargear.filter((entry): entry is Note => !is_weapon(entry));
  const core = unit.abilities?.core ?? [];
  const faction = unit.abilities?.faction ?? null;
  const unit_abilities = unit.abilities?.unit ?? [];
  const det_abilities = unit.det_abilities ?? [];
  const leader = unit.leader ?? [];

  const hidden_keys = unit.hidden_sections ?? [];
  const is_hidden = (key: string) => hidden_keys.includes(key);
  const sections: { key: string; title: string; content: ReactNode; unit_only?: boolean }[] = [];

  for (const group of weapon_groups) {
    const rows = weapons
      .filter(group.includes)
      .map((weapon, i) => ({ key: `${group.key}:${i}`, title: `${weapon.name} (${group.type})`, weapon }));
    if (rows.length === 0) continue;
    const shown_rows = rows.filter((row) => !is_hidden(row.key));
    if (shown_rows.length > 0 || is_hidden(group.key)) {
      sections.push({
        key: group.key,
        title: `${group.heading}s`,
        content: <Wargear unit={unit} group={group} rows={shown_rows} />,
      });
    }
    if (is_hidden(group.key)) continue;
    for (const { key, title } of rows) {
      if (is_hidden(key)) sections.push({ key, title, content: null, unit_only: true });
    }
  }

  if (notes.length > 0) {
    sections.push({
      key: "wargear_notes",
      title: "Wargear Notes",
      content: notes.map((note, i) => (
        <p key={i} className={`${styles.details_text} ${i === 0 ? styles.section_start : ""}`}>{note.desc}</p>
      )),
    });
  }

  const wargear_options = unit.wargear_options ?? [];
  if (wargear_options.length > 0) {
    sections.push({
      key: "wargear_options",
      title: "Wargear Options",
      content: (
        <>
          <h4 className={first_heading}>Wargear Options</h4>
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
      title: "Abilities",
      content: (
        <>
          <h4 className={first_heading}>Abilities</h4>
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
      title: "Detachment Abilities",
      content: (
        <>
          <h4 className={first_heading}>Detachment Abilities</h4>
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
      title: "Unit Composition",
      content: (
        <>
          <h4 className={first_heading}>Unit Composition</h4>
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
      title: "Leader & Orders",
      content: (
        <div className={styles.split}>
          <div>
            <h4 className={first_heading}>Leader: can lead</h4>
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
      title: "Keywords",
      content: (
        <>
          <h4 className={first_heading}>Keywords</h4>
          <p className={styles.details_body}>{unit.keywords.join(", ")}</p>
        </>
      ),
    });
  }

  sections.push({ key: "notes", title: "Personal Notes", content: <PersonalNotes unit={unit} /> });

  const shown = sections.filter((s) => !is_hidden(s.key));
  const hidden = sections.filter((s) => is_hidden(s.key));

  return (
    <>
      {shown.map((s) => (
        <div key={s.key} className={styles.section}>
          <SectionToggle
            unit_id={unit.id}
            section={s.key}
            title={s.title}
            hide
            className={`${styles.hide_button} ${styles.section_hide}`}
          >
            <FontAwesomeIcon icon={faEyeSlash} className={styles.hide_icon} />
          </SectionToggle>
          {s.content}
        </div>
      ))}

      {hidden.length > 0 && (
        <div className={styles.section}>
          <h4 className={styles.details_heading}>
            <button
              type="button"
              className={styles.hidden_toggle}
              onClick={() => set_hidden_open(!hidden_open)}
              aria-expanded={hidden_open}
              aria-controls={hidden_id}
            >
              Hidden Details
              <FontAwesomeIcon icon={hidden_open ? faCaretUp : faCaretDown} />
            </button>
          </h4>
          <div id={hidden_id} className={styles.unhide_buttons} hidden={!hidden_open}>
            {hidden.map((s) => (
              <SectionToggle
                key={s.key}
                unit_id={unit.id}
                section={s.key}
                title={s.title}
                hide={false}
                unit_only={s.unit_only}
                className={styles.unhide_button}
              >
                <FontAwesomeIcon icon={faEye} />
                {s.title}
              </SectionToggle>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
