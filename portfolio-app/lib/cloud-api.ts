// Saves and loads the signed-in user's data through crusheet-api's /api/user-data.

import { create_browser_supabase } from "@/lib/supabase/client";

const API_URL = process.env.NEXT_PUBLIC_CRUSHEET_API_URL;
if (!API_URL) throw new Error("NEXT_PUBLIC_CRUSHEET_API_URL is not set");

export const API_ORIGIN = API_URL.replace(/\/+$/, "");

const API = `${API_ORIGIN}/api/user-data`;

export type SavedData = { data: unknown; updated_at: string };

// Read fresh each time: getSession refreshes the token when it is about to expire.
async function auth_header() {
  const { data } = await create_browser_supabase().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not signed in");
  return { Authorization: `Bearer ${token}` };
}

async function request_failed(response: Response, action: string) {
  const body = await response.json().catch(() => null);
  return new Error(`${action} failed: ${response.status} ${body?.error ?? ""}`.trim());
}

// null when nothing has been saved under this key yet.
export async function fetch_user_data(key: string): Promise<SavedData | null> {
  const response = await fetch(`${API}/${encodeURIComponent(key)}`, { headers: await auth_header() });
  if (!response.ok) throw await request_failed(response, "Loading saved data");
  return response.json();
}

export async function save_user_data(key: string, data: unknown): Promise<{ updated_at: string }> {
  const response = await fetch(`${API}/${encodeURIComponent(key)}`, {
    method: "PUT",
    headers: { ...(await auth_header()), "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw await request_failed(response, "Saving");
  return response.json();
}
