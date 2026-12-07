import { define_sheet, html_to_text, select_by_datasheet } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

// GET /api/csc-436/lab-3/composition?datasheet_id=16 -> ["1 Boss Nob", "9-19 Boyz"]
// Columns: datasheet_id, line, description
export const composition = define_sheet({
  range: "Datasheets_unit_composition!A2:C",
  parse(rows) {
    const by_datasheet: Record<string, string[]> = {};
    for (const [datasheet_id, , description] of rows) {
      // Some lines carry HTML, e.g. "1 Ghazghkull Thraka – <span>EPIC HERO</span>".
      const text = html_to_text(description ?? "");
      if (!datasheet_id || !text) continue;
      (by_datasheet[datasheet_id] ??= []).push(text);
    }
    return by_datasheet;
  },
  select: select_by_datasheet,
});
