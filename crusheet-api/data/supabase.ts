// data/supabase.ts: the door to the database.
// Only created when both Supabase keys are set (see config/env.js).
//
// The Database type is generated from the real tables, so a wrong column name
// or a wrong value type is caught by the editor instead of by Supabase.
// Regenerate it after every schema change:
//   npm run gen:types

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config/env.js";
import type { Database } from "../types/database.types.js";

export const supabase: SupabaseClient<Database> | null = config.useSupabase
  ? createClient<Database>(config.supabaseUrl!, config.supabaseSecretKey!, {
      auth: { persistSession: false },
    })
  : null;

// A client for ONE request that acts as the logged-in user, so row level security decides.
// Never share it between requests: it carries that user's token.
export function supabaseAs(token: string): SupabaseClient<Database> {
  if (!config.supabaseUrl || !config.supabasePublishableKey) {
    throw new Error("Acting as the user needs SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  }
  return createClient<Database>(config.supabaseUrl, config.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}
