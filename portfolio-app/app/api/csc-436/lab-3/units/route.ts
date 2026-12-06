import { connection } from "next/server";
import { cacheLife } from "next/cache";
import type { SheetUnit } from "@/components/crusade/lab-3/data";

const RANGE = encodeURIComponent("Datasheets_models!A2:I");

// Columns: datasheet_id, line, name, M, T, Sv, inv_sv, inv_sv_descr, W
function to_units(rows: string[][]): SheetUnit[] {
  const seen = new Set<string>();
  const units: SheetUnit[] = [];

  for (const [datasheet_id, line, name, movement, toughness, save, invul, , wounds] of rows) {
    if (!name?.trim()) continue;
    const unit: SheetUnit = {
      key: `${datasheet_id}-${line}`,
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
}

async function get_sheet_units(spreadsheet_id: string, api_key: string) {
  "use cache";
  cacheLife("hours");

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet_id}/values/${RANGE}?key=${api_key}`,
  );

  if (!response.ok) throw new Error(`Google Sheets responded ${response.status}`);
  const data: { values?: string[][] } = await response.json();
  return to_units(data.values ?? []);
}

export async function GET() {
  await connection();

  const spreadsheet_id = process.env.sheetID_GoogleSheet;
  if (!spreadsheet_id) {
    return Response.json({ error: "sheetID_GoogleSheet environment variable is not set" }, { status: 500 });
  }

  const api_key = process.env.generalGoogleSheet;
  if (!api_key) {
    return Response.json({ error: "generalGoogleSheet environment variable is not set" }, { status: 500 });
  }

  try {
    return Response.json(await get_sheet_units(spreadsheet_id, api_key));
  } catch (error) {
    return Response.json(
      { error: "Failed to fetch units", details: error instanceof Error ? error.message : String(error) },
      { status: 502 },
    );
  }
}
