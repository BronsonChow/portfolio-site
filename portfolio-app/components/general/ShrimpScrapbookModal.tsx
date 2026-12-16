"use client";

import type { CSSProperties } from "react";
import Modal from "@/components/general/Modal";

const columns = 5;
const columns_mobile = 5;
const row_opacities = [1, 0.3, 0.1];

const styles = {
  saved: "shrink-0 px-modal-padding pt-modal-padding text-scrapbook-count",
  saved_count: "text-shrimp-count",
  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
  grid: "grid grid-cols-[repeat(var(--columns-mobile),minmax(0,1fr))] gap-scrapbook-gap sm:grid-cols-[repeat(var(--columns),minmax(0,1fr))]",
  slot: "aspect-square rounded-full border-scrapbook-slot bg-scrapbook-slot opacity-(--fade-mobile) sm:opacity-(--fade)",
};

function fade(slot: number, per_row: number) {
  return row_opacities[Math.floor(slot / per_row)];
}

type ShrimpScrapbookModalProps = {
  open: boolean;
  saved_count: number;
  on_close: () => void;
};

export default function ShrimpScrapbookModal({ open, saved_count, on_close }: ShrimpScrapbookModalProps) {
  return (
    <Modal open={open} title="Shrimp Scrapbook" size="form" on_request_close={on_close} on_closed={on_close}>
      <p className={styles.saved}>
        Saved Shrimp : <span className={styles.saved_count}>{saved_count}</span>
      </p>
      <div className={styles.body}>
        <div
          className={styles.grid}
          style={{ "--columns": columns, "--columns-mobile": columns_mobile } as CSSProperties}
          aria-hidden
        >
          {Array.from({ length: row_opacities.length * columns }, (_, slot) => (
            <div
              key={slot}
              className={`${styles.slot} ${slot < row_opacities.length * columns_mobile ? "" : "max-sm:hidden"}`}
              style={{ "--fade": fade(slot, columns), "--fade-mobile": fade(slot, columns_mobile) } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </Modal>
  );
}
