"use client";

import { useId, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBook,
  faSquarePlus
} from "@fortawesome/free-solid-svg-icons";
import { is_weapon, type Note, type Unit, type Weapon } from "@/data/crusade";
import { useUnitNotes } from "@/hooks/use-unit-notes";

const styles = {
  // hero
  hero: "noto-hero my-sheet-gutter w-full bg-background/(--hero-opacity) py-sheet-gutter text-center",
  hero_title: "px-content-inset font-hero-title text-hero-title leading-tight noto-hero-title tracking-tight",
  hero_subtitle: "px-content-inset font-hero-subtitle text-hero-subtitle leading-tight noto-hero-subtitle tracking-tight",
  hero_paragraph:
    "mt-hero-paragraph-gap w-full bg-accent/(--hero-paragraph-opacity) px-content-inset font-hero-paragraph text-hero-paragraph noto-hero-paragraph",

  // card container
  sheet: "noto-sheet mx-auto mb-sheet-gutter w-sheet-width-mobile max-w-sheet-width border-sheet bg-navbar",
  sheet_heading: "p-cell-padding font-sheet-heading text-sheet-heading noto-sheet-heading",
  empty: "border-cell-t p-cell-padding text-muted-foreground",

  // rows (header + units share the same columns)
  // top divider only: the sheet's own border covers the outer edges
  row: "flex border-cell-t",
  header_row: "flex bg-accent noto-table-header",
  // column sizes come from --spacing-name-column / -toggle-column / -stat-column in layout.css
  name: "min-w-0 grow basis-name-column p-cell-padding font-unit-name text-unit-name [overflow-wrap:anywhere]",
  toggle_spacer: "w-toggle-column shrink-0",
  toggle:
    "flex w-toggle-column shrink-0 cursor-pointer items-center justify-center p-cell-padding transition-colors hover:text-icon-button focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-icon-button",
  toggle_icon: "size-toggle-book",
  // flex + items-center: the value sits in the middle of the row, even when the name wraps to 2 lines
  stat: "flex min-w-0 grow-0 shrink basis-stat-column items-center justify-center text-center font-stat text-stat [overflow-wrap:anywhere]",
  // the left border takes space inside the cell, so the same space on the right keeps the value centred
  // (and lined up with the header labels, which have no border)
  stat_cell: "border-cell-l pr-(--cell-border-width)",
  // unit rows only, so the header row keeps noto-table-header
  unit_name: "noto-unit-name",
  stat_value: "noto-stat",

  // expanding details panel
  // open/close animation + divider timing live in borders.css (details-panel-*)
  details: "grid",
  details_open: "details-panel-open",
  details_closed: "details-panel-closed",
  // colours: --details-* in globals.css; type: --text-details* / --text-weapon-* in typography.css
  details_inner: "noto-details min-h-0 overflow-hidden bg-details-background text-details-foreground",
  details_text: "p-details-padding font-details text-details noto-details-text",
  section_divider: "border-cell-t",
  details_heading: "px-details-padding pt-details-padding font-details-heading text-details-heading noto-details-heading",
  details_list: "list-disc px-details-padding pb-details-padding pl-8 font-details text-details noto-details-text",
  // plain paragraph under a heading (the heading already has the top padding)
  details_body: "px-details-padding pb-details-padding font-details text-details noto-details-text",
  // "Core:", "Faction:" and unit ability names in front of their text
  label: "noto-details-label",
  // leader section: "can lead" on the left, Orders on the right
  split: "grid grid-cols-2",
  split_right: "border-cell-l",
  // personal notes text box: colours in globals.css, border in borders.css, size/weight in typography.css
  notes_wrap: "px-details-padding pb-details-padding",
  notes_box:
    "block min-h-notes-box w-full resize-y rounded-notes border-notes bg-notes-background p-cell-padding font-notes text-notes text-notes-foreground noto-notes focus-visible:outline-2 focus-visible:outline-ring",

  // wargear table inside the details panel (flush with the panel edges)
  table_wrap: "overflow-x-auto",
  // column widths come from --spacing-weapon-*-column in layout.css
  table: "w-full min-w-weapon-table-min table-fixed border-collapse",
  th: "bg-accent p-cell-padding text-center font-weapon-header text-weapon-header noto-weapon-header",
  th_name: "bg-accent p-cell-padding text-left font-weapon-header text-weapon-header noto-weapon-header",
  td: "border-cell-t border-cell-l p-cell-padding text-center font-weapon-stat text-weapon-stat noto-weapon-stat",
  td_name: "border-cell-t p-cell-padding text-left font-weapon-name text-weapon-name noto-weapon-name",
  weapon_abilities: "font-weapon-abilities text-weapon-abilities noto-weapon-abilities text-details-muted-foreground",
};

// width classes are written out in full so Tailwind can find them
const weapon_columns = [
  { label: "Range", title: "Range", width: "w-weapon-range-column" },
  { label: "A", title: "Attacks", width: "w-weapon-a-column" },
  { label: "BS/WS", title: "Ballistic / Weapon Skill", width: "w-weapon-bs-column" },
  { label: "S", title: "Strength", width: "w-weapon-s-column" },
  { label: "AP", title: "Armour Penetration", width: "w-weapon-ap-column" },
  { label: "D", title: "Damage", width: "w-weapon-d-column" },
];

function format_weapon(w: Weapon) {
  return [
    w.range === "Melee" ? "Melee" : `${w.range}"`,
    `${w.attacks}`,
    `${w.skill}+`,
    `${w.strength}`,
    `${-Math.abs(w.armor_pen)}`,
    `${w.damage}`,
  ];
}

