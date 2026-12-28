import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const styles = {
  tab_icon_box: "flex size-sidebar-icon-box shrink-0 items-center justify-center",
  tab_icon: "size-sidebar-icon",
  tab_label: "min-w-0 flex-1 truncate transition-opacity duration-(--collapse-duration)",
  tab_label_shown: "opacity-100",
  tab_label_hidden: "opacity-0",
};

export type Tab = { title: string; icon: IconDefinition };

export default function SidebarTabContent({ title, icon, expanded }: Tab & { expanded: boolean }) {
  return (
    <>
      <span className={styles.tab_icon_box}>
        <FontAwesomeIcon icon={icon} className={styles.tab_icon} />
      </span>
      <span className={`${styles.tab_label} ${expanded ? styles.tab_label_shown : styles.tab_label_hidden}`}>
        {title}
      </span>
    </>
  );
}
