import type { Weapon } from "@/components/crusade/lab-3/data";
import { define_sheet, SheetQueryError } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

function number_or_text(value: string) {
  return /^-?\d+$/.test(value) ? Number(value) : value;
}

export const wargear = define_sheet({
  range: "Datasheets_wargear!A2:M",
  parse(rows) {
    const by_datasheet: Record<string, Weapon[]> = {};

    for (const [datasheet_id, , , dice, name, description, range, type, attacks, skill, strength, armor_pen, damage] of rows) {
      if (!datasheet_id || !name?.trim()) continue;
      const abilities = (description ?? "")
        .split(",")
        .map((ability) => ability.trim().toUpperCase())
        .filter(Boolean);
      const weapon: Weapon = {
        name: dice ? `${name.trim()} (${dice})` : name.trim(),
        abilities: abilities.length > 0 ? abilities : null,
        range: type === "Melee" || range === "Melee" ? "Melee" : /^\d+$/.test(range ?? "") ? Number(range) : null,
        attacks: number_or_text(attacks ?? ""),
        skill: /^\d+/.test(skill ?? "") ? parseInt(skill, 10) : null,
        strength: number_or_text(strength ?? ""),
        armor_pen: /^-?\d+$/.test(armor_pen ?? "") ? Number(armor_pen) : 0,
        damage: number_or_text(damage ?? ""),
      };
      (by_datasheet[datasheet_id] ??= []).push(weapon);
    }

    return by_datasheet;
  },
  
  select(by_datasheet, params) {
    const datasheet_id = params.get("datasheet_id");
    if (!datasheet_id) throw new SheetQueryError("datasheet_id query parameter is required");
    return Object.hasOwn(by_datasheet, datasheet_id) ? by_datasheet[datasheet_id] : [];
  },
});
