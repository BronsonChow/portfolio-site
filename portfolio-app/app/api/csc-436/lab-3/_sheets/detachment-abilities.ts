import { define_sheet, select_by_datasheet } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

// GET /api/csc-436/lab-3/detachment_abilities?datasheet_id=1 -> detachment ability names
// links (Datasheets_detachment_abilities): datasheet_id, detachment_ability_id
// abilities (Detachment_abilities): id, faction_id, name, legend, description, detachment, detachment_id
export const detachment_abilities = define_sheet({
  ranges: {
    links: "Datasheets_detachment_abilities!A2:D",
    abilities: "Detachment_abilities!A2:G",
  },
  parse({ links, abilities }) {
    const names = new Map<string, string>();
    for (const [id, , name] of abilities) {
      if (id && name?.trim()) names.set(id, name.trim());
    }

    const by_datasheet: Record<string, string[]> = {};
    for (const [datasheet_id, ability_id] of links) {
      const name = names.get(ability_id);
      if (!datasheet_id || !name) continue;
      // A few datasheets get same-named abilities from two detachments; the list is names only, so keep one.
      const list = (by_datasheet[datasheet_id] ??= []);
      if (!list.includes(name)) list.push(name);
    }

    return by_datasheet;
  },
  select: select_by_datasheet,
});
