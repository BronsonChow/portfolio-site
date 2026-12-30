"use client";

import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDumpster } from "@fortawesome/free-solid-svg-icons";
import CrusadeSheet from "@/components/crusade/sheet/components/CrusadeSheet";
import Sidebar from "@/components/crusade/sheet/components/Sidebar";
import AddUnitModal from "@/components/crusade/sheet/components/AddUnitModal";
import SearchUnitModal from "@/components/crusade/sheet/components/SearchUnitModal";
import AddFromListModal from "@/components/crusade/sheet/components/AddFromListModal";
import EditUnitModal from "@/components/crusade/sheet/components/EditUnitModal";
import AdvToggleOptModal from "@/components/crusade/sheet/components/AdvToggleOptModal";
import SyncStatus from "@/components/crusade/sheet/components/SyncStatus";
import ConfirmDialog from "@/components/general/ConfirmDialog";
import { sheet_unit_to_unit } from "@/components/crusade/sheet/lib/data";
import { styles } from "@/components/crusade/sheet/lib/styles";
import { set_units_hidden, useCustomUnits } from "@/components/crusade/sheet/hooks/use-custom-units";

const EMPTY_IDS: ReadonlySet<number> = new Set();

function toggled(ids: ReadonlySet<number>, id: number) {
  const next = new Set(ids);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

export default function CrusadeWorkspace() {
  const { custom_units, add_unit, add_units, remove_units, remove_all } = useCustomUnits();
  const units = useMemo(
    () => custom_units.toSorted((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })),
    [custom_units],
  );
  const hidden_ids = useMemo(() => new Set(units.filter((unit) => unit.hidden).map((unit) => unit.id)), [units]);
  const [toggle_options_open, set_toggle_options_open] = useState(false);
  const [adding_unit, set_adding_unit] = useState(false);
  const [searching_unit, set_searching_unit] = useState(false);
  const [adding_from_list, set_adding_from_list] = useState(false);
  const [confirming_delete_all, set_confirming_delete_all] = useState(false);
  const [editing_id, set_editing_id] = useState<number>();
  const [editing, set_editing] = useState(false);
  const editing_unit = units.find((unit) => unit.id === editing_id);

  const [delete_mode, set_delete_mode] = useState(false);
  const [selected_ids, set_selected_ids] = useState<ReadonlySet<number>>(EMPTY_IDS);
  const [confirming_delete_selected, set_confirming_delete_selected] = useState(false);

  const selected_units = units.filter((unit) => selected_ids.has(unit.id));

  const exit_delete_mode = () => {
    set_delete_mode(false);
    set_selected_ids(EMPTY_IDS);
  };

  const toggle_delete_mode = () => {
    if (delete_mode) exit_delete_mode();
    else set_delete_mode(true);
  };

  const toggle_selected = (id: number) => set_selected_ids((current) => toggled(current, id));

  const delete_selected = () => {
    const ids = new Set(selected_units.map((unit) => unit.id));
    remove_units(ids);
    set_confirming_delete_selected(false);
    exit_delete_mode();
  };

  const delete_all = () => {
    remove_all();
    set_confirming_delete_all(false);
    exit_delete_mode();
  };

  const toggle_unit = (id: number) => set_units_hidden([id], !hidden_ids.has(id));

  const toggle_all = () => set_units_hidden(units.map((unit) => unit.id), hidden_ids.size === 0);

  return (
    <>
      <Sidebar
        units={units}
        hidden_ids={hidden_ids}
        on_toggle_unit={toggle_unit}
        on_toggle_all={toggle_all}
        on_toggle_options={() => set_toggle_options_open(true)}
        on_add_unit={() => set_adding_unit(true)}
        on_add_from_list={() => set_adding_from_list(true)}
        on_search_unit={() => set_searching_unit(true)}
        on_edit_unit={(id) => {
          set_editing_id(id);
          set_editing(true);
        }}
        on_delete_all={() => set_confirming_delete_all(true)}
        delete_mode={delete_mode}
        on_toggle_delete_mode={toggle_delete_mode}
      />
      <div className={styles.workspace_main}>
        <CrusadeSheet
          units={units}
          hidden_ids={hidden_ids}
          delete_mode={delete_mode}
          selected_ids={selected_ids}
          on_toggle_select={toggle_selected}
        />

        {delete_mode && (
          <div className={styles.delete_bar}>
            <button
              type="button"
              className={styles.delete_button}
              onClick={() => set_confirming_delete_selected(true)}
              disabled={selected_units.length === 0}
            >
              <FontAwesomeIcon icon={faDumpster} className={styles.delete_button_icon} />
              Delete Selected ({selected_units.length})
            </button>
          </div>
        )}
      </div>
      <SyncStatus />
      <AdvToggleOptModal open={toggle_options_open} on_close={() => set_toggle_options_open(false)} />
      <AddUnitModal
        open={adding_unit}
        on_discard={() => set_adding_unit(false)}
        on_submit={(unit) => {
          add_unit(unit);
          set_adding_unit(false);
        }}
      />
      <SearchUnitModal
        open={searching_unit}
        on_close={() => set_searching_unit(false)}
        on_submit={(unit, details, quantity) => {
          add_units(Array.from({ length: quantity }, () => sheet_unit_to_unit(unit, details)));
          set_searching_unit(false);
        }}
      />
      <AddFromListModal
        open={adding_from_list}
        on_close={() => set_adding_from_list(false)}
        on_submit={(new_units) => {
          add_units(new_units);
          set_adding_from_list(false);
        }}
      />
      <EditUnitModal open={editing} unit={editing_unit} on_close={() => set_editing(false)} />
      <ConfirmDialog
        open={confirming_delete_all}
        message="Are you sure you want to delete all units? This can't be undone."
        on_confirm={delete_all}
        on_cancel={() => set_confirming_delete_all(false)}
      />
      <ConfirmDialog
        open={confirming_delete_selected}
        message="Delete the following units? This can't be undone."
        on_confirm={delete_selected}
        on_cancel={() => set_confirming_delete_selected(false)}
      >
        <ul className={styles.confirm_list}>
          {selected_units.map((unit) => (
            <li key={unit.id}>{unit.name}</li>
          ))}
        </ul>
      </ConfirmDialog>
    </>
  );
}
