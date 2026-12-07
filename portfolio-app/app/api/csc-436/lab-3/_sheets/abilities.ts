import type { Abilities, SheetAbilities, UnitAbility } from "@/components/crusade/lab-3/data";
import { define_sheet, SheetQueryError } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

function html_to_text(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/?(div|ul)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\n+• /g, "\n• ")
    .trim();
}

export const abilities = define_sheet({
  ranges: {
    links: "Datasheets_abilities!A2:H",
    abilities: "Abilities!A2:E",
  },
  parse({ links, abilities }) {
    const names = new Map<string, string>();
    for (const [id, name] of abilities) {
      if (id && name && !names.has(id)) names.set(id, name.trim());
    }

    const by_datasheet: Record<string, Abilities> = {};
    const factions: Record<string, string[]> = {};
    const orders: Record<string, string[]> = {};

    for (const [datasheet_id, , ability_id, , name, description, type, parameter] of links) {
      if (!datasheet_id) continue;
      const entry = (by_datasheet[datasheet_id] ??= { core: [], faction: null, unit: [] });

      if (ability_id) {
        const ability_name = names.get(ability_id);
        if (!ability_name) continue;
        if (type === "Faction") {
          (factions[datasheet_id] ??= []).push(ability_name);
        } else {
          entry.core.push(parameter ? `${ability_name} ${parameter}` : ability_name);
        }
      } else if (name?.trim().toUpperCase() === "ORDERS") {
        (orders[datasheet_id] ??= []).push(html_to_text(description ?? ""));
      } else if (name?.trim()) {
        const ability: UnitAbility = { name: name.trim(), desc: html_to_text(description ?? "") };
        entry.unit.push(ability);
      }
    }

    for (const [datasheet_id, list] of Object.entries(factions)) {
      by_datasheet[datasheet_id].faction = list.join(", ");
    }

    return { by_datasheet, orders };
  },
  select({ by_datasheet, orders }, params): SheetAbilities {
    const datasheet_id = params.get("datasheet_id");
    if (!datasheet_id) throw new SheetQueryError("datasheet_id query parameter is required");
    return {
      abilities: Object.hasOwn(by_datasheet, datasheet_id) ? by_datasheet[datasheet_id] : null,
      orders: Object.hasOwn(orders, datasheet_id) ? orders[datasheet_id].join("\n") : null,
    };
  },
});
