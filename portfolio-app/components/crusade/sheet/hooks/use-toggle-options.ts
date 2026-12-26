"use client";

import { useSyncExternalStore } from "react";
import { create_local_store } from "@/lib/local-store";

type Choice<T extends string> = { value: T; label: string };

// The first choice is the default
function create_toggle_option<T extends string>(key: string, title: string, choices: readonly [Choice<T>, ...Choice<T>[]]) {
  const fallback = choices[0].value;
  const store = create_local_store<T>(key, fallback, (data) => choices.find((choice) => choice.value === data)?.value ?? fallback);
  return { title, choices, fallback, ...store };
}

export type ToggleOption<T extends string> = ReturnType<typeof create_toggle_option<T>>;

export function useToggleOption<T extends string>(option: ToggleOption<T>) {
  return useSyncExternalStore(option.subscribe, option.read, () => option.fallback);
}

export const hide_scope = create_toggle_option("crusade-hide-scope", "Unit Details - Apply hide to all units", [
  { value: "individual", label: "Individual" },
  { value: "army", label: "Army" },
]);
