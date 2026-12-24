"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCloud, faCloudArrowUp, faTriangleExclamation, faHardDrive, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { useCloudSync, type CloudSyncStatus } from "@/components/labs/lab-5/hooks/use-cloud-sync";
import { open_login_modal } from "@/components/labs/general/LoginModal";
import { create_local_store } from "@/lib/local-store";

const styles = {
  pill: "fixed max-w-sync-status-max-width right-sync-status-right bottom-sync-status-offset z-30 flex items-center gap-sync-status-gap rounded-sync-status border-sync-status bg-sync-status-background px-sync-status-x py-sync-status-y text-sync-status text-sync-status-foreground noto-sync-status shadow",
  toggle: "-mx-sync-status-x -my-sync-status-y box-content flex min-h-[1lh] shrink-0 items-center rounded-sync-status px-sync-status-x py-sync-status-y focus-visible:outline-2 focus-visible:outline-ring",
  icon: "text-sync-status-icon",
  error_icon: "text-sync-status-error",
  link: "noto-sync-status-link text-sync-status-link underline underline-offset-2 hover:text-sync-status-link-hover focus-visible:outline-2 focus-visible:outline-ring",
};

const messages: Record<Exclude<CloudSyncStatus, "loading">, { icon: IconDefinition; text: string }> = {
  local: { icon: faHardDrive, text: "Saved locally." },
  syncing: { icon: faCloudArrowUp, text: "Saving to account..." },
  saved: { icon: faCloud, text: "Saved to account" },
  error: { icon: faTriangleExclamation, text: "Couldn't save to account." },
};

const minimized_store = create_local_store("crusade-lab5-sync-minimized", false, (data) => data === true);

export default function SyncStatus() {
  const { status, retry } = useCloudSync();
  const minimized = useSyncExternalStore(minimized_store.subscribe, minimized_store.read, () => false);

  if (status === "loading") return null;

  const { icon, text } = messages[status];
  const toggle_label = minimized ? "Show save status" : "Hide save status";

  let action: ReactNode = null;
  if (status === "local") {
    action = (
      <>
        <button type="button" className={styles.link} onClick={open_login_modal}>
          Log in
        </button>{" "}
        to save to your account
      </>
    );
  } else if (status === "error") {
    action = (
      <button type="button" className={styles.link} onClick={retry}>
        Retry
      </button>
    );
  }

  return (
    <div className={styles.pill}>
      <button
        type="button"
        className={styles.toggle}
        onClick={() => minimized_store.write(!minimized)}
        aria-expanded={!minimized}
        aria-label={toggle_label}
        title={minimized ? text : toggle_label}
      >
        <FontAwesomeIcon icon={icon} className={status === "error" ? styles.error_icon : styles.icon} aria-hidden />
      </button>
      <span className={minimized ? "sr-only" : undefined}>
        <span role="status">{text}</span> {!minimized && action}
      </span>
    </div>
  );
}
