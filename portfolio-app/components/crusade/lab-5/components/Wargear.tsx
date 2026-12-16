import type { Note, Unit, Weapon } from "@/components/crusade/lab-5/lib/data";
import { styles, weapon_columns } from "@/components/crusade/lab-5/lib/styles";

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

const weapon_groups = [
  { key: "ranged", heading: "Ballistic Weapon", skill: { label: "BS", title: "Ballistic Skill" }, includes: (w: Weapon) => w.range !== "Melee" },
  { key: "melee", heading: "Melee Weapon", skill: { label: "WS", title: "Weapon Skill" }, includes: (w: Weapon) => w.range === "Melee" },
];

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
            {weapon_groups.map((group) => {
              const group_weapons = weapons.filter(group.includes);
              if (group_weapons.length === 0) return null;
              return (
                <tbody key={group.key}>
                  <tr>
                    <th scope="col" className={styles.th_name}>{group.heading}</th>
                    {weapon_columns.map((col) => {
                      const { label, title } = col.key === "skill" ? group.skill : col;
                      return (
                        <th key={col.key} scope="col" className={styles.th}>
                          <abbr title={title} className={styles.abbr}>{label}</abbr>
                        </th>
                      );
                    })}
                  </tr>
                  {group_weapons.map((w, row) => (
                    <tr key={`${row}-${w.name}`}>
                      <th scope="row" className={styles.td_name}>
                        {w.name} {w.abilities && w.abilities.length > 0 && (
                          <span className={styles.weapon_abilities}>[{w.abilities.join(", ")}]</span>
                        )}
                      </th>
                      {format_weapon(w).map((value, i) => (
                        <td key={weapon_columns[i].key} className={styles.td}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </div>
      )}

      {notes.map((note, i) => (
        <p key={i} className={styles.details_text}>{note.desc}</p>
      ))}
    </>
  );
}
