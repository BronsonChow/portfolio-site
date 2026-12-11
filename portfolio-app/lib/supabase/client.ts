import { createBrowserClient } from "@supabase/ssr";
import { get_supabase_env } from "./env";

export function create_browser_supabase() {
  const { supabase_url, supabase_key } = get_supabase_env();
  return createBrowserClient(supabase_url, supabase_key);
}
