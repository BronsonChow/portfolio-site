"use client";

import { useId, useState, type ReactNode } from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faArrowUpFromBracket,
  faClipboardUser,
  faDumpsterFire,
  faMagnifyingGlassPlus,
  faMinus,
  faPenToSquare,
  faPlus,
  faSliders,
  faTableColumns,
  faTrash,
  faUserGear,
  faUserPlus,
  faUsersGear,
} from "@fortawesome/free-solid-svg-icons";
import type { Unit } from "@/components/crusade/sheet/lib/data";
import Caret from "@/components/general/Caret";
import SidebarTabContent, { type Tab } from "@/components/crusade/sheet/components/SidebarTabContent";

const styles = {
  aside: "noto-sidebar sticky top-sidebar-top z-20 flex h-sidebar-height shrink-0 flex-col overflow-hidden sidebar-border bg-sidebar/(--sidebar-opacity) text-sidebar-foreground backdrop-blur-sidebar transition-[width,margin-right] duration-(--collapse-duration) ease-in-out",
  aside_open: "-mr-sidebar-overlap w-sidebar-width",
  aside_closed: "w-sidebar-collapsed",

  header: "flex justify-end p-sidebar-padding",
  collapse_button: "inline-flex size-sidebar-icon-box shrink-0 items-center justify-center rounded-sidebar-item transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
  collapse_icon: "size-sidebar-icon transition-transform duration-(--collapse-duration)",
  collapse_icon_closed: "rotate-180",

  list: "flex flex-col gap-sidebar-gap overflow-y-auto overflow-x-hidden px-sidebar-padding pb-sidebar-padding",
  tab: "flex w-full items-center gap-sidebar-gap rounded-sidebar-item text-left font-sidebar text-sidebar-tab whitespace-nowrap transition-colors enabled:hover:bg-sidebar-option-hover focus-visible:outline-2 focus-visible:outline-ring aria-expanded:bg-sidebar-tab-open/(--sidebar-tab-open-opacity) disabled:cursor-not-allowed disabled:opacity-40",
  caret: "mr-sidebar-padding",
  caret_hidden: "opacity-0",

  dropdown: "grid transition-[grid-template-rows] duration-(--collapse-duration) ease-in-out",
  dropdown_open: "grid-rows-[1fr]",
  dropdown_closed: "grid-rows-[0fr]",
  dropdown_inner: "min-h-0 overflow-hidden",
  
  dropdown_list: "ml-sidebar-dropdown-indent flex flex-col gap-sidebar-dropdown-gap border-sidebar-dropdown py-sidebar-dropdown-gap pl-sidebar-padding",
  dropdown_item: "w-full rounded-sidebar-item text-left font-sidebar text-sidebar-item whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40",
  dropdown_item_shown: "enabled:hover:bg-sidebar-option-hover aria-pressed:bg-sidebar-option-pressed",
  dropdown_item_hidden: "bg-icon-button text-icon-button-foreground enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground",
  
  dropdown_unit: "sidebar-unit-border px-sidebar-unit-x py-sidebar-unit-y",
  dropdown_first_unit: "mt-sidebar-units-gap",
  dropdown_unit_shown: "bg-sidebar-unit/(--sidebar-unit-opacity) text-sidebar-unit-foreground enabled:hover:bg-sidebar-unit-hover/(--sidebar-unit-opacity)",
  dropdown_item_with_icon: "flex items-center gap-sidebar-padding px-sidebar-padding py-sidebar-dropdown-item-y",
  dropdown_icon: "size-sidebar-dropdown-icon shrink-0",
};

const units_tab = { title: "Toggle Army", icon: faUserGear, enabled: true };
const toggle_all = { title: "Toggle All", icon: faUsersGear };
const army_options = { title: "Advanced Toggle Options", icon: faSliders, enabled: true };

const add_tab = { title: "Add Units", icon: faPlus, enabled: true };
const add_one = { title: "Add One Manually", icon: faUserPlus, enabled: true };
const add_many = { title: "Add From List", icon: faClipboardUser, enabled: true };
const add_search = { title: "Search And Add", icon: faMagnifyingGlassPlus, enabled: true };

const edit_tab = { title: "Edit Units", icon: faPenToSquare };

const delete_tab = { title: "Delete Units", icon: faMinus, enabled: true };
const delete_select = { title: "Select Units to Delete", icon: faTrash, enabled: true };
const delete_all = { title: "Delete All Units", icon: faDumpsterFire };

const tabs_after_delete: (Tab & { enabled: boolean })[] = [
  { title: "Edit Layout", icon: faTableColumns, enabled: false },
  { title: "Import/Export", icon: faArrowUpFromBracket, enabled: false },
];

type DropdownItem = {
  title: string;
  icon: IconDefinition;
  enabled: boolean;
  on_click?: () => void;
  active?: boolean;
  tooltip?: string;
};

type SidebarProps = {
  units: Unit[];
  hidden_ids: ReadonlySet<number>;
  on_toggle_unit: (id: number) => void;
  on_toggle_all: () => void;
  on_toggle_options: () => void;
  on_add_unit: () => void;
  on_add_from_list: () => void;
  on_search_unit: () => void;
  on_edit_unit: (id: number) => void;
  on_delete_all: () => void;
  delete_mode: boolean;
  on_toggle_delete_mode: () => void;
};

