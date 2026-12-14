"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCloud, faCloudArrowUp, faTriangleExclamation, faHardDrive } from "@fortawesome/free-solid-svg-icons";
import { open_login_modal } from "@/components/general/LoginModal";
import { useCloudSync } from "@/components/crusade/lab-5/hooks/use-cloud-sync";

const styles = {
  chip: "fixed right-sync-status-offset bottom-sync-status-offset z-30 flex items-center gap-sync-status-gap rounded-sync-status border-sync-status bg-sync-status-background px-sync-status-x py-sync-status-y text-sync-status text-sync-status-foreground noto-sync-status shadow",
  icon: "shrink-0 text-sync-status-icon",
  error_icon: "shrink-0 text-sync-status-error",
  link: "noto-sync-status-link text-sync-status-link underline underline-offset-2 hover:text-sync-status-link-hover focus-visible:outline-2 focus-visible:outline-ring",
};

export default function SyncStatus() {
  const { status, retry } = useCloudSync();

  if (status === "loading") return null;

  return (
    <div className={styles.chip} role="status">
      {status === "local" && (
        <>
          <FontAwesomeIcon icon={faHardDrive} className={styles.icon} aria-hidden />
          <span>Saved in this browser.</span>
          <button type="button" className={styles.link} onClick={open_login_modal}>
            Log in to save to your account
          </button>
        </>
      )}
      {status === "syncing" && (
        <>
          <FontAwesomeIcon icon={faCloudArrowUp} className={styles.icon} aria-hidden />
          <span>Saving to your account...</span>
        </>
      )}
      {status === "saved" && (
        <>
          <FontAwesomeIcon icon={faCloud} className={styles.icon} aria-hidden />
          <span>Saved to your account</span>
        </>
      )}
      {status === "error" && (
        <>
          <FontAwesomeIcon icon={faTriangleExclamation} className={styles.error_icon} aria-hidden />
          <span>Couldn&apos;t save to your account.</span>
          <button type="button" className={styles.link} onClick={retry}>
            Retry
          </button>
        </>
      )}
    </div>
  );
}
