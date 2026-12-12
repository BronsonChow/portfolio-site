import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { get_supabase_env } from "./env";

// Refreshes the Supabase session on each request and writes the new auth
// cookies to both the request (for Server Components rendering this request)
// and the response (for the browser).
export async function update_session(request: NextRequest) {
  const { supabase_url, supabase_key } = get_supabase_env();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabase_url, supabase_key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookies_to_set, headers) {
        for (const { name, value } of cookies_to_set) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookies_to_set) {
          response.cookies.set(name, value, options);
        }
        // Cache-Control headers so a CDN never serves one user's cookies to another.
        for (const [key, value] of Object.entries(headers ?? {})) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Keep this call directly after creating the client: it is what triggers
  // the token refresh. Removing it causes random logouts.
  await supabase.auth.getClaims();

  return response;
}
