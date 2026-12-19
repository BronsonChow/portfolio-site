"use client";

import { useId, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faCaretUp, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { is_weapon, type Note, type Unit } from "@/components/crusade/lab-5/lib/data";
import PersonalNotes from "@/components/crusade/lab-5/components/PersonalNotes";
import Wargear, { weapon_groups } from "@/components/crusade/lab-5/components/Wargear";
import { set_section_hidden } from "@/components/crusade/lab-5/hooks/use-custom-units";
import { useHideScope } from "@/components/crusade/lab-5/hooks/use-hide-scope";
import { styles } from "@/components/crusade/lab-5/lib/styles";

const first_heading = `${styles.details_heading} ${styles.section_start}`;

export default function UnitDetails({ unit }: { unit: Unit }) {
  const [hide_scope] = useHideScope();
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

  const sections: { key: string; title: string; content: ReactNode }[] = [];

  for (const group of weapon_groups) {
    const group_weapons = weapons.filter(group.includes);
    if (group_weapons.length === 0) continue;
    sections.push({
      key: group.key,
      title: `${group.heading}s`,
      content: <Wargear unit={unit} group={group} weapons={group_weapons} />,
    });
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

  const hidden_keys = unit.hidden_sections ?? [];
  const shown = sections.filter((s) => !hidden_keys.includes(s.key));
  const hidden = sections.filter((s) => hidden_keys.includes(s.key));
  const for_army = hide_scope === "army";
  const on_units = for_army ? " on all units" : "";
  const set_hidden = (key: string, hide: boolean) => set_section_hidden(key, hide, for_army ? undefined : unit.id);

  return (
    <>
      {shown.map((s) => (
        <div key={s.key} className={styles.section}>
          <button
            type="button"
            className={styles.hide_button}
            onClick={() => set_hidden(s.key, true)}
            aria-label={`Hide ${s.title}${on_units}`}
            title={`Hide ${s.title}${on_units}`}
          >
            <FontAwesomeIcon icon={faEyeSlash} className={styles.hide_icon} />
          </button>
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
              <button
                key={s.key}
                type="button"
                className={styles.unhide_button}
                onClick={() => set_hidden(s.key, false)}
                title={`Show ${s.title}${on_units}`}
              >
                <FontAwesomeIcon icon={faEye} />
                {s.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
