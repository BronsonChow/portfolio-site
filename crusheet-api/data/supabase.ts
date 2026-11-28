// data/supabase.ts: the door to the database.
// Only created when both Supabase keys are set (see config/env.js).
//
// The Database type is generated from the real tables, so a wrong column name
// or a wrong value type is caught by the editor instead of by Supabase.
// Regenerate it after every schema change:
//   npx supabase gen types typescript --remote=mjdstwtpnxzlpdvlvqjo > types/database.types.ts

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config/env.js";
import type { Database } from "../types/database.types.js";

export const supabase: SupabaseClient<Database> | null = config.useSupabase
  ? createClient<Database>(config.supabaseUrl!, config.supabaseSecretKey!, {
      auth: { persistSession: false },
    })
  : null;
