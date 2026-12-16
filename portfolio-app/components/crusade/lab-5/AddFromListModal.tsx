"use client";

import { useDeferredValue, useId, useMemo, useRef, useState, type SubmitEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight, faSpinner } from "@fortawesome/free-solid-svg-icons";
import Modal from "@/components/general/Modal";
import { sheet_unit_to_unit, type SheetUnit, type SheetUnitDetails, type Unit } from "@/components/crusade/lab-5/data";
import { add_from_list_modal_styles, modal_styles, styles as sheet_styles } from "@/components/crusade/lab-5/styles";
import { useFetch } from "@/components/crusade/lab-5/hooks/use-fetch";
import { fetch_unit_details, units_url as get_units_url } from "@/components/crusade/lab-5/sheet-api";
import { create_unit_search } from "@/components/crusade/lab-5/unit-search";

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

// Commas inside brackets stay, e.g. "Captain (Adeptus Astartes, Blood Angels)"
function parse_entries(text: string) {
  return text
    .split(/\n|,(?![^(\n]*\))/)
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
  const form_ref = useRef<HTMLFormElement>(null);
  const hint_id = useId();
  const units_url = open ? get_units_url() : null;
  const { data: units, loading: units_loading, error: units_error, retry: retry_units } = useFetch<SheetUnit[]>(units_url);
  const [text, set_text] = useState("");
  const [adding, set_adding] = useState(false);
  const [add_error, set_add_error] = useState(false);
  const add_request = useRef<AbortController | null>(null);
  const deferred_text = useDeferredValue(text);

  const lookup = useMemo(() => units && create_unit_search(units), [units]);
  const matches = useMemo<Match[]>(
    () => (lookup ? parse_entries(deferred_text).map((entry) => ({ entry, ...lookup.match(entry) })) : []),
    [lookup, deferred_text],
  );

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
    ? { kind: "error", text: "Couldn't load the unit list.", retry: "units" }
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
    <Modal
      open={open}
      title="Add From List"
      size="search"
      on_request_close={on_close}
      on_closed={() => {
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
      <form ref={form_ref} className={styles.form} onSubmit={submit}>
        <div className={styles.body}>
          <p id={hint_id} className={styles.hint}>
            Enter one unit per line, or separate them with commas. The faction is optional.
          </p>
          <textarea
            name="units"
            aria-label="Unit names"
            aria-describedby={hint_id}
            placeholder={"Custodian Guard\nRhino (Grey Knights)"}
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
                <span className={`${styles.faction} ${styles.faction_title} ${sheet_styles.name_title}`}>Faction</span>
              </li>
              {matches.map((match, i) => (
                <li key={`${i}-${match.entry}`} className={sheet_styles.row}>
                  {match.unit ? (
                    <>
                      <span className={`${sheet_styles.name} ${sheet_styles.unit_name}`}>
                        {match.unit.name}
                        {match.fuzzy && <span className={styles.entry}>from &ldquo;{match.entry}&rdquo;</span>}
                      </span>
                      <span className={`${styles.faction} ${styles.faction_name} ${sheet_styles.unit_name}`}>
                        {match.unit.factions?.join(", ")}
                      </span>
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
    </Modal>
  );
}
