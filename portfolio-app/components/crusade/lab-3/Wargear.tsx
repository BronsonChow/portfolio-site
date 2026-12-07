import type { Note, Unit, Weapon } from "@/components/crusade/lab-3/data";
import { styles, weapon_columns } from "@/components/crusade/lab-3/styles";

function format_weapon(w: Weapon) {
  return [
    w.range === null ? "N/A" : w.range === "Melee" ? "Melee" : `${w.range}"`,
    `${w.attacks}`,
    w.skill === null ? "N/A" : `${w.skill}+`,
    `${w.strength}`,
    `${-Math.abs(w.armor_pen)}`,
    `${w.damage}`,
  ];
}

type WargearProps = { unit: Unit; weapons: Weapon[]; notes: Note[] };

export default function Wargear({ unit, weapons, notes }: WargearProps) {
  return (
    <>
      {weapons.length > 0 && (
        <div className={styles.table_wrap}>
          <table className={styles.table}>
            <caption className={styles.sr_only}>Wargear for {unit.name}</caption>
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
                    <abbr title={col.title} className={styles.abbr}>{col.label}</abbr>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weapons.map((w, row) => (
                <tr key={`${row}-${w.name}`}>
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
