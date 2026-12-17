// Each user's saved shrimp, kept in localStorage and synced to their account.

import { useSyncExternalStore } from "react";
import { fetch_user_data, save_user_data } from "@/components/crusade/lab-5/lib/cloud-api";
import { create_local_store } from "@/lib/local-store";
import { parse_shrimp, shrimp_data, type Shrimp } from "@/lib/shrimp-colors";
import { useAccountSync } from "@/lib/use-account-sync";

const DATA_KEY = "shrimp-scrapbook";

type Scrapbook = { shrimp: Shrimp[]; unsaved: number };

const empty: Scrapbook = { shrimp: [], unsaved: 0 };

const shrimp_id = ({ colors, is_dragon }: Shrimp) => `${colors.color} ${is_dragon}`;

// Every shrimp from both lists, without repeats
function merge(first: Shrimp[], second: Shrimp[]) {
  return [...new Map([...first, ...second].map((shrimp) => [shrimp_id(shrimp), shrimp])).values()];
}

function parse_scrapbook(data: unknown): Scrapbook {
  const { shrimp, unsaved } = (data ?? {}) as Partial<Scrapbook>;
  const valid = Array.isArray(shrimp) ? shrimp.map(parse_shrimp).filter((item) => item !== null) : [];
  return { shrimp: merge(valid, []), unsaved: Number.isSafeInteger(unsaved) ? Math.max(0, unsaved!) : 0 };
}

const store = create_local_store<Record<string, Scrapbook>>("shrimp-scrapbooks", {}, (data) =>
  Object.fromEntries(Object.entries(data ?? {}).map(([user_id, scrapbook]) => [user_id, parse_scrapbook(scrapbook)])),
);

const read_scrapbook = (user_id: string) => store.read()[user_id] ?? empty;
const write_scrapbook = (user_id: string, scrapbook: Scrapbook) => store.write({ ...store.read(), [user_id]: scrapbook });

async function sync(user_id: string) {
  const row = await fetch_user_data(DATA_KEY);
  const account = parse_scrapbook(row?.data).shrimp;
  const local = read_scrapbook(user_id);
  const merged = merge(account, local.shrimp);
  if (merged.length > account.length) await save_user_data(DATA_KEY, { shrimp: merged.map(shrimp_data) });

  // Keep anything that was added while this was saving
  const now = read_scrapbook(user_id);
  write_scrapbook(user_id, { shrimp: merge(merged, now.shrimp), unsaved: now.unsaved - local.unsaved });
}

export function useShrimpScrapbook(user_id: string) {
  useSyncExternalStore(store.subscribe, store.read, store.read);
  const { shrimp: saved } = read_scrapbook(user_id);
  const { sync_soon, sync_now } = useAccountSync(DATA_KEY, user_id, sync);

  return {
    saved,
    has: (shrimp: Shrimp) => saved.some((item) => shrimp_id(item) === shrimp_id(shrimp)),
    add: (shrimp: Shrimp) => {
      const scrapbook = read_scrapbook(user_id);
      const item = { ...shrimp, result: null };
      write_scrapbook(user_id, { shrimp: merge(scrapbook.shrimp, [item]), unsaved: scrapbook.unsaved + 1 });
      sync_soon();
    },
    // Call before signing out, while there's still a token to save with
    save_now: async () => {
      if (read_scrapbook(user_id).unsaved > 0) await sync_now();
    },
  };
}
