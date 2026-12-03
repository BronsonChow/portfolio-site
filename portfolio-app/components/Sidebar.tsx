"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAnglesLeft } from "@fortawesome/free-solid-svg-icons";

const styles = {
  aside:
    "sticky top-sidebar-top flex h-sidebar-height shrink-0 flex-col overflow-hidden border-sidebar bg-navbar transition-[width] duration-(--sidebar-duration) ease-in-out",
  aside_open: "w-sidebar-width",
  aside_closed: "w-sidebar-collapsed",

  // collapse / expand button
  header: "flex justify-end p-sidebar-padding",
  collapse_button:
    "inline-flex size-sidebar-icon-box shrink-0 items-center justify-center rounded-sidebar-item transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring",
  collapse_icon: "size-sidebar-icon transition-transform duration-(--sidebar-duration)",
};

export default function Sidebar() {
  const [expanded, set_expanded] = useState(false);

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
    </aside>
  );
}
