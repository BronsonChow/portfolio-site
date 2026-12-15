import { NextResponse, type NextRequest } from "next/server";
import { create_server_supabase } from "@/lib/supabase/server";

function safe_next(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

const signup_reasons: Record<string, string> = {
  pkce_code_verifier_not_found: "log_in",
  bad_code_verifier: "log_in",
  flow_state_not_found: "link_expired",
  flow_state_expired: "link_expired",
};

function error_reason(params: URLSearchParams, exchange_error = "") {
  if (params.get("error_code") === "otp_expired") return "link_expired";
  if (params.get("error") === "access_denied") return "cancelled";
  if (params.get("flow") === "signup") return signup_reasons[exchange_error] ?? "failed";
  return "failed";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = new URL(safe_next(searchParams.get("next")), origin);
  const code = searchParams.get("code");
  let exchange_error: string | undefined;

  if (code) {
    const supabase = await create_server_supabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(next);
    exchange_error = error.code;
  }

  next.searchParams.set("login", "");
  next.searchParams.set("error", error_reason(searchParams, exchange_error));
  return NextResponse.redirect(next);
}
