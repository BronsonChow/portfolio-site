"use client";

import { useCallback, useSyncExternalStore } from "react";
import { base_name, type Unit } from "@/components/crusade/sheet/lib/data";
import { create_local_store } from "@/lib/local-store";
import { hide_scope } from "@/components/crusade/sheet/hooks/use-toggle-options";
import { delete_unit_notes } from "@/components/crusade/sheet/hooks/use-unit-notes";
import { mark_dirty } from "@/components/crusade/sheet/lib/sync-state";

const EMPTY: Unit[] = [];

function number_duplicates(units: Unit[]): Unit[] {
  const taken = new Set(units.map((unit) => unit.name));
  const seen = new Set<string>();
  return units.map((unit) => {
    if (!seen.has(unit.name)) {
      seen.add(unit.name);
      return unit;
    }
    const base = base_name(unit.name);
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

const store = create_local_store<Unit[]>("crusade-custom-units", EMPTY, parse_units);

const army_hidden_store = create_local_store<string[]>("crusade-army-hidden-sections", [], (data) =>
  Array.isArray(data) ? data.filter((key) => typeof key === "string") : [],
);

export const read_units = store.read;
export const replace_units = store.write;

function next_id(units: Unit[]) {
  const highest = units.reduce((max, unit) => Math.max(max, unit.id), 0);
  return Math.max(Date.now(), highest + 1);
}

function with_section(sections: string[], section: string, hidden: boolean) {
  const others = sections.filter((key) => key !== section);
  return hidden ? [...others, section] : others;
}

export function set_section_hidden(section: string, hidden: boolean, unit_id?: number) {
  if (unit_id === undefined) army_hidden_store.write(with_section(army_hidden_store.read(), section, hidden));
  store.write(
    store.read().map((unit) =>
      unit_id === undefined || unit.id === unit_id
        ? { ...unit, hidden_sections: with_section(unit.hidden_sections ?? [], section, hidden) }
        : unit,
    ),
  );
  mark_dirty();
}

export function set_chosen_size(unit_id: number, index: number) {
  store.write(store.read().map((unit) => (unit.id === unit_id ? { ...unit, chosen_size: index } : unit)));
  mark_dirty();
}

export function set_add_on(unit_id: number, index: number, on: boolean) {
  store.write(
    store.read().map((unit) => {
      if (unit.id !== unit_id) return unit;
      const others = (unit.chosen_add_ons ?? []).filter((key) => key !== index);
      return { ...unit, chosen_add_ons: on ? [...others, index] : others };
    }),
  );
  mark_dirty();
}

export function update_unit(unit_id: number, changes: Partial<Omit<Unit, "id">>) {
  const units = store.read();
  const unit = units.find((item) => item.id === unit_id);
  if (!unit) return;
  store.write(number_duplicates([...units.filter((item) => item.id !== unit_id), { ...unit, ...changes }]));
  mark_dirty();
}

export function set_units_hidden(ids: Iterable<number>, hidden: boolean) {
  const changed = new Set(ids);
  store.write(store.read().map((unit) => (changed.has(unit.id) ? { ...unit, hidden: hidden || undefined } : unit)));
  mark_dirty();
}

export function apply_army_hidden() {
  const army_hidden = army_hidden_store.read();
  const units = store.read();
  if (units.every((unit) => army_hidden.every((key) => unit.hidden_sections?.includes(key)))) return;
  store.write(
    units.map((unit) => ({
      ...unit,
      hidden_sections: [...new Set([...(unit.hidden_sections ?? []), ...army_hidden])],
    })),
  );
  mark_dirty();
}

export function useCustomUnits() {
  const custom_units = useSyncExternalStore(store.subscribe, store.read, () => EMPTY);

  const add_units = useCallback((new_units: Omit<Unit, "id">[]) => {
    const units = store.read();
    const first_id = next_id(units);
    const hidden_sections = hide_scope.read() === "army" ? army_hidden_store.read() : [];
    const created: Unit[] = new_units.map((unit, i) => ({ ...unit, id: first_id + i, hidden_sections }));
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
