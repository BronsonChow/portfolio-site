"use client";

import { useId, useState } from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAnglesLeft,
  faArrowRightArrowLeft,
  faCaretDown,
  faPenToSquare,
  faPlus,
  faSliders,
  faTableColumns,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

const styles = {
  aside: "sticky top-sidebar-top flex h-sidebar-height shrink-0 flex-col overflow-hidden border-sidebar bg-navbar transition-[width] duration-(--sidebar-duration) ease-in-out",
  aside_open: "w-sidebar-width",
  aside_closed: "w-sidebar-collapsed",

  header: "flex justify-end p-sidebar-padding",
  collapse_button: "inline-flex size-sidebar-icon-box shrink-0 items-center justify-center rounded-sidebar-item transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring",
  collapse_icon: "size-sidebar-icon transition-transform duration-(--sidebar-duration)",

  list: "flex flex-col gap-sidebar-gap overflow-y-auto overflow-x-hidden px-sidebar-padding pb-sidebar-padding",
  tab: "flex w-full items-center gap-sidebar-gap rounded-sidebar-item text-left font-sidebar text-sidebar whitespace-nowrap transition-colors enabled:hover:bg-accent enabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring aria-expanded:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-40",
  tab_icon_box: "flex size-sidebar-icon-box shrink-0 items-center justify-center",
  tab_icon: "size-sidebar-icon",
  tab_label: "min-w-0 flex-1 truncate transition-opacity duration-(--sidebar-duration)",
  caret: "mr-sidebar-padding size-sidebar-caret shrink-0 transition-transform duration-(--sidebar-duration)",

  dropdown: "grid transition-[grid-template-rows] duration-(--sidebar-duration) ease-in-out",
  dropdown_open: "grid-rows-[1fr]",
  dropdown_closed: "grid-rows-[0fr]",
  dropdown_inner: "min-h-0 overflow-hidden",
  dropdown_list: "ml-sidebar-dropdown-indent flex flex-col gap-sidebar-dropdown-gap border-sidebar-dropdown py-sidebar-dropdown-gap pl-sidebar-padding",
  dropdown_item: "w-full rounded-sidebar-item px-sidebar-padding py-sidebar-dropdown-item-y text-left font-sidebar text-sidebar-item whitespace-nowrap transition-colors enabled:hover:bg-accent enabled:hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40",
  // a dropdown item with an icon in front of its label
  dropdown_item_with_icon: "flex items-center gap-sidebar-padding",
  dropdown_icon: "size-sidebar-dropdown-icon shrink-0",
};

type Tab = { title: string; icon: IconDefinition };

const units_tab = { title: "Toggle Army", icon: faUsers, enabled: true };

// first entry in the Toggle Army dropdown, above the units
const army_options = { title: "Advanced Army Options", icon: faSliders, enabled: false }; // placeholder

const tabs: (Tab & { enabled: boolean })[] = [
  { title: "Import/Export", icon: faArrowRightArrowLeft, enabled: false },
  { title: "Edit Units", icon: faPenToSquare, enabled: false },
  { title: "Add Units", icon: faPlus, enabled: false },
  { title: "Edit Layout", icon: faTableColumns, enabled: false },
];

const placeholder_units = ["Unit 1", "Unit 2", "Unit 3"];

export default function Sidebar() {
  const [expanded, set_expanded] = useState(false);
  const [units_open, set_units_open] = useState(false);
  const units_id = useId();

  const dropdown_visible = units_tab.enabled && expanded && units_open;

  const on_units_click = () => {
    if (!expanded) {
      set_expanded(true);
      set_units_open(true);
    } else {
      set_units_open(!units_open);
    }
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
            onClick={on_units_click}
            disabled={!units_tab.enabled}
            aria-expanded={dropdown_visible}
            aria-controls={units_id}
            title={expanded ? undefined : units_tab.title}
          >
            <TabContent {...units_tab} expanded={expanded} />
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
                    className={`${styles.dropdown_item} ${styles.dropdown_item_with_icon}`}
                    disabled={!army_options.enabled}
                  >
                    <FontAwesomeIcon icon={army_options.icon} className={styles.dropdown_icon} />
                    {army_options.title}
                  </button>
                </li>
                {placeholder_units.map((name) => (
                  <li key={name}>
                    <button type="button" className={styles.dropdown_item}>
                      {name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </li>

        {tabs.map((tab) => (
          <li key={tab.title}>
            <button
              type="button"
              className={styles.tab}
              disabled={!tab.enabled}
              title={expanded ? undefined : tab.title}
            >
              <TabContent {...tab} expanded={expanded} />
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function TabContent({ title, icon, expanded }: Tab & { expanded: boolean }) {
  return (
    <>
      <span className={styles.tab_icon_box}>
        <FontAwesomeIcon icon={icon} className={styles.tab_icon} />
      </span>
      <span className={`${styles.tab_label} ${expanded ? "opacity-100" : "opacity-0"}`}>
        {title}
      </span>
    </>
  );
}
