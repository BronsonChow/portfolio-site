"use client";

import { useMemo, useState } from "react";
import CrusadeSheet from "@/components/CrusadeSheet";
import Sidebar from "@/components/Sidebar";
import AddUnitModal from "@/components/AddUnitModal";
import ConfirmDialog from "@/components/ConfirmDialog";
import type { Unit } from "@/data/crusade";
import { useCustomUnits } from "@/hooks/use-custom-units";
import { useDeletedUnits } from "@/hooks/use-deleted-units";

export default function CrusadeWorkspace({ units: sample_units }: { units: Unit[] }) {
  const { custom_units, add_unit, remove_all } = useCustomUnits();
  const { deleted_ids, delete_units } = useDeletedUnits();
  const units = useMemo(
    () => [...sample_units.filter((unit) => !deleted_ids.has(unit.id)), ...custom_units],
    [sample_units, deleted_ids, custom_units],
  );
  const [hidden_ids, set_hidden_ids] = useState<ReadonlySet<number>>(new Set());
  const [adding_unit, set_adding_unit] = useState(false);
  const [confirming_delete_all, set_confirming_delete_all] = useState(false);

  const delete_all = () => {
    delete_units(sample_units.map((unit) => unit.id));
    remove_all();
    set_hidden_ids(new Set());
    set_confirming_delete_all(false);
  };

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
        on_add_unit={() => set_adding_unit(true)}
        on_delete_all={() => set_confirming_delete_all(true)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <CrusadeSheet units={units} hidden_ids={hidden_ids} />
      </div>
      <AddUnitModal
        open={adding_unit}
        on_discard={() => set_adding_unit(false)}
        on_submit={(unit) => {
          add_unit(unit);
          set_adding_unit(false);
        }}
      />
      <ConfirmDialog
        open={confirming_delete_all}
        message="Are you sure you want to delete all units? This can't be undone."
        on_confirm={delete_all}
        on_cancel={() => set_confirming_delete_all(false)}
      />
    </>
  );
}
