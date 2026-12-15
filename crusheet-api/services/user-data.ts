// services/user-data.ts: the cook for /api/user-data, using the user_data table
import { supabase } from "../data/supabase.js";
import type { Json } from "../types/database.types.js";

function db() {
  if (!supabase) throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  return supabase;
}

export async function getUserData(userId: string, key: string) {
  const { data, error } = await db()
    .from("user_data")
    .select("data, updated_at")
    .eq("user_id", userId)
    .eq("key", key)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveUserData(userId: string, key: string, data: NonNullable<Json>) {
  const { data: row, error } = await db()
    .from("user_data")
    .upsert({ user_id: userId, key, data }, { onConflict: "user_id,key" })
    .select("updated_at")
    .single();
  if (error) throw error;
  return row; // { updated_at }
}