const stat_columns = [
  { label: "M", title: "Movement" },
  { label: "T", title: "Toughness" },
  { label: "Sv", title: "Save" },
  { label: "SvI", title: "Invulnerable Save" },
  { label: "W", title: "Wounds" },
];

function format_stats(unit: Unit) {
  return [
    `${unit.movement}"`,
    `${unit.toughness}`,
    `${unit.save}+`,
    unit.save_invul === null ? "-" : `${unit.save_invul}+`,
    `${unit.wounds}`,
  ];
}

type CrusadeSheetProps = {
  units: Unit[];
  hidden_ids?: ReadonlySet<number>;
};

export default function CrusadeSheet({ units, hidden_ids }: CrusadeSheetProps) {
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

      <section className={styles.sheet} aria-labelledby="army-heading">
        <h2 id="army-heading" className={styles.sheet_heading}>Local Army Datasheet</h2>

        <div className={styles.header_row}>
          <span className={styles.name}>Name</span>
          <span className={styles.toggle_spacer} />
          {stat_columns.map((col) => (
            <abbr key={col.label} title={col.title} className={`${styles.stat} no-underline`}>
              {col.label}
            </abbr>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className={styles.empty}>
            {units.length === 0 ? "Add units to your army so they appear here." : "All units are hidden."}
          </p>
        ) : (
          <ul>
            {shown.map((unit) => (
              <UnitRow key={unit.id} unit={unit} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function UnitRow({ unit }: { unit: Unit }) {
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

function UnitDetails({ unit }: { unit: Unit }) {
  const wargear = unit.wargear ?? [];
  const weapons = wargear.filter(is_weapon);
  const notes = wargear.filter((entry): entry is Note => !is_weapon(entry));
  const core = unit.abilities?.core ?? [];
  const faction = unit.abilities?.faction ?? null;
  const unit_abilities = unit.abilities?.unit ?? [];
  const leader = unit.leader ?? [];

  const sections: { key: string; content: ReactNode }[] = [];

  if (wargear.length > 0) {
    sections.push({ key: "wargear", content: <Wargear unit={unit} weapons={weapons} notes={notes} /> });
  }

  if (core.length > 0 || faction || unit_abilities.length > 0) {
    sections.push({
      key: "abilities",
      content: (
        <>
          <h4 className={styles.details_heading}>Abilities</h4>
          <ul className={styles.details_list}>
            {core.length > 0 && (
              <li><span className={styles.label}>Core:</span> {core.join(", ")}</li>
            )}
            {faction && (
              <li><span className={styles.label}>Faction:</span> {faction}</li>
            )}
            {unit_abilities.map((a) => (
              <li key={a.name}><span className={styles.label}>{a.name}:</span> {a.desc}</li>
            ))}
          </ul>
        </>
      ),
    });
  }

  if (unit.composition.length > 0) {
    sections.push({
      key: "composition",
      content: (
        <>
          <h4 className={styles.details_heading}>Unit Composition</h4>
          <ul className={styles.details_list}>
            {unit.composition.map((c) => (
              <li key={c.models}>
                {c.models} {c.models === 1 ? "model" : "models"} = {c.supply_limit} supply limit
              </li>
            ))}
          </ul>
        </>
      ),
    });
  }

  const can_lead = leader.length > 0 && (
    <div>
      <h4 className={styles.details_heading}>Leader: can lead</h4>
      <ul className={styles.details_list}>
        {leader.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  );
  const orders = unit.orders !== undefined && unit.orders > 0 && (
    <div className={can_lead ? styles.split_right : undefined}>
      <h4 className={styles.details_heading}>Orders</h4>
      <p className={styles.details_body}>
        This officer can issue {unit.orders} {unit.orders === 1 ? "order" : "orders"} to regiment units.
      </p>
    </div>
  );

  if (can_lead || orders) {
    sections.push({
      key: "leader",
      // split in half only when both sides have something to show
      content: (
        <div className={can_lead && orders ? styles.split : undefined}>
          {can_lead}
          {orders}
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

  // always shown, so there's always somewhere to write
  sections.push({ key: "notes", content: <PersonalNotes unit={unit} /> });

  return sections.map((s, i) => (
    <div key={s.key} className={i > 0 ? styles.section_divider : undefined}>
      {s.content}
    </div>
  ));
}

function PersonalNotes({ unit }: { unit: Unit }) {
  const [notes, set_notes] = useUnitNotes(unit.id, unit.notes);
  const notes_id = useId();

  return (
    <>
      <h4 className={styles.details_heading}>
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

function Wargear({ unit, weapons, notes }: { unit: Unit; weapons: Weapon[]; notes: Note[] }) {
  return (
    <>
      {weapons.length > 0 && (
        <div className={styles.table_wrap}>
          <table className={styles.table}>
            <caption className="sr-only">Wargear for {unit.name}</caption>
            <colgroup>
              <col />
              {weapon_columns.map((col) => (
                <col key={col.label} className={col.width} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className={styles.th_name}>Weapon</th>
                {weapon_columns.map((col) => (
                  <th key={col.label} scope="col" className={styles.th}>
                    <abbr title={col.title} className="no-underline">{col.label}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weapons.map((w) => (
                <tr key={w.name}>
                  <th scope="row" className={styles.td_name}>
                    {w.name} {w.abilities && w.abilities.length > 0 && (
                      <span className={styles.weapon_abilities}>[{w.abilities.join(", ")}]</span>
                    )}
                  </th>
                  {format_weapon(w).map((value, i) => (
                    <td key={weapon_columns[i].label} className={styles.td}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {notes.map((note, i) => (
        <p key={i} className={styles.details_text}>{note.desc}</p>
      ))}
    </>
  );
}