export default function Sidebar({
  units,
  hidden_ids,
  on_toggle_unit,
  on_toggle_all,
  on_toggle_options,
  on_add_unit,
  on_add_from_list,
  on_search_unit,
  on_edit_unit,
  on_delete_all,
  delete_mode,
  on_toggle_delete_mode,
}: SidebarProps) {
  const [expanded, set_expanded] = useState(false);
  const [units_open, set_units_open] = useState(false);
  const [add_open, set_add_open] = useState(false);
  const [edit_open, set_edit_open] = useState(false);
  const [delete_open, set_delete_open] = useState(false);
  const units_id = useId();
  const add_id = useId();
  const edit_id = useId();
  const delete_id = useId();

  const toggle_dropdown = (open: boolean, set_open: (open: boolean) => void) => {
    if (!expanded) {
      set_expanded(true);
      set_open(true);
    } else {
      set_open(!open);
    }
  };

  const render_tab = (tab: Tab & { enabled: boolean }) => (
    <li key={tab.title}>
      <button
        type="button"
        className={styles.tab}
        disabled={!tab.enabled}
        title={expanded ? undefined : tab.title}
      >
        <SidebarTabContent {...tab} expanded={expanded} />
      </button>
    </li>
  );

  const render_dropdown_tab = (
    tab: Tab & { enabled: boolean },
    id: string,
    open: boolean,
    set_open: (open: boolean) => void,
    items: DropdownItem[],
    extra?: ReactNode,
  ) => {
    const visible = tab.enabled && expanded && open;
    return (
      <li>
        <button
          type="button"
          className={styles.tab}
          onClick={() => toggle_dropdown(open, set_open)}
          disabled={!tab.enabled}
          aria-expanded={visible}
          aria-controls={id}
          title={expanded ? undefined : tab.title}
        >
          <SidebarTabContent {...tab} expanded={expanded} />
          <Caret size="size-sidebar-caret" className={`${styles.caret} ${expanded ? "" : styles.caret_hidden}`} />
        </button>

        <div
          id={id}
          className={`${styles.dropdown} ${visible ? styles.dropdown_open : styles.dropdown_closed}`}
          inert={!visible}
        >
          <div className={styles.dropdown_inner}>
            <ul className={styles.dropdown_list}>
              {items.map((item) => (
                <li key={item.title}>
                  <button
                    type="button"
                    className={`${styles.dropdown_item} ${styles.dropdown_item_shown} ${styles.dropdown_item_with_icon}`}
                    onClick={item.on_click}
                    disabled={!item.enabled}
                    aria-pressed={item.active}
                    title={item.tooltip}
                  >
                    <FontAwesomeIcon icon={item.icon} className={styles.dropdown_icon} />
                    {item.title}
                  </button>
                </li>
              ))}
              {extra}
            </ul>
          </div>
        </div>
      </li>
    );
  };

  return (
    <aside
      className={`${styles.aside} ${expanded ? styles.aside_open : styles.aside_closed}`}
      aria-label="Sheet tools"
    >
      <div className={styles.header}>
        <button
          type="button"
          className={styles.collapse_button}
          onClick={() => set_expanded(!expanded)}
          aria-expanded={expanded}
          aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
          title={expanded ? "Collapse sidebar" : "Expand sidebar"}
        >
          <FontAwesomeIcon
            icon={faAnglesLeft}
            className={`${styles.collapse_icon} ${expanded ? "" : styles.collapse_icon_closed}`}
          />
        </button>
      </div>

      <ul className={styles.list}>
        {render_dropdown_tab(
          units_tab,
          units_id,
          units_open,
          set_units_open,
          [
            {
              ...toggle_all,
              enabled: units.length > 0,
              on_click: on_toggle_all,
              tooltip: hidden_ids.size > 0 ? "Show all units" : "Hide all units",
            },
            { ...army_options, on_click: on_toggle_options },
          ],
          units.map((unit, i) => {
            const hidden = hidden_ids.has(unit.id);
            return (
              <li key={unit.id} className={i === 0 ? styles.dropdown_first_unit : undefined}>
                <button
                  type="button"
                  className={`${styles.dropdown_item} ${styles.dropdown_unit} ${hidden ? styles.dropdown_item_hidden : styles.dropdown_unit_shown}`}
                  onClick={() => on_toggle_unit(unit.id)}
                  aria-pressed={hidden}
                  title={`${hidden ? "Show" : "Hide"} ${unit.name}`}
                >
                  {unit.name}
                </button>
              </li>
            );
          }),
        )}

        {render_dropdown_tab(add_tab, add_id, add_open, set_add_open, [
          { ...add_one, on_click: on_add_unit },
          { ...add_many, on_click: on_add_from_list },
          { ...add_search, on_click: on_search_unit },
        ])}

        {render_dropdown_tab(
          { ...edit_tab, enabled: units.length > 0 },
          edit_id,
          edit_open,
          set_edit_open,
          [],
          units.map((unit) => (
            <li key={unit.id}>
              <button
                type="button"
                className={`${styles.dropdown_item} ${styles.dropdown_unit} ${styles.dropdown_unit_shown}`}
                onClick={() => on_edit_unit(unit.id)}
                title={`Edit ${unit.name}`}
              >
                {unit.name}
              </button>
            </li>
          )),
        )}

        {render_dropdown_tab(delete_tab, delete_id, delete_open, set_delete_open, [
          { ...delete_select, active: delete_mode, on_click: on_toggle_delete_mode },
          { ...delete_all, enabled: units.length > 0, on_click: on_delete_all },
        ])}

        {tabs_after_delete.map(render_tab)}
      </ul>
    </aside>
  );
}
