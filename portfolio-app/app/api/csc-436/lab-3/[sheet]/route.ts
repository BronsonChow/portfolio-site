import { connection, type NextRequest } from "next/server";
import { cacheLife } from "next/cache";
import { error_response, fetch_ranges, sheet_config } from "@/app/api/csc-436/lab-3/_sheets/google-sheets";
import { find_sheet } from "@/app/api/csc-436/lab-3/_sheets/registry";

async function get_sheet_data(name: string, spreadsheet_id: string, api_key: string) {
  "use cache";
  cacheLife("hours");

  const sheet = find_sheet(name);
  if (!sheet) throw new Error(`Unknown sheet: ${name}`);
  return sheet.parse(await fetch_ranges(spreadsheet_id, api_key, sheet.ranges));
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ sheet: string }> }) {
  await connection();

  const { sheet: name } = await params;
  const sheet = find_sheet(name);
  if (!sheet) {
    return Response.json({ error: `Unknown sheet: ${name}` }, { status: 404 });
  }

  try {
    const { spreadsheet_id, api_key } = sheet_config();
    const data = await get_sheet_data(name, spreadsheet_id, api_key);
    return Response.json(sheet.select ? sheet.select(data, request.nextUrl.searchParams) : data);
  } catch (error) {
    return error_response(error, `Failed to fetch ${name}`);
  }
}
