import { define_sheet, SheetQueryError } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";

export const leader = define_sheet({
  ranges: {
    leaders: "Datasheets_leader!A2:B",
    models: "Datasheets_models!A2:C",
  },
  parse({ leaders, models }) {
    const model_names: Record<string, string[]> = {};
    for (const [datasheet_id, , name] of models) {
      const trimmed = name?.trim();
      if (!datasheet_id || !trimmed) continue;
      const list = (model_names[datasheet_id] ??= []);
      if (!list.includes(trimmed)) list.push(trimmed);
    }

    const can_lead: Record<string, string[]> = {};
    for (const [leader_id, attached_id] of leaders) {
      if (!leader_id || !attached_id || !Object.hasOwn(model_names, attached_id)) continue;
      const name = model_names[attached_id].join(" / ");
      const list = (can_lead[leader_id] ??= []);
      if (!list.includes(name)) list.push(name);
    }

    return can_lead;
  },
  select(can_lead, params) {
    const datasheet_id = params.get("datasheet_id");
    if (!datasheet_id) throw new SheetQueryError("datasheet_id query parameter is required");
    return Object.hasOwn(can_lead, datasheet_id) ? can_lead[datasheet_id] : [];
  },
});
