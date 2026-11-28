// services/units-supabase.ts: the cook, using your real Supabase table (db/schema.sql).
// No req, no res, no status codes. Just "get me the data" and "save this".
// Column names and value types come from types/database.types.ts.

import { supabase } from "../data/supabase.js";
import type { TablesInsert, TablesUpdate } from "../types/database.types.js";

// The Unit fields from data/crusade.js. user_id and created_at stay in the database.
// `as const` keeps the exact string, so supabase-js can work out the row type from it.
const COLUMNS = "id, name, movement, toughness, save, invuln_save, wounds, wargear, abilities" as const;

type UnitInsert = TablesInsert<"units">;
type UnitUpdate = TablesUpdate<"units">;

// services/units.js only picks this file when Supabase keys are set,
// so the client is always there. This turns "maybe null" into a clear error just in case.
function db() {
  if (!supabase) throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  return supabase;
}

export async function listUnits() {
  const { data, error } = await db().from("units").select(COLUMNS).order("id");
  if (error) throw error;
  return data;
}

export async function getUnit(id: number) {
  const { data, error } = await db().from("units").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data; // null when there is no unit with that id
}

export async function createUnit(unit: UnitInsert) {
  const { data, error } = await db().from("units").insert(unit).select(COLUMNS).single();
  if (error) throw error;
  return data;
}

export async function updateUnit(id: number, userId: string, changes: UnitUpdate) {
  const { data, error } = await db()
    .from("units")
    .update(changes)
    .eq("id", id)
    .eq("user_id", userId) // only if it is yours
    .select(COLUMNS)
    .maybeSingle();
  if (error) throw error;
  return data; // null when there is no unit with that id that you own
}

export async function deleteUnit(id: number, userId: string) {
  const { data, error } = await db()
    .from("units")
    .delete()
    .eq("id", id)
    .eq("user_id", userId) // only if it is yours
    .select("id");
  if (error) throw error;
  return data.length > 0; // true if something was deleted
}
