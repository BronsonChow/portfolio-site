export class SheetConfigError extends Error {}
export class SheetQueryError extends Error {}

export type SheetDefinition = {
  range: string;

  parse: (rows: string[][]) => unknown;
  select?: (data: unknown, params: URLSearchParams) => unknown;
};

export function define_sheet<T>(sheet: {
  range: string;
  parse: (rows: string[][]) => T;
  select?: (data: T, params: URLSearchParams) => unknown;
}): SheetDefinition {
  return sheet as SheetDefinition;
}

export function sheet_config() {
  const spreadsheet_id = process.env.sheetID_GoogleSheet;
  if (!spreadsheet_id) throw new SheetConfigError("sheetID_GoogleSheet environment variable is not set");

  const api_key = process.env.generalGoogleSheet;
  if (!api_key) throw new SheetConfigError("generalGoogleSheet environment variable is not set");

  return { spreadsheet_id, api_key };
}

export async function fetch_range(spreadsheet_id: string, api_key: string, range: string) {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet_id}/values/${encodeURIComponent(range)}?key=${api_key}`,
  );
  if (!response.ok) throw new Error(`Google Sheets responded ${response.status}`);
  const data: { values?: string[][] } = await response.json();
  return data.values ?? [];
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
