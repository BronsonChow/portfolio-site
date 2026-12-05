"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Unit } from "@/data/crusade";
import { delete_unit_notes } from "@/hooks/use-unit-notes";

const KEY = "crusade-custom-units";
const EMPTY: Unit[] = [];
const listeners = new Set<() => void>();

let memory: string | null = null;
let cached_raw: string | null = null;
let cached_units: Unit[] = EMPTY;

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

function read(): Unit[] {
  const raw = read_raw();
  if (raw === cached_raw) return cached_units;

  let units = EMPTY;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) units = parsed as Unit[];
    } catch {
      console.warn(`Ignoring unreadable "${KEY}" in localStorage`);
    }
  }
  cached_raw = raw;
  cached_units = units;
  return units;
}

function write(units: Unit[]) {
  const raw = JSON.stringify(units);
  try {
    localStorage.setItem(KEY, raw);
    memory = null;
  } catch {
    memory = raw;
  }
  listeners.forEach((listener) => listener());
}

function next_id(units: Unit[]) {
  const highest = units.reduce((max, unit) => Math.max(max, unit.id), 0);
  return Math.max(Date.now(), highest + 1);
}

export function useCustomUnits() {
  const custom_units = useSyncExternalStore(subscribe, read, () => EMPTY);

  const add_unit = useCallback((unit: Omit<Unit, "id">) => {
    const units = read();
    const created: Unit = { ...unit, id: next_id(units) };
    write([...units, created]);
    return created;
  }, []);

  const update_unit = useCallback((unit: Unit) => {
    write(read().map((current) => (current.id === unit.id ? unit : current)));
  }, []);

  const remove_unit = useCallback((id: number) => {
    write(read().filter((unit) => unit.id !== id));
    delete_unit_notes([id]);
  }, []);

  const remove_units = useCallback((ids: Iterable<number>) => {
    const removed = new Set(ids);
    write(read().filter((unit) => !removed.has(unit.id)));
    delete_unit_notes(removed);
  }, []);

  const remove_all = useCallback(() => {
    const ids = read().map((unit) => unit.id);
    write(EMPTY);
    delete_unit_notes(ids);
  }, []);

  return { custom_units, add_unit, update_unit, remove_unit, remove_units, remove_all };
}
