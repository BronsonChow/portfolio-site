"use client";

import { useId, useState } from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faArrowUpFromBracket,
  faCaretDown,
  faClipboardUser,
  faDumpsterFire,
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
import type { Unit } from "@/data/crusade";
import SidebarTabContent, { type Tab } from "@/components/SidebarTabContent";

const styles = {
  aside: "noto-sidebar sticky top-sidebar-top flex h-sidebar-height shrink-0 flex-col overflow-hidden border-sidebar bg-sidebar/(--sidebar-opacity) text-sidebar-foreground transition-[width] duration-(--sidebar-duration) ease-in-out",
  aside_open: "w-sidebar-width",
  aside_closed: "w-sidebar-collapsed",

  header: "flex justify-end p-sidebar-padding",
  collapse_button: "inline-flex size-sidebar-icon-box shrink-0 items-center justify-center rounded-sidebar-item transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
  collapse_icon: "size-sidebar-icon transition-transform duration-(--sidebar-duration)",

  list: "flex flex-col gap-sidebar-gap overflow-y-auto overflow-x-hidden px-sidebar-padding pb-sidebar-padding",
  tab: "flex w-full items-center gap-sidebar-gap rounded-sidebar-item text-left font-sidebar text-sidebar-tab whitespace-nowrap transition-colors enabled:hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-expanded:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-40",
  caret: "mr-sidebar-padding size-sidebar-caret shrink-0 transition-transform duration-(--sidebar-duration)",

  dropdown: "grid transition-[grid-template-rows] duration-(--sidebar-duration) ease-in-out",
  dropdown_open: "grid-rows-[1fr]",
  dropdown_closed: "grid-rows-[0fr]",
  dropdown_inner: "min-h-0 overflow-hidden",
  
  dropdown_list: "ml-sidebar-dropdown-indent flex flex-col gap-sidebar-dropdown-gap border-sidebar-dropdown py-sidebar-dropdown-gap pl-sidebar-padding",
  dropdown_item: "w-full rounded-sidebar-item text-left font-sidebar text-sidebar-item whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40",
  dropdown_item_shown: "enabled:hover:bg-accent aria-pressed:bg-accent",
  dropdown_item_hidden: "bg-icon-button text-icon-button-foreground enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground",
  
  dropdown_unit: "border-sidebar-unit px-sidebar-unit-x py-sidebar-unit-y",
  dropdown_first_unit: "mt-sidebar-units-gap",
  dropdown_unit_shown: "bg-sidebar-unit/(--sidebar-unit-opacity) enabled:hover:bg-sidebar-unit-hover/(--sidebar-unit-opacity)",
  dropdown_item_with_icon: "flex items-center gap-sidebar-padding px-sidebar-padding py-sidebar-dropdown-item-y",
  dropdown_icon: "size-sidebar-dropdown-icon shrink-0",
};

const units_tab = { title: "Toggle Army", icon: faUserGear, enabled: true };
const toggle_all = { title: "Toggle All", icon: faUsersGear };
const army_options = { title: "Advanced Army Options", icon: faSliders, enabled: false }; // placeholder

const add_tab = { title: "Add Units", icon: faPlus, enabled: true };
const add_one = { title: "Add One Manually", icon: faUserPlus, enabled: true };
const import_list = { title: "Import From List", icon: faClipboardUser, enabled: false }; // placeholder

const delete_tab = { title: "Delete Units", icon: faMinus, enabled: true };
const delete_select = { title: "Select Units to Delete", icon: faTrash, enabled: true };
const delete_all = { title: "Delete All Units", icon: faDumpsterFire };

const tabs_after_add: (Tab & { enabled: boolean })[] = [
  { title: "Edit Units", icon: faPenToSquare, enabled: false },
];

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
};

type SidebarProps = {
  units: Unit[];
  hidden_ids: ReadonlySet<number>;
  on_toggle_unit: (id: number) => void;
  on_toggle_all: () => void;
  on_add_unit: () => void;
  on_delete_all: () => void;
  delete_mode: boolean;
  on_toggle_delete_mode: () => void;
};

export default function Sidebar({
  units,
  hidden_ids,
  on_toggle_unit,
  on_toggle_all,
  on_add_unit,
  on_delete_all,
  delete_mode,
  on_toggle_delete_mode,
}: SidebarProps) {
  const [expanded, set_expanded] = useState(false);
  const [units_open, set_units_open] = useState(false);
  const [add_open, set_add_open] = useState(false);
  const [delete_open, set_delete_open] = useState(false);
  const units_id = useId();
  const add_id = useId();
  const delete_id = useId();

  const dropdown_visible = units_tab.enabled && expanded && units_open;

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
          <FontAwesomeIcon
            icon={faCaretDown}
            className={`${styles.caret} ${visible ? "rotate-180" : ""} ${expanded ? "" : "opacity-0"}`}
          />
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
                  >
                    <FontAwesomeIcon icon={item.icon} className={styles.dropdown_icon} />
                    {item.title}
                  </button>
                </li>
              ))}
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
            className={`${styles.collapse_icon} ${expanded ? "" : "rotate-180"}`}
          />
        </button>
      </div>

      <ul className={styles.list}>
        <li>
          <button
            type="button"
            className={styles.tab}
            onClick={() => toggle_dropdown(units_open, set_units_open)}
            disabled={!units_tab.enabled}
            aria-expanded={dropdown_visible}
            aria-controls={units_id}
            title={expanded ? undefined : units_tab.title}
          >
            <SidebarTabContent {...units_tab} expanded={expanded} />
            <FontAwesomeIcon
              icon={faCaretDown}
              className={`${styles.caret} ${dropdown_visible ? "rotate-180" : ""} ${expanded ? "" : "opacity-0"}`}
            />
          </button>

          <div
            id={units_id}
            className={`${styles.dropdown} ${dropdown_visible ? styles.dropdown_open : styles.dropdown_closed}`}
            inert={!dropdown_visible}
          >
            <div className={styles.dropdown_inner}>
              <ul className={styles.dropdown_list}>
                <li>
                  <button
                    type="button"
                    className={`${styles.dropdown_item} ${styles.dropdown_item_shown} ${styles.dropdown_item_with_icon}`}
                    onClick={on_toggle_all}
                    disabled={units.length === 0}
                    title={hidden_ids.size > 0 ? "Show all units" : "Hide all units"}
                  >
                    <FontAwesomeIcon icon={toggle_all.icon} className={styles.dropdown_icon} />
                    {toggle_all.title}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`${styles.dropdown_item} ${styles.dropdown_item_shown} ${styles.dropdown_item_with_icon}`}
                    disabled={!army_options.enabled}
                  >
                    <FontAwesomeIcon icon={army_options.icon} className={styles.dropdown_icon} />
                    {army_options.title}
                  </button>
                </li>
                {units.map((unit, i) => {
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
                })}
              </ul>
            </div>
          </div>
        </li>

        {render_dropdown_tab(add_tab, add_id, add_open, set_add_open, [
          { ...add_one, on_click: on_add_unit },
          import_list,
        ])}

        {tabs_after_add.map(render_tab)}

        {render_dropdown_tab(delete_tab, delete_id, delete_open, set_delete_open, [
          { ...delete_select, active: delete_mode, on_click: on_toggle_delete_mode },
          { ...delete_all, enabled: units.length > 0, on_click: on_delete_all },
        ])}

        {tabs_after_delete.map(render_tab)}
      </ul>
    </aside>
  );
}
