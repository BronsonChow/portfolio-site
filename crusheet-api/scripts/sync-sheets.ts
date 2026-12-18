import type { SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config/env.js";
import { supabase } from "../data/supabase.js";
import type { Database } from "../types/database.types.js";

const TABS = [
  "Datasheets_models",
  "Datasheets_models_cost",
  "Datasheets_wargear",
  "Datasheets_abilities",
  "Abilities",
  "Datasheets_leader",
  "Datasheets_unit_composition",
  "Datasheets_options",
  "Datasheets_keywords",
  "Datasheets_detachment_abilities",
  "Detachment_abilities",
] as const;

type Tab = (typeof TABS)[number];
type TableFor<T extends Tab> = `sheet_${Lowercase<T>}`;

const everyTabHasATable: TableFor<Tab> extends keyof Database["public"]["Tables"] ? true : never = true;
void everyTabHasATable;

const BATCH_SIZE = 500;
const DELETE_BATCH_SIZE = 200;

type Cell = string | null;
type SheetRow = { sheet_row: number; [column: string]: Cell | number };

type PreparedTab = {
  tab: Tab;
  table: TableFor<Tab>;
  columns: string[];
  rows: SheetRow[];
  lastRow: number;
  blankRows: number[];
};

function tableFor<T extends Tab>(tab: T) {
  return `sheet_${tab.toLowerCase()}` as TableFor<T>;
}

function columnLetter(index: number): string {
  let letter = "";
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letter = String.fromCharCode(65 + ((n - 1) % 26)) + letter;
  }
  return letter;
}

async function fetchTabs(sheetId: string, apiKey: string) {
  const query = TABS.map((tab) => `ranges=${encodeURIComponent(tab)}`).join("&");
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values:batchGet?${query}&key=${apiKey}`,
  );
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(`Google Sheets responded ${response.status}: ${body?.error?.message ?? response.statusText}`);
  }
  const data: { valueRanges?: { values?: string[][] }[] } = await response.json();
  return TABS.map((_, i) => data.valueRanges?.[i]?.values ?? []);
}

function prepareTab(tab: Tab, values: string[][]): PreparedTab {
  const [header = [], ...data] = values;
  const columns = header.map((name) => name.trim().toLowerCase());

  if (columns.length === 0) throw new Error(`${tab}: row 1 is empty, so there are no column names`);
  columns.forEach((column, i) => {
    if (!column) throw new Error(`${tab}: column ${columnLetter(i)} has no header in row 1`);
    if (column === "sheet_row") throw new Error(`${tab}: "sheet_row" is reserved for the row number`);
    if (columns.indexOf(column) !== i) throw new Error(`${tab}: the header "${column}" appears twice`);
  });

  const rows: SheetRow[] = [];
  const blankRows: number[] = [];

  data.forEach((cells, i) => {
    const sheetRow = i + 2;

    if (cells.every((cell) => !cell?.trim())) {
      blankRows.push(sheetRow);
      return;
    }

    const extra = cells.findIndex((cell, j) => j >= columns.length && cell?.trim());
    if (extra !== -1) {
      throw new Error(`${tab}: cell ${columnLetter(extra)}${sheetRow} has a value but no header in row 1`);
    }

    const row: SheetRow = { sheet_row: sheetRow };
    columns.forEach((column, j) => {
      const cell = cells[j];
      row[column] = cell === undefined || cell === "" ? null : cell;
    });
    rows.push(row);
  });

  if (rows.length === 0) {
    throw new Error(`${tab}: there are no data rows, so it was not copied`);
  }

  return { tab, table: tableFor(tab), columns, rows, lastRow: data.length + 1, blankRows };
}

async function checkColumns(db: SupabaseClient, { tab, table, columns }: PreparedTab) {
  const { error } = await db.from(table).select(columns.join(",")).limit(0);
  if (error) {
    throw new Error(
      `${tab}: the headers don't match the ${table} table (${error.message}). ` +
        "Update db/sheets-schema.sql, run it, then regenerate types/database.types.ts.",
    );
  }

  const { data, error: readError } = await db.from(table).select("*").limit(1);
  if (readError) throw new Error(`${table}: reading a row to check its columns failed: ${readError.message}`);
  if (data.length === 0) return;

  const missing = Object.keys(data[0]).filter((column) => column !== "sheet_row" && !columns.includes(column));
  if (missing.length > 0) {
    throw new Error(
      `${tab}: the ${table} table has ${missing.map((column) => `"${column}"`).join(", ")} but the sheet has no such header, ` +
        "so those values would never update. Put the header back, or drop the column " +
        `(alter table public.${table} drop column ...), update db/sheets-schema.sql, then regenerate types/database.types.ts.`,
    );
  }
}

async function writeTab(db: SupabaseClient, { table, rows, lastRow, blankRows }: PreparedTab) {
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const { error } = await db.from(table).upsert(rows.slice(i, i + BATCH_SIZE), { onConflict: "sheet_row" });
    if (error) throw new Error(`${table}: writing rows ${i + 1}-${i + BATCH_SIZE} failed: ${error.message}`);
  }

  const { count: removedPastEnd, error } = await db
    .from(table)
    .delete({ count: "exact" })
    .gt("sheet_row", lastRow);
  if (error) throw new Error(`${table}: removing old rows failed: ${error.message}`);

  let removedBlank = 0;
  for (let i = 0; i < blankRows.length; i += DELETE_BATCH_SIZE) {
    const { count, error } = await db
      .from(table)
      .delete({ count: "exact" })
      .in("sheet_row", blankRows.slice(i, i + DELETE_BATCH_SIZE));
    if (error) throw new Error(`${table}: removing blank rows failed: ${error.message}`);
    removedBlank += count ?? 0;
  }

  return (removedPastEnd ?? 0) + removedBlank;
}

async function main() {
  const { googleSheetId, googleSheetsApiKey } = config;
  if (!googleSheetId || !googleSheetsApiKey) {
    throw new Error("Set GOOGLE_SHEET_ID and GOOGLE_SHEETS_API_KEY in crusheet-api/.env");
  }
  if (!supabase) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in crusheet-api/.env");
  }

  const db = supabase as unknown as SupabaseClient;
  const started = Date.now();

  console.log(`Fetching ${TABS.length} tabs from Google Sheets...`);
  const tabs = (await fetchTabs(googleSheetId, googleSheetsApiKey)).map((values, i) => prepareTab(TABS[i], values));

  console.log("Checking headers against the tables...");
  for (const tab of tabs) await checkColumns(db, tab);

  for (const tab of tabs) {
    const removed = await writeTab(db, tab);
    const note = removed > 0 ? `, removed ${removed} old` : "";
    console.log(`  ${tab.table.padEnd(38)} ${String(tab.rows.length).padStart(6)} rows${note}`);
  }

  const total = tabs.reduce((sum, tab) => sum + tab.rows.length, 0);
  console.log(`Done: ${total} rows in ${((Date.now() - started) / 1000).toFixed(1)}s`);
}

main().catch((error: unknown) => {
  console.error(`Sync failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
