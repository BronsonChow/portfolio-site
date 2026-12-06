"use client";

import { useId, useState, type SubmitEvent } from "react";
import { stat_columns, styles as sheet, weapon_columns } from "@/components/crusade/lab-2/styles";
import type { Unit, Weapon } from "@/components/crusade/lab-2/data";

const stat_fields = [
  { name: "stat_m", pattern: '\\d+"?', required: true },
  { name: "stat_t", pattern: "\\d+", required: true },
  { name: "stat_sv", pattern: "\\d+\\+?", required: true },
  { name: "stat_svi", pattern: "\\d+\\+?", required: false }, // empty = no invulnerable save
  { name: "stat_w", pattern: "\\d+", required: true },
];

const weapon_patterns: Record<string, string | undefined> = {
  range: '\\d+"?|[Mm]elee',
  skill: "\\d+\\+?",
  strength: "\\d+",
  armor_pen: "-?\\d+",
};

function text(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim();
}

function whole_number(value: string) {
  return parseInt(value, 10);
}

function number_or_text(value: string) {
  return /^\d+$/.test(value) ? Number(value) : value;
}

function list(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function form_to_unit(data: FormData): Omit<Unit, "id"> {
  const [movement, toughness, save, save_invul, wounds] = stat_fields.map((field) => text(data, field.name));

  const wargear: Weapon[] = [];
  const weapon_name = text(data, "weapon_name");
  if (weapon_name) {
    const range = text(data, "weapon_range");
    const abilities = list(text(data, "weapon_abilities"));
    wargear.push({
      name: weapon_name,
      abilities: abilities.length > 0 ? abilities : null,
      range: /^melee$/i.test(range) ? "Melee" : whole_number(range),
      attacks: number_or_text(text(data, "weapon_attacks")),
      skill: whole_number(text(data, "weapon_skill")),
      strength: whole_number(text(data, "weapon_strength")),
      armor_pen: -Math.abs(whole_number(text(data, "weapon_armor_pen"))),
      damage: number_or_text(text(data, "weapon_damage")),
    });
  }

  const ability_name = text(data, "ability_name");
  const faction = text(data, "faction");
  const models = text(data, "composition_models");
  const leader = list(text(data, "leader"));
  const orders = whole_number(text(data, "orders"));
  const notes = text(data, "notes");

  return {
    name: text(data, "name"),
    movement: whole_number(movement),
    toughness: whole_number(toughness),
    save: whole_number(save),
    save_invul: save_invul ? whole_number(save_invul) : null,
    wounds: whole_number(wounds),
    composition: models
      ? [{ models: whole_number(models), supply_limit: whole_number(text(data, "composition_supply")) }]
      : [],
    leader: leader.length > 0 ? leader : null,
    ...(orders > 0 && { orders }),
    keywords: list(text(data, "keywords")),
    ...(notes && { notes }),
    ...(wargear.length > 0 && { wargear }),
    abilities: {
      core: list(text(data, "core")),
      faction: faction || null,
      unit: ability_name ? [{ name: ability_name, desc: text(data, "ability_desc") }] : [],
    },
  };
}

const input_base = "min-w-0 rounded-sheet-input border-sheet-input bg-sheet-input px-sheet-input-x py-sheet-input-y text-sheet-input-foreground focus-visible:outline-2 focus-visible:outline-ring";

const styles = {
  form: "flex min-h-0 flex-1 flex-col bg-add-unit-form",
  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
  sheet: "noto-sheet w-full border-sheet bg-navbar",

  input: `w-full ${input_base}`,
  input_center: "text-center",
  input_inline: `inline-block w-form-inline-input text-center ${input_base}`,
  cell_padding: "p-cell-padding",
  field_row: "flex items-center gap-form-gap",
  field_stack: "flex flex-col gap-form-gap",
  details_divider: "border-cell-t",

  footer: "flex shrink-0 justify-end border-modal-footer p-modal-padding",
  submit: "rounded-icon-button bg-icon-button px-modal-submit-x py-modal-submit-y font-modal text-modal-submit text-icon-button-foreground noto-modal-submit transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring",
};

const input = `${styles.input} ${sheet.stat_value}`;

type AddUnitFormProps = {
  on_submit: (unit: Omit<Unit, "id">) => void;
};

export default function AddUnitForm({ on_submit }: AddUnitFormProps) {
  const notes_id = useId();
  const [weapon_name, set_weapon_name] = useState("");
  const has_weapon = weapon_name.trim() !== "";
  const [ability_name, set_ability_name] = useState("");
  const [composition, set_composition] = useState({ models: "", supply: "" });
  const has_ability = ability_name.trim() !== "";
  const composition_required = composition.models.trim() !== "" || composition.supply.trim() !== "";

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    on_submit(form_to_unit(new FormData(event.currentTarget)));
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <div className={styles.body}>
        <section className={styles.sheet} aria-label="New unit">
          {/* header row */}
          <div className={sheet.header_row}>
            <span className={sheet.name}>Name</span>
            <span className={sheet.toggle_spacer} />
            {stat_columns.map((col) => (
              <abbr key={col.label} title={col.title} className={`${sheet.stat} no-underline`}>
                {col.label}
              </abbr>
            ))}
          </div>

          {/* unit row */}
          <div className={sheet.row}>
            <div className={`${sheet.name} ${sheet.unit_name}`}>
              <input name="name" aria-label="Unit name" required className={input} />
            </div>
            <span className={sheet.toggle_spacer} />
            {stat_columns.map((col, i) => (
              <div key={col.label} className={`${sheet.stat} ${sheet.stat_cell} ${styles.cell_padding}`}>
                <input
                  name={stat_fields[i].name}
                  aria-label={col.title}
                  inputMode="numeric"
                  pattern={stat_fields[i].pattern}
                  required={stat_fields[i].required}
                  title="Whole number"
                  className={`${input} ${styles.input_center}`}
                />
              </div>
            ))}
          </div>

          {/* details panel */}
          <div className={`${sheet.details_inner} ${styles.details_divider}`}>
            {/* wargear */}
            <div className={sheet.table_wrap}>
              <table className={sheet.table}>
                <caption className="sr-only">Wargear</caption>
                <colgroup>
                  <col />
                  {weapon_columns.map((col) => (
                    <col key={col.label} className={col.width} />
                  ))}
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col" className={sheet.th_name}>Weapon</th>
                    {weapon_columns.map((col) => (
                      <th key={col.label} scope="col" className={sheet.th}>
                        <abbr title={col.title} className="no-underline">{col.label}</abbr>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={sheet.td_name}>
                      <div className={styles.field_stack}>
                        <input
                          name="weapon_name"
                          aria-label="Weapon name"
                          value={weapon_name}
                          onChange={(e) => set_weapon_name(e.target.value)}
                          className={styles.input}
                        />
                        <input
                          name="weapon_abilities"
                          aria-label="Weapon abilities"
                          placeholder="Abilities, comma separated"
                          className={`${styles.input} ${sheet.weapon_abilities}`}
                        />
                      </div>
                    </td>
                    {weapon_columns.map((col) => (
                      <td key={col.label} className={sheet.td}>
                        <input
                          name={`weapon_${col.key}`}
                          aria-label={col.title}
                          pattern={weapon_patterns[col.key]}
                          required={has_weapon}
                          className={`${styles.input} ${styles.input_center}`}
                        />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* abilities */}
            <div className={sheet.section_divider}>
              <h4 className={sheet.details_heading}>Abilities</h4>
              <ul className={sheet.details_list}>
                <li>
                  <label className={styles.field_row}>
                    <span className={sheet.label}>Core:</span>
                    <input name="core" placeholder="Comma separated" className={styles.input} />
                  </label>
                </li>
                <li>
                  <label className={styles.field_row}>
                    <span className={sheet.label}>Faction:</span>
                    <input name="faction" className={styles.input} />
                  </label>
                </li>
                <li>
                  <div className={styles.field_row}>
                    <input
                      name="ability_name"
                      aria-label="Ability name"
                      value={ability_name}
                      onChange={(e) => set_ability_name(e.target.value)}
                      className={`${styles.input} ${sheet.label}`}
                    />
                    <span className={sheet.label}>:</span>
                    <input name="ability_desc" aria-label="Ability description" required={has_ability} className={styles.input} />
                  </div>
                </li>
              </ul>
            </div>

            {/* unit composition */}
            <div className={sheet.section_divider}>
              <h4 className={sheet.details_heading}>Unit Composition</h4>
              <ul className={sheet.details_list}>
                <li>
                  <input
                    name="composition_models"
                    aria-label="Number of models"
                    inputMode="numeric"
                    pattern="\d+"
                    required={composition_required}
                    value={composition.models}
                    onChange={(e) => set_composition((c) => ({ ...c, models: e.target.value }))}
                    className={styles.input_inline}
                  />{" "}
                  models ={" "}
                  <input
                    name="composition_supply"
                    aria-label="Supply limit"
                    inputMode="numeric"
                    pattern="\d+"
                    required={composition_required}
                    value={composition.supply}
                    onChange={(e) => set_composition((c) => ({ ...c, supply: e.target.value }))}
                    className={styles.input_inline}
                  />{" "}
                  supply limit
                </li>
              </ul>
            </div>

            {/* leader / orders */}
            <div className={`${sheet.section_divider} ${sheet.split}`}>
              <div>
                <h4 className={sheet.details_heading}>Leader: can lead</h4>
                <ul className={sheet.details_list}>
                  <li>
                    <input name="leader" aria-label="Units this leader can lead" placeholder="Comma separated" className={styles.input} />
                  </li>
                </ul>
              </div>
              <div className={sheet.split_right}>
                <h4 className={sheet.details_heading}>Orders</h4>
                <p className={sheet.details_body}>
                  This officer can issue{" "}
                  <input
                    name="orders"
                    aria-label="Number of orders"
                    inputMode="numeric"
                    pattern="\d+"
                    className={styles.input_inline}
                  />{" "}
                  orders to regiment units.
                </p>
              </div>
            </div>

            {/* keywords */}
            <div className={sheet.section_divider}>
              <h4 className={sheet.details_heading}>Keywords</h4>
              <div className={sheet.details_body}>
                <input name="keywords" aria-label="Keywords" placeholder="Comma separated" className={styles.input} />
              </div>
            </div>

            {/* personal notes */}
            <div className={sheet.section_divider}>
              <h4 className={sheet.details_heading}>
                <label htmlFor={notes_id}>Personal Notes</label>
              </h4>
              <div className={sheet.notes_wrap}>
                <textarea id={notes_id} name="notes" className={sheet.notes_box} />
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className={styles.footer}>
        <button type="submit" className={styles.submit}>
          Submit
        </button>
      </div>
    </form>
  );
}
