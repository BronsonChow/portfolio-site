"use client";

import { useState } from "react";
import CrusadeSheet from "@/components/CrusadeSheet";
import Sidebar from "@/components/Sidebar";
import type { Unit } from "@/data/crusade";

export default function CrusadeWorkspace({ units }: { units: Unit[] }) {
  const [hidden_ids, set_hidden_ids] = useState<ReadonlySet<number>>(new Set());

  const toggle_unit = (id: number) => {
    set_hidden_ids((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggle_all = () => {
    set_hidden_ids((current) =>
      current.size > 0 ? new Set() : new Set(units.map((unit) => unit.id)),
    );
  };

  return (
    <>
      <Sidebar
        units={units}
        hidden_ids={hidden_ids}
        on_toggle_unit={toggle_unit}
        on_toggle_all={toggle_all}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <CrusadeSheet units={units} hidden_ids={hidden_ids} />
      </div>
    </>
  );
}
