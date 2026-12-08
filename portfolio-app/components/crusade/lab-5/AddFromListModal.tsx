"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type SubmitEvent } from "react";
import Fuse from "fuse.js";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight, faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";
import { sheet_unit_to_unit, type SheetUnit, type SheetUnitDetails, type Unit } from "@/components/crusade/lab-5/data";
import { add_from_list_modal_styles, modal_styles, stat_columns, styles as sheet_styles } from "@/components/crusade/lab-5/styles";
import { useFetch } from "@/components/crusade/lab-5/hooks/use-fetch";
import { fetch_unit_details, format_stats, units_url as get_units_url } from "@/components/crusade/lab-5/sheet-api";

const styles = { ...modal_styles, ...add_from_list_modal_styles };

type Status = {
  kind: "loading" | "error" | "info";
  text: string;
  retry?: "units" | "details";
};

type Match = {
  entry: string;
  unit: SheetUnit | null;
  fuzzy: boolean;
};

function parse_entries(text: string) {
  return text
    .split(/[\n,]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

type AddFromListModalProps = {
  open: boolean;
  on_close: () => void;
  on_submit: (units: Omit<Unit, "id">[]) => void;
};

export default function AddFromListModal({ open, on_close, on_submit }: AddFromListModalProps) {
  const dialog_ref = useRef<HTMLDialogElement>(null);
  const form_ref = useRef<HTMLFormElement>(null);
  const title_id = useId();
  const hint_id = useId();
  const units_url = open ? get_units_url() : null;
  const { data: units, loading: units_loading, error: units_error, retry: retry_units } = useFetch<SheetUnit[]>(units_url);
  const [text, set_text] = useState("");
  const [adding, set_adding] = useState(false);
  const [add_error, set_add_error] = useState(false);
  const add_request = useRef<AbortController | null>(null);
  const deferred_text = useDeferredValue(text);

  useEffect(() => {
    const dialog = dialog_ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const lookup = useMemo(() => {
    if (!units) return null;
    
    const by_name = new Map<string, SheetUnit>();
    for (const unit of units) {
      const name = unit.name.toLowerCase();
      if (!by_name.has(name)) by_name.set(name, unit);
    }
    return { by_name, fuse: new Fuse(units, { keys: ["name"], threshold: 0.3, ignoreLocation: true }) };
  }, [units]);

  const matches = useMemo<Match[]>(() => {
    if (!lookup) return [];
    return parse_entries(deferred_text).map((entry) => {
      const exact = lookup.by_name.get(entry.toLowerCase());
      if (exact) return { entry, unit: exact, fuzzy: false };
      const closest = lookup.fuse.search(entry, { limit: 1 })[0]?.item ?? null;
      return { entry, unit: closest, fuzzy: closest !== null };
    });
  }, [lookup, deferred_text]);

  const matched_units = matches.flatMap((match) => (match.unit ? [match.unit] : []));
  const unmatched_count = matches.length - matched_units.length;

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (matched_units.length === 0 || adding) return;

    const controller = new AbortController();
    add_request.current = controller;
    set_adding(true);
    set_add_error(false);

    try {
      const requests = new Map<string, Promise<SheetUnitDetails>>();
      for (const unit of matched_units) {
        if (!requests.has(unit.key)) requests.set(unit.key, fetch_unit_details(unit, controller.signal));
      }
      const details = await Promise.all(matched_units.map((unit) => requests.get(unit.key)!));
      on_submit(matched_units.map((unit, i) => sheet_unit_to_unit(unit, details[i])));
    } catch {
      if (!controller.signal.aborted) {
        controller.abort();
        set_add_error(true);
      }
    } finally {
      if (add_request.current === controller) {
        add_request.current = null;
        set_adding(false);
      }
    }
  };

  const status: Status | null = units_error
    ? { kind: "error", text: "Couldn't load the unit list from Google Sheets.", retry: "units" }
    : units_loading || !units
      ? { kind: "loading", text: "Loading units..." }
      : add_error
        ? { kind: "error", text: "Couldn't load the units' details.", retry: "details" }
        : adding
          ? { kind: "loading", text: `Adding ${plural(matched_units.length, "unit")}...` }
          : unmatched_count > 0
            ? { kind: "info", text: `${plural(unmatched_count, "name")} didn't match a unit and will be skipped.` }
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
        set_text("");

        if (units_error) retry_units();
        on_close();
      }}
    >
      <div className={styles.header}>
        <h2 id={title_id} className={styles.title}>
          Add From List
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
          <p id={hint_id} className={styles.hint}>
            Enter one unit per line, or separate them with commas.
          </p>
          <textarea
            name="units"
            aria-label="Unit names"
            aria-describedby={hint_id}
            placeholder={"Custodian Guard\nCustodian Wardens"}
            autoComplete="off"
            spellCheck={false}
            autoFocus
            className={styles.input}
            value={text}
            onChange={(event) => set_text(event.target.value)}
          />

          {status && (
            <div
              className={`${styles.status} ${status.kind === "error" ? styles.status_error : styles.status_info}`}
              role={status.kind === "error" ? "alert" : "status"}
            >
              {status.kind === "loading" && (
                <FontAwesomeIcon icon={faSpinner} spin className={styles.status_icon} aria-hidden />
              )}
              <span>{status.text}</span>
              {status.retry && (
                <button
                  type="button"
                  className={styles.retry_button}
                  onClick={() => (status.retry === "units" ? retry_units() : form_ref.current?.requestSubmit())}
                >
                  <FontAwesomeIcon icon={faRotateRight} className={styles.status_icon} aria-hidden />
                  Retry
                </button>
              )}
            </div>
          )}

          {matches.length > 0 && (
            <ul className={styles.results} aria-label="Units to add">
              <li className={sheet_styles.header_row} aria-hidden>
                <span className={`${sheet_styles.name} ${sheet_styles.name_title}`}>Name</span>
                {stat_columns.map((col) => (
                  <abbr key={col.label} title={col.title} className={`${sheet_styles.stat} ${sheet_styles.abbr}`}>
                    {col.label}
                  </abbr>
                ))}
              </li>
              {matches.map((match, i) => (
                <li key={`${i}-${match.entry}`} className={sheet_styles.row}>
                  {match.unit ? (
                    <>
                      <span className={`${sheet_styles.name} ${sheet_styles.unit_name}`}>
                        {match.unit.name}
                        {match.fuzzy && <span className={styles.entry}>from &ldquo;{match.entry}&rdquo;</span>}
                      </span>
                      {format_stats(match.unit).map((value, j) => (
                        <span
                          key={stat_columns[j].label}
                          className={`${sheet_styles.stat} ${sheet_styles.stat_cell} ${sheet_styles.stat_value}`}
                        >
                          <span className={styles.sr_only}>{stat_columns[j].title} </span>
                          {value}
                        </span>
                      ))}
                    </>
                  ) : (
                    <span className={`${sheet_styles.name} ${styles.unmatched}`}>
                      No match for &ldquo;{match.entry}&rdquo;
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className={styles.footer}>
          <button type="submit" className={styles.submit} disabled={matched_units.length === 0 || adding}>
            {matched_units.length > 1 ? `Add ${matched_units.length} Units` : "Submit"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
