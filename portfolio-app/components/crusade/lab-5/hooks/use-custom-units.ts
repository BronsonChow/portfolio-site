"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Unit } from "@/components/crusade/lab-5/lib/data";
import { create_local_store } from "@/lib/local-store";
import { delete_unit_notes } from "@/components/crusade/lab-5/hooks/use-unit-notes";
import { mark_dirty } from "@/components/crusade/lab-5/lib/sync-state";

const EMPTY: Unit[] = [];

// Copies of a unit get the next free number: "Boyz", "Boyz (2)", "Boyz (3)"
function number_duplicates(units: Unit[]): Unit[] {
  const taken = new Set(units.map((unit) => unit.name));
  const seen = new Set<string>();
  return units.map((unit) => {
    if (!seen.has(unit.name)) {
      seen.add(unit.name);
      return unit;
    }
    const base = unit.name.replace(/ \(\d+\)$/, "");
    let number = 2;
    while (taken.has(`${base} (${number})`)) number++;
    const name = `${base} (${number})`;
    taken.add(name);
    return { ...unit, name };
  });
}

export function parse_units(data: unknown): Unit[] {
  return Array.isArray(data) ? number_duplicates(data as Unit[]) : EMPTY;
}

const store = create_local_store<Unit[]>("crusade-custom-units-lab5", EMPTY, parse_units);

export const read_units = store.read;
export const replace_units = store.write;

function next_id(units: Unit[]) {
  const highest = units.reduce((max, unit) => Math.max(max, unit.id), 0);
  return Math.max(Date.now(), highest + 1);
}

export function set_section_hidden(section: string, hidden: boolean, unit_id?: number) {
  store.write(
    store.read().map((unit) => {
      if (unit_id !== undefined && unit.id !== unit_id) return unit;
      const others = (unit.hidden_sections ?? []).filter((key) => key !== section);
      return { ...unit, hidden_sections: hidden ? [...others, section] : others };
    }),
  );
  mark_dirty();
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
