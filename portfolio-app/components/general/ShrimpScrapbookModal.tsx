"use client";

import type { CSSProperties } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDragon, faShrimp, faStar } from "@fortawesome/free-solid-svg-icons";
import Modal from "@/components/general/Modal";
import type { Shrimp } from "@/lib/shrimp-colors";

const columns = 5;
const columns_mobile = 5;
const row_opacities = [1, 0.3, 0.1];

const styles = {
  saved: "shrink-0 px-modal-padding pt-modal-padding text-scrapbook-count",
  saved_count: "text-shrimp-count",
  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
  grid: "grid grid-cols-[repeat(var(--columns-mobile),minmax(0,1fr))] gap-scrapbook-gap sm:grid-cols-[repeat(var(--columns),minmax(0,1fr))]",
  slot: "relative flex aspect-square items-center justify-center rounded-full border-scrapbook-slot",
  empty: "bg-scrapbook-slot opacity-(--fade-mobile) sm:opacity-(--fade)",
  icon: "size-scrapbook-icon",
  star: "absolute top-0 right-0 size-scrapbook-star user-button-star-border",
};

// The fade starts at the first row with an empty circle
const full_rows = (saved: number, per_row: number) => Math.floor(saved / per_row);
const slot_count = (saved: number, per_row: number) => (full_rows(saved, per_row) + row_opacities.length) * per_row;
const fade = (slot: number, saved: number, per_row: number) =>
  row_opacities[Math.floor(slot / per_row) - full_rows(saved, per_row)];

type ShrimpScrapbookModalProps = {
  open: boolean;
  saved: Shrimp[];
  on_close: () => void;
};

function SavedShrimp({ shrimp }: { shrimp: Shrimp }) {
  const label = `${shrimp.star ? "Star " : ""}${shrimp.is_dragon ? "Dragon" : "Shrimp"} ${shrimp.colors.color}`;
  return (
    <div className={styles.slot} style={shrimp.colors} role="img" aria-label={label} title={label}>
      <FontAwesomeIcon icon={shrimp.is_dragon ? faDragon : faShrimp} className={styles.icon} />
      {shrimp.star && <FontAwesomeIcon icon={faStar} className={styles.star} style={shrimp.star} />}
    </div>
  );
}

export default function ShrimpScrapbookModal({ open, saved, on_close }: ShrimpScrapbookModalProps) {
  const count = saved.length;
  const [slots, slots_mobile] = [slot_count(count, columns), slot_count(count, columns_mobile)];

  return (
    <Modal open={open} title="Shrimp Scrapbook" size="form" on_request_close={on_close} on_closed={on_close}>
      <p className={styles.saved}>
        Saved Shrimp : <span className={styles.saved_count}>{count}</span>
      </p>
      <div className={styles.body}>
        <div
          className={styles.grid}
          style={{ "--columns": columns, "--columns-mobile": columns_mobile } as CSSProperties}
        >
          {Array.from({ length: Math.max(slots, slots_mobile) }, (_, slot) =>
            slot < count ? (
              <SavedShrimp key={slot} shrimp={saved[slot]} />
            ) : (
              <div
                key={slot}
                className={`${styles.slot} ${styles.empty} ${slot < slots_mobile ? "" : "max-sm:hidden"} ${slot < slots ? "" : "sm:hidden"}`}
                style={{ "--fade": fade(slot, count, columns), "--fade-mobile": fade(slot, count, columns_mobile) } as CSSProperties}
                aria-hidden
              />
            ),
          )}
        </div>
      </div>
    </Modal>
  );
}
