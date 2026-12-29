"use client";

import { useCallback, useSyncExternalStore } from "react";
import { mark_dirty } from "@/components/crusade/sheet/lib/sync-state";

export const ARMY_NOTES_ID = 0;

const KEY_PREFIX = "crusade-notes:";
const listeners = new Set<() => void>();
const memory = new Map<string, string>();

function subscribe(listener: () => void) {
  const on_storage = (e: StorageEvent) => {
    if (e.key) memory.delete(e.key);
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", on_storage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", on_storage);
  };
}

function read(key: string) {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function delete_unit_notes(unit_ids: Iterable<number>) {
  for (const unit_id of unit_ids) {
    const key = KEY_PREFIX + unit_id;
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      
    }
  }
  listeners.forEach((listener) => listener());
}

function note_keys() {
  const keys = new Set([...memory.keys()].filter((key) => key.startsWith(KEY_PREFIX)));
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(KEY_PREFIX)) keys.add(key);
    }
  } catch {}
  return [...keys];
}

// For cloud sync: every unit's notes, keyed by unit id.
export function read_all_notes(): Record<string, string> {
  const notes: Record<string, string> = {};
  for (const key of note_keys()) {
    const text = read(key);
    if (text !== null) notes[key.slice(KEY_PREFIX.length)] = text;
  }
  return notes;
}

// For cloud sync: replacing doesn't mark the data as changed.
export function replace_all_notes(notes: Record<string, string>) {
  for (const key of note_keys()) {
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {}
  }
  for (const [unit_id, text] of Object.entries(notes)) {
    const key = KEY_PREFIX + unit_id;
    try {
      localStorage.setItem(key, text);
    } catch {
      memory.set(key, text);
    }
  }
  listeners.forEach((listener) => listener());
}

export function useUnitNotes(unit_id: number, fallback = "") {
  const key = KEY_PREFIX + unit_id;

  const notes = useSyncExternalStore(
    subscribe,
    () => read(key) ?? fallback,
    () => fallback,
  );

  const set_notes = useCallback(
    (text: string) => {
      try {
        localStorage.setItem(key, text);
        memory.delete(key);
      } catch {
        memory.set(key, text);
      }
      listeners.forEach((listener) => listener());
      mark_dirty();
    },
    [key],
  );

  return [notes, set_notes] as const;
}
