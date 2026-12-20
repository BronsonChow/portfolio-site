"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { quantity_styles as styles } from "@/components/crusade/sheet/lib/styles";

const MAX_QUANTITY = 99;

export function to_quantity(value: string | number) {
  return Math.min(MAX_QUANTITY, Math.max(1, Number(value) || 1));
}

// Gets the latest quantity, so fast clicks all count
export type QuantityUpdate = (current: number) => number;

type QuantityStepperProps = {
  unit_name: string;
  quantity: number;
  on_change: (update: QuantityUpdate) => void;
  show_on_touch?: boolean;
};

// Goes inside a "group/unit" row. Hidden until the row is hovered, focused or selected, or the quantity is above 1.
export default function QuantityStepper({ unit_name, quantity, on_change, show_on_touch = false }: QuantityStepperProps) {
  // Lets the field be empty while typing
  const [draft, set_draft] = useState<string | null>(null);

  const step = (amount: number) => {
    set_draft(null);
    on_change((current) => to_quantity(current + amount));
  };

  const visibility = quantity > 1 ? styles.shown : `${styles.on_hover} ${show_on_touch ? styles.on_touch : ""}`;

  return (
    <div role="group" aria-label={`Quantity of ${unit_name}`} className={`${styles.stepper} ${visibility}`}>
      <button type="button" className={styles.button} onClick={() => step(-1)} disabled={quantity <= 1} aria-label="One less">
        <FontAwesomeIcon icon={faMinus} className={styles.icon} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        maxLength={2}
        autoComplete="off"
        aria-label="Quantity"
        className={styles.input}
        value={draft ?? quantity}
        onFocus={(event) => event.target.select()}
        onBlur={() => set_draft(null)}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          set_draft(digits);
          on_change(() => to_quantity(digits));
        }}
      />
      <button type="button" className={styles.button} onClick={() => step(1)} disabled={quantity >= MAX_QUANTITY} aria-label="One more">
        <FontAwesomeIcon icon={faPlus} className={styles.icon} />
      </button>
    </div>
  );
}
