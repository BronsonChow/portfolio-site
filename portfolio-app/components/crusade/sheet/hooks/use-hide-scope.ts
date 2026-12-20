"use client";

import { useSyncExternalStore } from "react";
import { create_local_store } from "@/lib/local-store";

export type HideScope = "individual" | "army";

const store = create_local_store<HideScope>("crusade-lab5-hide-scope", "individual", (data) =>
  data === "army" ? "army" : "individual",
);

export const read_hide_scope = store.read;

export function useHideScope() {
  const scope = useSyncExternalStore(store.subscribe, store.read, () => "individual" as const);
  return [scope, store.write] as const;
}
