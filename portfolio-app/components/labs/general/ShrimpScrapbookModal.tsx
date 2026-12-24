"use client";

import { useState, type CSSProperties } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDragon, faDumpster, faShrimp, faStar, faTrash } from "@fortawesome/free-solid-svg-icons";
import ConfirmDialog from "@/components/labs/general/ConfirmDialog";
import Modal from "@/components/labs/general/Modal";
import { delete_button, delete_button_icon } from "@/components/labs/general/styles";
import type { Shrimp } from "@/lib/shrimp-colors";
import { shrimp_id } from "@/lib/shrimp-scrapbook";

const columns = 5;
const columns_mobile = 3;
const row_opacities = [0.39, 0.1];

const styles = {
  saved: "shrink-0 px-modal-padding pt-modal-padding text-scrapbook-count",
  saved_count: "text-shrimp-count",
  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
  grid: "grid items-start grid-cols-[repeat(var(--columns-mobile),minmax(0,1fr))] gap-scrapbook-gap sm:grid-cols-[repeat(var(--columns),minmax(0,1fr))]",
  saved_shrimp: "flex flex-col gap-scrapbook-date-gap",
  date: "text-center text-scrapbook-date-mobile sm:text-scrapbook-date",
  slot: "relative flex aspect-square items-center justify-center rounded-full border-scrapbook-slot",
  empty: "bg-scrapbook-slot opacity-(--fade-mobile) sm:opacity-(--fade)",
  icon: "size-scrapbook-icon",
  star: "absolute top-0 right-0 size-scrapbook-star user-button-star-border",
  button: "cursor-pointer transition focus-visible:outline-2 focus-visible:outline-ring",
  pickable: "hover:[--scrapbook-slot-border-color:var(--scrapbook-slot-border-current-color)] aria-pressed:[--scrapbook-slot-border-color:var(--scrapbook-slot-border-current-color)]",
  deletable: "aria-pressed:opacity-(--scrapbook-selected-opacity) aria-pressed:[--scrapbook-slot-border-color:var(--delete)]",
  footer: "grid shrink-0 grid-cols-[minmax(var(--spacing-modal-close),1fr)_auto_minmax(var(--spacing-modal-close),1fr)] items-center gap-modal-padding p-modal-padding",
  trash_button: "col-start-3 inline-flex self-end size-modal-close items-center justify-center justify-self-end rounded-icon-button bg-icon-button text-icon-button-foreground transition-colors enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 aria-pressed:bg-delete aria-pressed:text-delete-foreground",
  trash_icon: "size-modal-close-icon",
};

// The fade starts at the first row with an empty circle
const full_rows = (saved: number, per_row: number) => Math.floor(saved / per_row);
const slot_count = (saved: number, per_row: number) => (full_rows(saved, per_row) + row_opacities.length) * per_row;
const fade = (slot: number, saved: number, per_row: number) =>
  row_opacities[Math.floor(slot / per_row) - full_rows(saved, per_row)];

// "January 6, 2026 (14:05)", in the viewer's time zone
function format_date(iso: string) {
  const date = new Date(iso);
  const day = date.toLocaleDateString("en-US", { dateStyle: "long" });
  const time = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return `${day} (${time})`;
}

type ShrimpScrapbookModalProps = {
  open: boolean;
  saved: Shrimp[];
  current: Shrimp;
  on_pick: (shrimp: Shrimp) => void;
  on_delete: (ids: string[]) => void;
  on_close: () => void;
};

type SavedShrimpProps = {
  shrimp: Shrimp;
  delete_mode: boolean;
  pressed: boolean;
  on_click: () => void;
};

function SavedShrimp({ shrimp, delete_mode, pressed, on_click }: SavedShrimpProps) {
  const label = `${shrimp.star ? "Star " : ""}${shrimp.is_dragon ? "Dragon" : "Shrimp"} ${shrimp.colors.color}`;

  return (
    <div className={styles.saved_shrimp}>
      <button
        type="button"
        className={`${styles.slot} ${styles.button} ${delete_mode ? styles.deletable : styles.pickable}`}
        style={shrimp.colors}
        onClick={on_click}
        aria-pressed={pressed}
        aria-label={delete_mode ? `Select ${label} for deletion` : `Use ${label} as your profile picture`}
        title={label}
      >
        <FontAwesomeIcon icon={shrimp.is_dragon ? faDragon : faShrimp} className={styles.icon} />
        {shrimp.star && <FontAwesomeIcon icon={faStar} className={styles.star} style={shrimp.star} />}
      </button>
      {shrimp.obtained_at ? (
        <time dateTime={shrimp.obtained_at} className={styles.date}>{format_date(shrimp.obtained_at)}</time>
      ) : (
        <span className={styles.date}>Unknown date</span>
      )}
    </div>
  );
}

export default function ShrimpScrapbookModal({ open, saved, current, on_pick, on_delete, on_close }: ShrimpScrapbookModalProps) {
  const count = saved.length;
  const [slots, slots_mobile] = [slot_count(count, columns), slot_count(count, columns_mobile)];

  const [delete_mode, set_delete_mode] = useState(false);
  const [selected_ids, set_selected_ids] = useState<string[]>([]);
  const [confirming, set_confirming] = useState(false);
  const selected = saved.map(shrimp_id).filter((id) => selected_ids.includes(id));

  const is_pressed = (shrimp: Shrimp) =>
    delete_mode ? selected_ids.includes(shrimp_id(shrimp)) : shrimp_id(shrimp) === shrimp_id(current);

  const toggle_selected = (id: string) =>
    set_selected_ids((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  const exit_delete_mode = () => {
    set_delete_mode(false);
    set_selected_ids([]);
    set_confirming(false);
  };

  const close = () => {
    exit_delete_mode();
    on_close();
  };

  const delete_selected = () => {
    on_delete(selected);
    exit_delete_mode();
  };

  return (
    <Modal open={open} title="Shrimp Scrapbook" size="form" on_request_close={close} on_closed={close}>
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
              <SavedShrimp
                key={shrimp_id(saved[slot])}
                shrimp={saved[slot]}
                delete_mode={delete_mode}
                pressed={is_pressed(saved[slot])}
                on_click={() => (delete_mode ? toggle_selected(shrimp_id(saved[slot])) : on_pick(saved[slot]))}
              />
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
      <div className={styles.footer}>
        <button
          type="button"
          className={`col-start-2 ${delete_button} ${delete_mode ? "" : "invisible"}`}
          onClick={() => set_confirming(true)}
          disabled={selected.length === 0}
        >
          <FontAwesomeIcon icon={faDumpster} className={delete_button_icon} />
          Delete <span className="max-sm:hidden">Selected</span> ({selected.length})
        </button>
        <button
          type="button"
          className={styles.trash_button}
          onClick={() => (delete_mode ? exit_delete_mode() : set_delete_mode(true))}
          disabled={!delete_mode && count === 0}
          aria-pressed={delete_mode}
          aria-label="Select shrimp to delete"
          title={delete_mode ? "Cancel deleting" : "Select shrimp to delete"}
        >
          <FontAwesomeIcon icon={faTrash} className={styles.trash_icon} />
        </button>
      </div>
      <ConfirmDialog
        open={confirming}
        message={`Delete ${selected.length} saved shrimp? This can't be undone.`}
        on_confirm={delete_selected}
        on_cancel={() => set_confirming(false)}
      />
    </Modal>
  );
}
