"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Unit } from "@/components/crusade/lab-5/data";
import { create_local_store } from "@/lib/local-store";
import { delete_unit_notes } from "@/components/crusade/lab-5/hooks/use-unit-notes";
import { mark_dirty } from "@/components/crusade/lab-5/sync-state";

const EMPTY: Unit[] = [];

export function parse_units(data: unknown): Unit[] {
  return Array.isArray(data) ? (data as Unit[]) : EMPTY;
}

const store = create_local_store<Unit[]>("crusade-custom-units-lab5", EMPTY, parse_units);

export const read_units = store.read;
export const replace_units = store.write;

function next_id(units: Unit[]) {
  const highest = units.reduce((max, unit) => Math.max(max, unit.id), 0);
  return Math.max(Date.now(), highest + 1);
}

export function useCustomUnits() {
  const custom_units = useSyncExternalStore(store.subscribe, store.read, () => EMPTY);

  const add_units = useCallback((new_units: Omit<Unit, "id">[]) => {
    const units = store.read();
    const first_id = next_id(units);
    const created: Unit[] = new_units.map((unit, i) => ({ ...unit, id: first_id + i }));
    store.write([...units, ...created]);
    mark_dirty();
    return created;
  }, []);

  const add_unit = useCallback((unit: Omit<Unit, "id">) => add_units([unit])[0], [add_units]);

  // Kept for a future "edit unit" feature.
  // const update_unit = useCallback((unit: Unit) => {
  //   store.write(store.read().map((current) => (current.id === unit.id ? unit : current)));
  // }, []);

  const remove_units = useCallback((ids: Iterable<number>) => {
    const removed = new Set(ids);
    store.write(store.read().filter((unit) => !removed.has(unit.id)));
    delete_unit_notes(removed);
    mark_dirty();
  }, []);

  const remove_all = useCallback(() => {
    const ids = store.read().map((unit) => unit.id);
    store.write(EMPTY);
    delete_unit_notes(ids);
    mark_dirty();
  }, []);

  return { custom_units, add_unit, add_units, remove_units, remove_all };
}
