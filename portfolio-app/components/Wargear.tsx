import type { Note, Unit, Weapon } from "@/data/crusade";
import { styles } from "@/components/crusade-sheet-styles";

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

type WargearProps = { unit: Unit; weapons: Weapon[]; notes: Note[] };

export default function Wargear({ unit, weapons, notes }: WargearProps) {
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
