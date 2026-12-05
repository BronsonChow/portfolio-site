"use client";

import { useCallback, useSyncExternalStore } from "react";
import { delete_unit_notes } from "@/hooks/use-unit-notes";

const KEY = "crusade-deleted-unit-ids";
const EMPTY: ReadonlySet<number> = new Set();
const listeners = new Set<() => void>();

let memory: string | null = null;
let cached_raw: string | null = null;
let cached_ids: ReadonlySet<number> = EMPTY;

function subscribe(listener: () => void) {
  const on_storage = (e: StorageEvent) => {
    if (e.key !== null && e.key !== KEY) return;
    memory = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", on_storage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", on_storage);
  };
}

function read_raw() {
  if (memory !== null) return memory;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function read(): ReadonlySet<number> {
  const raw = read_raw();
  if (raw === cached_raw) return cached_ids;

  let ids = EMPTY;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) ids = new Set(parsed.filter((id): id is number => typeof id === "number"));
    } catch {
      console.warn(`Ignoring unreadable "${KEY}" in localStorage`);
    }
  }
  cached_raw = raw;
  cached_ids = ids;
  return ids;
}

function write(ids: ReadonlySet<number>) {
  const raw = JSON.stringify([...ids]);
  try {
    localStorage.setItem(KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

export function useDeletedUnits() {
  const deleted_ids = useSyncExternalStore(subscribe, read, () => EMPTY);

  const delete_units = useCallback((ids: Iterable<number>) => {
    const deleted = [...ids];
    write(new Set([...read(), ...deleted]));
    delete_unit_notes(deleted);
  }, []);

  const restore_all = useCallback(() => {
    write(EMPTY);
  }, []);

  return { deleted_ids, delete_units, restore_all };
}
