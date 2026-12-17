// Each user's saved shrimp, kept in localStorage and synced to their account.

import { useSyncExternalStore } from "react";
import { fetch_user_data, save_user_data } from "@/components/crusade/lab-5/lib/cloud-api";
import { create_local_store } from "@/lib/local-store";
import { parse_shrimp, shrimp_data, type Shrimp } from "@/lib/shrimp-colors";
import { useAccountSync } from "@/lib/use-account-sync";

const DATA_KEY = "shrimp-scrapbook";

// added and removed are the ids of changes the account doesn't have yet
type Scrapbook = { shrimp: Shrimp[]; added: string[]; removed: string[] };

const empty: Scrapbook = { shrimp: [], added: [], removed: [] };

export const shrimp_id = ({ colors, is_dragon }: Shrimp) => `${colors.color} ${is_dragon}`;

// Every shrimp from both lists, without repeats
function merge(first: Shrimp[], second: Shrimp[]) {
  return [...new Map([...first, ...second].map((shrimp) => [shrimp_id(shrimp), shrimp])).values()];
}

const without = (ids: string[], gone: string[]) => ids.filter((id) => !gone.includes(id));
const parse_ids = (ids: unknown) => (Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []);
const has_changes = ({ added, removed }: Scrapbook) => added.length > 0 || removed.length > 0;

function parse_scrapbook(data: unknown): Scrapbook {
  // unsaved is how older saves marked new shrimp, without saying which ones
  const { shrimp, added, removed, unsaved } = (data ?? {}) as Partial<Scrapbook> & { unsaved?: number };
  const valid = Array.isArray(shrimp) ? shrimp.map(parse_shrimp).filter((item) => item !== null) : [];
  return { shrimp: merge(valid, []), added: unsaved ? valid.map(shrimp_id) : parse_ids(added), removed: parse_ids(removed) };
}

// The account's shrimp with this browser's changes made to them
function apply_changes(account: Shrimp[], { shrimp, added, removed }: Scrapbook) {
  return merge(
    account.filter((item) => !removed.includes(shrimp_id(item))),
    shrimp.filter((item) => added.includes(shrimp_id(item))),
  );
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
  const synced = apply_changes(account, local);
  if (has_changes(local)) await save_user_data(DATA_KEY, { shrimp: synced.map(shrimp_data) });

  // Keep anything that changed while this was saving
  const now = read_scrapbook(user_id);
  const left = { ...now, added: without(now.added, local.added), removed: without(now.removed, local.removed) };
  write_scrapbook(user_id, { ...left, shrimp: apply_changes(synced, left) });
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
      const id = shrimp_id(shrimp);
      write_scrapbook(user_id, {
        shrimp: merge(scrapbook.shrimp, [{ ...shrimp, result: null }]),
        added: [...without(scrapbook.added, [id]), id],
        removed: without(scrapbook.removed, [id]),
      });
      sync_soon();
    },
    remove: (ids: string[]) => {
      const scrapbook = read_scrapbook(user_id);
      write_scrapbook(user_id, {
        shrimp: scrapbook.shrimp.filter((item) => !ids.includes(shrimp_id(item))),
        added: without(scrapbook.added, ids),
        removed: [...without(scrapbook.removed, ids), ...ids],
      });
      sync_soon();
    },
    // Call before signing out, while there's still a token to save with
    save_now: async () => {
      if (has_changes(read_scrapbook(user_id))) await sync_now();
    },
  };
}
