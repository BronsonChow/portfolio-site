import type { Composition } from "@/components/crusade/lab-3/data";
import { define_sheet, html_to_text, select_by_datasheet } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

// GET /api/csc-436/lab-3/supply_limits?datasheet_id=16 -> [{ models: 10, supply_limit: 80 }, { models: 20, supply_limit: 170 }]
// Columns: datasheet_id, line, description, cost
export const supply_limits = define_sheet({
  range: "Datasheets_models_cost!A2:D",
  parse(rows) {
    const by_datasheet: Record<string, Composition[]> = {};

    for (const [datasheet_id, , description, cost] of rows) {
      // Costs are whole numbers, or "+55" for add-ons such as an Attack Bike.
      const match = /^(\+)?(\d+)$/.exec(cost?.trim() ?? "");
      if (!datasheet_id || !match) continue;

      // e.g. "6 models (<ky>AGENTS OF THE IMPERIUM</ky> Detachment)" -> "6 models (AGENTS OF THE IMPERIUM Detachment)"
      const text = html_to_text(description ?? "");
      // Add up every count outside parentheses: "1 Spanner and 4 Burna Boyz" -> 5. A name with no count is one model.
      const counts = (text.replace(/\([^)]*\)/g, "").match(/\d+/g) ?? []).map(Number);
      const models = counts.length > 0 ? counts.reduce((sum, n) => sum + n, 0) : 1;

      const entry: Composition = { models, supply_limit: Number(match[2]) };
      // Keep the sheet's wording only when "N models" would lose something.
      if (!/^\d+ models?$/.test(text)) entry.desc = text;
      if (match[1]) entry.add_on = true;
      (by_datasheet[datasheet_id] ??= []).push(entry);
    }

    return by_datasheet;
  },
  select: select_by_datasheet,
});
