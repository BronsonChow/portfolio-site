// Each user's locked shrimp and randomize count, kept in localStorage and synced to their account.

import { useSyncExternalStore } from "react";
import { fetch_user_data, save_user_data } from "@/components/crusade/lab-5/lib/cloud-api";
import { create_local_store } from "@/lib/local-store";
import { parse_shrimp, shrimp_data, type Shrimp } from "@/lib/shrimp-colors";
import { useAccountSync } from "@/lib/use-account-sync";

const DATA_KEY = "profile-icon";

type SavedIcon = { locked: Shrimp | null; count: number };
type LocalIcon = SavedIcon & { unsaved_rolls: number; unsaved_locks: number };

const whole = (value: unknown) => (Number.isSafeInteger(value) ? Math.max(0, value as number) : 0);

function parse_icon(data: unknown): LocalIcon {
  const icon = (data ?? {}) as Partial<LocalIcon>;
  return {
    locked: parse_shrimp(icon.locked),
    count: whole(icon.count),
    unsaved_rolls: whole(icon.unsaved_rolls),
    unsaved_locks: whole(icon.unsaved_locks),
  };
}

const store = create_local_store<Record<string, LocalIcon>>("profile-icons", {}, (data) =>
  Object.fromEntries(Object.entries(data ?? {}).map(([user_id, icon]) => [user_id, parse_icon(icon)])),
);

// Where the icon was kept before it was synced
const old_locked_store = create_local_store<Shrimp | null>("locked-shrimp", null, parse_shrimp);
const old_count_store = create_local_store<Record<string, unknown>>("shrimp-counts", {}, (data) => ({ ...(data as object) }));

function read_icon(user_id: string): LocalIcon {
  const icon = store.read()[user_id];
  if (icon) return icon;
  const count = whole(old_count_store.read()[user_id]);
  return { locked: old_locked_store.read(), count, unsaved_rolls: count, unsaved_locks: 0 };
}

function write_icon(user_id: string, icon: LocalIcon) {
  store.write({ ...store.read(), [user_id]: icon });
  // The old lock was shared by the whole browser, so only the first account to use it keeps it
  if (old_locked_store.read()) old_locked_store.write(null);
}

async function sync(user_id: string) {
  const row = await fetch_user_data(DATA_KEY);
  const saved = row && parse_icon(row.data);
  const local = read_icon(user_id);

  // Rolls are added to the account's count, so rolls from two devices both count
  const merged: SavedIcon = {
    locked: saved && local.unsaved_locks === 0 ? saved.locked : local.locked,
    count: (saved?.count ?? 0) + local.unsaved_rolls,
  };
  if (!saved || local.unsaved_rolls > 0 || local.unsaved_locks > 0) {
    await save_user_data(DATA_KEY, { locked: merged.locked && shrimp_data(merged.locked), count: merged.count });
  }

  // Keep anything that changed while this was saving
  const now = read_icon(user_id);
  const unsaved_rolls = now.unsaved_rolls - local.unsaved_rolls;
  const unsaved_locks = now.unsaved_locks - local.unsaved_locks;
  write_icon(user_id, {
    locked: unsaved_locks > 0 ? now.locked : merged.locked,
    count: merged.count + unsaved_rolls,
    unsaved_rolls,
    unsaved_locks,
  });
}

export function useProfileIcon(user_id: string) {
  useSyncExternalStore(store.subscribe, store.read, store.read);
  const { locked, count } = read_icon(user_id);
  const { sync_soon, sync_now } = useAccountSync(DATA_KEY, user_id, sync);

  const change = (icon: LocalIcon) => {
    write_icon(user_id, icon);
    sync_soon();
  };

  return {
    locked,
    count,
    count_roll: () => {
      const icon = read_icon(user_id);
      change({ ...icon, count: icon.count + 1, unsaved_rolls: icon.unsaved_rolls + 1 });
    },
    set_locked: (shrimp: Shrimp | null) => {
      const icon = read_icon(user_id);
      change({ ...icon, locked: shrimp, unsaved_locks: icon.unsaved_locks + 1 });
    },
    // Call before signing out, while there's still a token to save with
    save_now: async () => {
      const icon = read_icon(user_id);
      if (icon.unsaved_rolls > 0 || icon.unsaved_locks > 0) await sync_now();
    },
  };
}
