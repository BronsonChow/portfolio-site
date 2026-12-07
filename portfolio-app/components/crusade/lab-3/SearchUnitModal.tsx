"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type SubmitEvent } from "react";
import Fuse from "fuse.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import type { Composition, SheetAbilities, SheetUnit, SheetUnitDetails, Weapon } from "@/components/crusade/lab-3/data";
import { modal_styles, search_unit_modal_styles, stat_columns, styles as sheet_styles } from "@/components/crusade/lab-3/styles";

const styles = { ...modal_styles, ...search_unit_modal_styles };

function format_stats(unit: SheetUnit) {
  return [unit.movement, unit.toughness, unit.save, unit.save_invul ?? "-", unit.wounds];
}

const MAX_RESULTS = 25;

type SearchUnitModalProps = {
  open: boolean;
  on_close: () => void;
  on_submit: (unit: SheetUnit, details: SheetUnitDetails) => void;
};

export default function SearchUnitModal({ open, on_close, on_submit }: SearchUnitModalProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const form_ref = useRef<HTMLFormElement>(null);
  const title_id = useId();

  const [units, set_units] = useState<SheetUnit[] | null>(null);
  const [load_error, set_load_error] = useState(false);
  const [query, set_query] = useState("");
  const [selected_key, set_selected_key] = useState<string | null>(null);
  const [adding, set_adding] = useState(false);
  const [add_error, set_add_error] = useState(false);
  const add_request = useRef<AbortController | null>(null);
  const deferred_query = useDeferredValue(query.trim());

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open || units || load_error) return;
    let cancelled = false;
    fetch("/api/csc-436/lab-3/units")
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data: SheetUnit[]) => !cancelled && set_units(data))
      .catch(() => !cancelled && set_load_error(true));
    return () => {
      cancelled = true;
    };
  }, [open, units, load_error]);

  const fuse = useMemo(
    () => units && new Fuse(units, { keys: ["name"], threshold: 0.3, ignoreLocation: true }),
    [units],
  );

  const results = useMemo(
    () => (fuse && deferred_query ? fuse.search(deferred_query, { limit: MAX_RESULTS }).map((result) => result.item) : []),
    [fuse, deferred_query],
  );

  const selected = results.find((unit) => unit.key === selected_key) ?? null;

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || adding) return;

    const controller = new AbortController();
    add_request.current = controller;
    set_adding(true);
    set_add_error(false);

    const fetch_details = async <T,>(sheet: string): Promise<T> => {
      const response = await fetch(
        `/api/csc-436/lab-3/${sheet}?datasheet_id=${encodeURIComponent(selected.datasheet_id)}`,
        { signal: controller.signal },
      );
      if (!response.ok) throw new Error(`${sheet} request failed: ${response.status}`);
      return response.json();
    };

    try {
      const [wargear, { abilities, orders }, leader, composition, supply_limits, keywords, detachment_abilities] = await Promise.all([
        fetch_details<Weapon[]>("wargear"),
        fetch_details<SheetAbilities>("abilities"),
        fetch_details<string[]>("leader"),
        fetch_details<string[]>("composition"),
        fetch_details<Composition[]>("supply_limits"),
        fetch_details<string[]>("keywords"),
        fetch_details<string[]>("detachment_abilities"),
      ]);
      on_submit(selected, { wargear, abilities, orders, leader, composition, supply_limits, keywords, detachment_abilities });
    } catch {
      if (!controller.signal.aborted) set_add_error(true);
    } finally {
      if (add_request.current === controller) {
        add_request.current = null;
        set_adding(false);
      }
    }
  };

  const status = load_error
    ? "Couldn't load units. Close and try again."
    : !units
      ? "Loading units..."
      : add_error
        ? "Couldn't load this unit's details. Try again."
        : adding
          ? `Adding ${selected?.name ?? "unit"}...`
          : deferred_query && results.length === 0
            ? "No matching units."
            : null;

  return (
    <dialog
      ref={dialog_ref}
      className={styles.dialog}
      aria-labelledby={title_id}
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        form_ref.current?.reset();
        add_request.current?.abort();
        add_request.current = null;
        set_adding(false);
        set_add_error(false);
        set_query("");
        set_selected_key(null);
        set_load_error(false);
        on_close();
      }}
    >
      <div className={styles.header}>
        <h2 id={title_id} className={styles.title}>
          Search And Add
        </h2>
        <button
          type="button"
          className={styles.close_button}
          onClick={on_close}
          aria-label="Close"
          title="Close"
        >
          <FontAwesomeIcon icon={faXmark} className={styles.close_icon} />
        </button>
      </div>

      <form ref={form_ref} className={styles.form} onSubmit={submit}>
        <div className={styles.body}>
          <input
            type="search"
            name="query"
            aria-label="Search units"
            placeholder="Search units..."
            autoComplete="off"
            autoFocus
            className={styles.input}
            value={query}
            onChange={(event) => set_query(event.target.value)}
          />

          {status && (
            <p className={styles.status} role="status">
              {status}
            </p>
          )}

          {results.length > 0 && (
            <fieldset className={styles.results}>
              <legend className={styles.sr_only}>Matching units</legend>
              <div className={sheet_styles.header_row} aria-hidden>
                <span className={`${sheet_styles.name} ${sheet_styles.name_title}`}>Name</span>
                {stat_columns.map((col) => (
                  <abbr key={col.label} title={col.title} className={`${sheet_styles.stat} ${sheet_styles.abbr}`}>
                    {col.label}
                  </abbr>
                ))}
              </div>
              {results.map((unit) => (
                <label key={unit.key} className={`${sheet_styles.row} ${styles.result}`}>
                  <input
                    type="radio"
                    name="unit"
                    value={unit.key}
                    checked={unit.key === selected_key}
                    onChange={() => set_selected_key(unit.key)}
                    className={styles.sr_only}
                  />
                  <span className={`${sheet_styles.name} ${sheet_styles.unit_name}`}>{unit.name}</span>
                  {format_stats(unit).map((value, i) => (
                    <span
                      key={stat_columns[i].label}
                      className={`${sheet_styles.stat} ${sheet_styles.stat_cell} ${sheet_styles.stat_value}`}
                    >
                      <span className={styles.sr_only}>{stat_columns[i].title} </span>
                      {value}
                    </span>
                  ))}
                </label>
              ))}
            </fieldset>
          )}
        </div>

        <div className={styles.footer}>
          <button type="submit" className={styles.submit} disabled={!selected || adding}>
            Submit
          </button>
        </div>
      </form>
    </dialog>
  );
}
