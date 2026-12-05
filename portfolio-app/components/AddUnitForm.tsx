"use client";

import { useId, type FormEvent } from "react";
import { stat_columns, styles as sheet, weapon_columns } from "@/components/crusade-sheet-styles";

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

export default function AddUnitForm() {
  const notes_id = useId();

  const on_submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // TODO: build a Unit and add it to the army
  };

  return (
    <form className={styles.form} onSubmit={on_submit}>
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
              <input name="name" aria-label="Unit name" className={input} />
            </div>
            <span className={sheet.toggle_spacer} />
            {stat_columns.map((col) => (
              <div key={col.label} className={`${sheet.stat} ${sheet.stat_cell} ${styles.cell_padding}`}>
                <input
                  name={`stat_${col.label.toLowerCase()}`}
                  aria-label={col.title}
                  inputMode="numeric"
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
                        <input name="weapon_name" aria-label="Weapon name" className={styles.input} />
                        <input
                          name="weapon_abilities"
                          aria-label="Weapon abilities"
                          placeholder="Abilities"
                          className={`${styles.input} ${sheet.weapon_abilities}`}
                        />
                      </div>
                    </td>
                    {weapon_columns.map((col) => (
                      <td key={col.label} className={sheet.td}>
                        <input
                          name={`weapon_${col.key}`}
                          aria-label={col.title}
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
                    <input name="core" className={styles.input} />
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
                    <input name="ability_name" aria-label="Ability name" className={`${styles.input} ${sheet.label}`} />
                    <span className={sheet.label}>:</span>
                    <input name="ability_desc" aria-label="Ability description" className={styles.input} />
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
                    className={styles.input_inline}
                  />{" "}
                  models ={" "}
                  <input
                    name="composition_supply"
                    aria-label="Supply limit"
                    inputMode="numeric"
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
                    <input name="leader" aria-label="Units this leader can lead" className={styles.input} />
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
                <input name="keywords" aria-label="Keywords" className={styles.input} />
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
