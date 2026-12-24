"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY_PREFIX = "crusade-notes-lab2:";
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
    },
    [key],
  );

  return [notes, set_notes] as const;
}
