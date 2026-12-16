// Each user's locked shrimp and randomize count, kept in localStorage and synced to their account.

import { useEffect, useRef, useSyncExternalStore } from "react";
import { fetch_user_data, save_user_data } from "@/components/crusade/lab-5/lib/cloud-api";
import { create_local_store } from "@/lib/local-store";
import { parse_shrimp, type Shrimp } from "@/lib/shrimp-colors";

const DATA_KEY = "profile-icon";
const SAVE_DELAY_MS = 1500;
const SIGN_OUT_WAIT_MS = 3000;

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
    const locked = merged.locked && { colors: merged.locked.colors, star: merged.locked.star, is_dragon: merged.locked.is_dragon };
    await save_user_data(DATA_KEY, { locked, count: merged.count });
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

// One sync at a time across every tab, so no roll is sent twice. A failed one is retried on the next change or visit.
async function sync_icon(user_id: string) {
  try {
    // Browsers only have locks on https and localhost
    if (navigator.locks) await navigator.locks.request("profile-icon-sync", () => sync(user_id));
    else await sync(user_id);
  } catch {}
}

export function useProfileIcon(user_id: string) {
  useSyncExternalStore(store.subscribe, store.read, store.read);
  const { locked, count } = read_icon(user_id);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    sync_icon(user_id);
    return () => clearTimeout(timer.current);
  }, [user_id]);

  const change = (icon: LocalIcon) => {
    write_icon(user_id, icon);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => sync_icon(user_id), SAVE_DELAY_MS);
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
      if (icon.unsaved_rolls === 0 && icon.unsaved_locks === 0) return;
      clearTimeout(timer.current);
      await Promise.race([sync_icon(user_id), new Promise((resolve) => setTimeout(resolve, SIGN_OUT_WAIT_MS))]);
    },
  };
}
