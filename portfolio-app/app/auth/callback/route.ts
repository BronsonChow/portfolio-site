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
  if (exchange_error === "otp_expired" || params.get("error_code") === "otp_expired") return "link_expired";
  if (params.get("flow") === "recovery") return "reset_link_failed";
  if (params.get("error") === "access_denied") return "cancelled";
  if (params.get("flow") === "signup") return signup_reasons[exchange_error] ?? "failed";
  return "failed";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = new URL(safe_next(searchParams.get("next")), origin);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const flow = searchParams.get("flow");
  let exchange_error: string | undefined;

  if (code || token_hash) {
    const { auth } = await create_server_supabase();
    const { error } = token_hash
      ? await auth.verifyOtp({ token_hash, type: flow === "recovery" ? "recovery" : "email" })
      : await auth.exchangeCodeForSession(code!);

    if (!error) {
      if (flow === "recovery") next.searchParams.set("login", "reset");
      return NextResponse.redirect(next);
    }
    exchange_error = error.code;
  }

  next.searchParams.set("login", flow === "recovery" ? "forgot" : "");
  next.searchParams.set("error", error_reason(searchParams, exchange_error));
  return NextResponse.redirect(next);
}
