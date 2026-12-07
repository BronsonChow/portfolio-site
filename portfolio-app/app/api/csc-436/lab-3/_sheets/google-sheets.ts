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

// The sheet's text is HTML; keep only the text, with line breaks and list bullets.
export function html_to_text(html: string) {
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

// For sheets cached as { [datasheet_id]: list }: the list for this request's ?datasheet_id=, or [] if it has none.
export function select_by_datasheet<T>(by_datasheet: Record<string, T[]>, params: URLSearchParams): T[] {
  const datasheet_id = params.get("datasheet_id");
  if (!datasheet_id) throw new SheetQueryError("datasheet_id query parameter is required");
  return Object.hasOwn(by_datasheet, datasheet_id) ? by_datasheet[datasheet_id] : [];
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
