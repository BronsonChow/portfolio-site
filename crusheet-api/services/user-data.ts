// services/user-data.ts: the cook for /api/user-data, using the user_data table
// Every query runs as the logged-in user, so row level security has the final say.
import { supabaseAs } from "../data/supabase.js";
import type { Json } from "../types/database.types.js";

export async function getUserData(token: string, userId: string, key: string) {
  const { data, error } = await supabaseAs(token)
    .from("user_data")
    .select("data, updated_at")
    .eq("user_id", userId)
    .eq("key", key)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveUserData(token: string, userId: string, key: string, data: NonNullable<Json>) {
  const { data: row, error } = await supabaseAs(token)
    .from("user_data")
    .upsert({ user_id: userId, key, data }, { onConflict: "user_id,key" })
    .select("updated_at")
    .single();
  if (error) throw error;
  return row; // { updated_at }
}
