"use client";

import type { ReactNode } from "react";
import { set_section_hidden } from "@/components/crusade/sheet/hooks/use-custom-units";
import { hide_scope, useToggleOption } from "@/components/crusade/sheet/hooks/use-toggle-options";

type SectionToggleProps = {
  unit_id: number;
  section: string;
  title: string;
  hide: boolean;
  unit_only?: boolean;
  className: string;
  children: ReactNode;
};

export default function SectionToggle({ unit_id, section, title, hide, unit_only, className, children }: SectionToggleProps) {
  const scope = useToggleOption(hide_scope);
  const for_army = scope === "army" && !unit_only;
  const label = `${hide ? "Hide" : "Show"} ${title}${for_army ? " on all units" : ""}`;

  return (
    <button
      type="button"
      className={className}
      onClick={() => set_section_hidden(section, hide, for_army ? undefined : unit_id)}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}
