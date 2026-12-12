import type { NextRequest } from "next/server";
import { update_session } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  return update_session(request);
}

export const config = {
  matcher: [
    // Skip API routes, Next internals and static files (images, icons, fonts).
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
