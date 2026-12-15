import { NextResponse, type NextRequest } from "next/server";
import { create_server_supabase } from "@/lib/supabase/server";

function safe_next(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/";
}

function error_reason(params: URLSearchParams) {
  if (params.get("error_code") === "otp_expired") return "link_expired";
  if (params.get("error") === "access_denied") return "cancelled";
  if (params.get("flow") === "signup" && params.has("code")) return "confirmed";
  return "failed";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = new URL(safe_next(searchParams.get("next")), origin);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await create_server_supabase();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(next);
  }

  next.searchParams.set("login", "");
  next.searchParams.set("error", error_reason(searchParams));
  return NextResponse.redirect(next);
}
