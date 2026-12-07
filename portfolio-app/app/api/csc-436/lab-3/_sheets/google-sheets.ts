export class SheetConfigError extends Error {}
export class SheetQueryError extends Error {}

export type SheetDefinition = {
  ranges: string[];
  parse: (tables: string[][][]) => unknown;
  select?: (data: unknown, params: URLSearchParams) => unknown;
};

type Select<T> = (data: T, params: URLSearchParams) => unknown;

type SingleRangeSheet<T> = {
  range: string;
  parse: (rows: string[][]) => T;
  select?: Select<T>;
};

type MultiRangeSheet<K extends string, T> = {
  ranges: Record<K, string>;
  parse: (tables: Record<K, string[][]>) => T;
  select?: Select<T>;
};

export function define_sheet<T>(sheet: SingleRangeSheet<T>): SheetDefinition;
export function define_sheet<K extends string, T>(sheet: MultiRangeSheet<K, T>): SheetDefinition;
export function define_sheet(sheet: SingleRangeSheet<unknown> | MultiRangeSheet<string, unknown>): SheetDefinition {
  const select = sheet.select as SheetDefinition["select"];

  if ("range" in sheet) {
    return { ranges: [sheet.range], parse: ([rows]) => sheet.parse(rows ?? []), select };
  }

  const keys = Object.keys(sheet.ranges);
  return {
    ranges: keys.map((key) => sheet.ranges[key]),
    parse: (tables) => sheet.parse(Object.fromEntries(keys.map((key, i) => [key, tables[i] ?? []]))),
    select,
  };
}

export function sheet_config() {
  const spreadsheet_id = process.env.sheetID_GoogleSheet;
  if (!spreadsheet_id) throw new SheetConfigError("sheetID_GoogleSheet environment variable is not set");

  const api_key = process.env.generalGoogleSheet;
  if (!api_key) throw new SheetConfigError("generalGoogleSheet environment variable is not set");

  return { spreadsheet_id, api_key };
}

export async function fetch_ranges(spreadsheet_id: string, api_key: string, ranges: string[]) {
  const query = ranges.map((range) => `ranges=${encodeURIComponent(range)}`).join("&");
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet_id}/values:batchGet?${query}&key=${api_key}`,
  );
  if (!response.ok) throw new Error(`Google Sheets responded ${response.status}`);
  const data: { valueRanges?: { values?: string[][] }[] } = await response.json();
  return ranges.map((_, i) => data.valueRanges?.[i]?.values ?? []);
}

export function error_response(error: unknown, message: string) {
  if (error instanceof SheetQueryError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  if (error instanceof SheetConfigError) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json(
    { error: message, details: error instanceof Error ? error.message : String(error) },
    { status: 502 },
  );
}
