"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { unit_add_ons, unit_sizes, type Composition, type Unit } from "@/components/crusade/sheet/lib/data";
import { set_add_on, set_chosen_size } from "@/components/crusade/sheet/hooks/use-custom-units";
import { supply_styles as styles } from "@/components/crusade/sheet/lib/styles";

const size_label = (size: Composition) =>
  `${size.desc ?? `${size.models} ${size.models === 1 ? "model" : "models"}`} = ${size.add_on ? "+" : ""}${size.supply_limit} supply limit`;

export default function SupplyPicker({ unit }: { unit: Unit }) {
  const sizes = unit_sizes(unit);
  const add_ons = unit_add_ons(unit);
  const [open, set_open] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  const pointer = useRef("");

  // Touch screens can't hover, so a tap opens the picker and a tap elsewhere closes it
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!group.current?.contains(e.target as Node)) set_open(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  if (sizes.length === 0 || (sizes.length === 1 && add_ons.length === 0)) {
    return (
      <div className={styles.slot} onClick={(e) => e.stopPropagation()}>
        <span className={styles.value} title={sizes[0] && size_label(sizes[0])}>
          {sizes[0]?.supply_limit ?? "-"}
        </span>
      </div>
    );
  }

  const picked = Math.max(0, sizes.findIndex((size) => size.index === unit.chosen_size));
  const added = add_ons.reduce((sum, add_on) => sum + (add_on.on ? add_on.supply_limit : 0), 0);
  const total = sizes[picked].supply_limit + added;

  const choose = (e: MouseEvent, i: number) => {
    if (i !== picked) set_chosen_size(unit.id, sizes[i].index);
    else if (e.detail > 0 && pointer.current !== "mouse") set_open(!open);
  };

  return (
    <div className={styles.slot} onClick={(e) => e.stopPropagation()}>
      <div
        ref={group}
        role="group"
        aria-label={`Supply limit for ${unit.name}: ${total}`}
        data-open={open || undefined}
        className={styles.group}
        style={{ "--supply-count": sizes.length, "--supply-picked": picked } as CSSProperties}
        onPointerDown={(e) => {
          pointer.current = e.pointerType;
        }}
      >
        <div className={styles.picker}>
          <div className={styles.strip}>
            <span className={styles.slider} aria-hidden />
            {sizes.map((size, i) => (
              <button
                key={size.index}
                type="button"
                className={styles.option}
                title={size_label(size)}
                aria-pressed={i === picked}
                onClick={(e) => choose(e, i)}
              >
                {size.supply_limit}
                {i === picked && added > 0 && (
                  <span className={styles.total} aria-hidden>
                    {total}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        {add_ons.map((add_on) => (
          <div key={add_on.index} className={styles.add_on_slot}>
            <button
              type="button"
              className={styles.add_on}
              title={size_label(add_on)}
              aria-pressed={add_on.on}
              onClick={() => set_add_on(unit.id, add_on.index, !add_on.on)}
            >
              +{add_on.supply_limit}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
