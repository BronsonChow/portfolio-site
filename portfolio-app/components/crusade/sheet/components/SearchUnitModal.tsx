"use client";

import { useDeferredValue, useId, useMemo, useRef, useState, type SubmitEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRotateRight, faSpinner } from "@fortawesome/free-solid-svg-icons";
import Modal from "@/components/general/Modal";
import QuantityStepper from "@/components/crusade/sheet/components/QuantityStepper";
import type { SheetUnit, SheetUnitDetails } from "@/components/crusade/sheet/lib/data";
import { modal_styles, search_unit_modal_styles, styles as sheet_styles } from "@/components/crusade/sheet/lib/styles";
import { useFetch } from "@/components/crusade/sheet/hooks/use-fetch";
import { fetch_unit_details, units_url as get_units_url } from "@/components/crusade/sheet/lib/sheet-api";
import { create_unit_search } from "@/components/crusade/sheet/lib/unit-search";

const styles = { ...modal_styles, ...search_unit_modal_styles };

type Status = {
  kind: "loading" | "error" | "info";
  text: string;
  retry?: "units" | "details";
};

const MAX_RESULTS = 25;

type SearchUnitModalProps = {
  open: boolean;
  on_close: () => void;
  on_submit: (unit: SheetUnit, details: SheetUnitDetails, quantity: number) => void;
};

export default function SearchUnitModal({ open, on_close, on_submit }: SearchUnitModalProps) {
  const form_ref = useRef<HTMLFormElement>(null);
  const radio_id = useId();
  const units_url = open ? get_units_url() : null;
  const { data: units, loading: units_loading, error: units_error, retry: retry_units } = useFetch<SheetUnit[]>(units_url);
  const [query, set_query] = useState("");
  const [selected_key, set_selected_key] = useState<string | null>(null);
  const [quantity, set_quantity] = useState(1);
  const [adding, set_adding] = useState(false);
  const [add_error, set_add_error] = useState(false);
  const add_request = useRef<AbortController | null>(null);
  const deferred_query = useDeferredValue(query.trim());

  const lookup = useMemo(() => units && create_unit_search(units), [units]);
  const results = useMemo(() => lookup?.search(deferred_query).slice(0, MAX_RESULTS) ?? [], [lookup, deferred_query]);

  const selected = results.find((unit) => unit.key === selected_key) ?? null;

  const select = (key: string, amount = 1) => {
    set_selected_key(key);
    set_quantity(amount);
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || adding) return;

    const controller = new AbortController();
    add_request.current = controller;
    set_adding(true);
    set_add_error(false);

    try {
      on_submit(selected, await fetch_unit_details(selected, controller.signal), quantity);
    } catch {
      if (!controller.signal.aborted) set_add_error(true);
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
        ? { kind: "error", text: `Couldn't load ${selected?.name ?? "this unit"}'s details.`, retry: "details" }
        : adding
          ? { kind: "loading", text: `Adding ${selected?.name ?? "unit"}...` }
          : deferred_query && results.length === 0
            ? { kind: "info", text: "No matching units." }
            : null;

  return (
    <Modal
      open={open}
      title="Search And Add"
      size="search"
      on_request_close={on_close}
      on_closed={() => {
        form_ref.current?.reset();
        add_request.current?.abort();
        add_request.current = null;

        set_adding(false);
        set_add_error(false);
        set_query("");
        set_selected_key(null);
        set_quantity(1);

        if (units_error) retry_units();
        on_close();
      }}
    >
      <form ref={form_ref} className={styles.form} onSubmit={submit}>
        <div className={styles.body}>
          <input
            type="search"
            name="query"
            aria-label="Search units"
            placeholder="Search, e.g. Rhino (Grey Knights)"
            autoComplete="off"
            autoFocus
            className={styles.input}
            value={query}
            onChange={(event) => set_query(event.target.value)}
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
                <button type="button" className={styles.retry_button} onClick={() => (status.retry === "units" ? retry_units() : form_ref.current?.requestSubmit())}
                >
                  <FontAwesomeIcon icon={faRotateRight} className={styles.status_icon} aria-hidden />
                  Retry
                </button>
              )}
            </div>
          )}

          {results.length > 0 && (
            <fieldset className={styles.results}>
              <legend className={styles.sr_only}>Matching units</legend>
              <div className={sheet_styles.header_row} aria-hidden>
                <span className={`${sheet_styles.name} ${sheet_styles.name_title}`}>Name</span>
                <span className={`${styles.faction} ${styles.faction_title} ${sheet_styles.name_title}`}>Faction</span>
              </div>
              {results.map((unit) => (
                <div key={unit.key} className={`group/unit ${sheet_styles.row} ${sheet_styles.unit_name} ${styles.result}`}>
                  <div className={styles.unit_cell}>
                    <label className={`${styles.unit_cell_name} ${styles.result_label}`}>
                      <input
                        id={`${radio_id}-${unit.key}`}
                        type="radio"
                        name="unit"
                        value={unit.key}
                        checked={unit.key === selected_key}
                        onChange={() => select(unit.key)}
                        className={styles.sr_only}
                      />
                      {unit.name}
                    </label>
                    <QuantityStepper
                      unit_name={unit.name}
                      quantity={unit.key === selected_key ? quantity : 1}
                      on_change={(update) => select(unit.key, update(unit.key === selected_key ? quantity : 1))}
                    />
                  </div>
                  <label
                    htmlFor={`${radio_id}-${unit.key}`}
                    className={`${styles.faction} ${styles.faction_name} ${styles.result_label}`}
                  >
                    {unit.factions?.join(", ")}
                  </label>
                </div>
              ))}
            </fieldset>
          )}
        </div>

        <div className={styles.footer}>
          <button type="submit" className={styles.submit} disabled={!selected || adding}>
            {selected && quantity > 1 ? `Add ${quantity} Units` : "Submit"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
