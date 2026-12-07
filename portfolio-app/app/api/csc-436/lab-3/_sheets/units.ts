import type { SheetUnit } from "@/components/crusade/lab-3/data";
import { define_sheet } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

export const units = define_sheet({
  range: "Datasheets_models!A2:I",
  parse(rows): SheetUnit[] {
    const seen = new Set<string>();
    const units: SheetUnit[] = [];

    for (const [datasheet_id, line, name, movement, toughness, save, invul, , wounds] of rows) {
      if (!name?.trim()) continue;
      const unit: SheetUnit = {
        key: `${datasheet_id}-${line}`,
        datasheet_id,
        name: name.trim(),
        movement: movement ?? "",
        toughness: toughness ?? "",
        save: save ?? "",
        save_invul: invul && invul !== "-" ? `${invul}+` : null,
        wounds: wounds ?? "",
      };

      const signature = [unit.name, unit.movement, unit.toughness, unit.save, unit.save_invul, unit.wounds].join("|");
      if (seen.has(signature)) continue;
      seen.add(signature);
      units.push(unit);
    }

    return units;
  },
});
