import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { get_supabase_env } from "./env";

export async function create_server_supabase() {
  const { supabase_url, supabase_key } = get_supabase_env();
  const cookie_store = await cookies();

  return createServerClient(supabase_url, supabase_key, {
    cookies: {
      getAll() {
        return cookie_store.getAll();
      },
      setAll(cookies_to_set) {
        try {
          for (const { name, value, options } of cookies_to_set) {
            cookie_store.set(name, value, options);
          }
        } catch { }
      },
    },
  });
}
