import { define_sheet, select_by_datasheet } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

// GET /api/csc-436/lab-3/keywords?datasheet_id=1 -> ["Orks", "Character", "Grenades", "Infantry", "Warboss"]
// Columns: datasheet_id, keyword, model, is_faction_keyword
export const keywords = define_sheet({
  range: "Datasheets_keywords!A2:D",
  parse(rows) {
    const by_datasheet: Record<string, string[]> = {};
    for (const [datasheet_id, keyword] of rows) {
      const trimmed = keyword?.trim();
      if (!datasheet_id || !trimmed) continue;
      // Keywords repeat once per model (e.g. "ALL MODELS" and each named model), so keep each once.
      const list = (by_datasheet[datasheet_id] ??= []);
      if (!list.includes(trimmed)) list.push(trimmed);
    }
    return by_datasheet;
  },
  select: select_by_datasheet,
});
