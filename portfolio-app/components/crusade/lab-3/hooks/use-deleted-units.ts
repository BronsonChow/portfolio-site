"use client";

import { useCallback, useSyncExternalStore } from "react";
import { create_local_store } from "@/lib/local-store";
import { delete_unit_notes } from "@/components/crusade/lab-3/hooks/use-unit-notes";

const EMPTY: ReadonlySet<number> = new Set();

const store = create_local_store<ReadonlySet<number>>(
  "crusade-deleted-unit-ids-lab3",
  EMPTY,
  (data) => (Array.isArray(data) ? new Set(data.filter((id): id is number => typeof id === "number")) : EMPTY),
  (ids) => [...ids],
);

export function useDeletedUnits() {
  const deleted_ids = useSyncExternalStore(store.subscribe, store.read, () => EMPTY);

  const delete_units = useCallback((ids: Iterable<number>) => {
    const deleted = [...ids];
    store.write(new Set([...store.read(), ...deleted]));
    delete_unit_notes(deleted);
  }, []);

  return { deleted_ids, delete_units };
}
