"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { unit_sizes, type Composition, type Unit } from "@/components/crusade/sheet/lib/data";
import { set_chosen_size } from "@/components/crusade/sheet/hooks/use-custom-units";
import { supply_styles as styles } from "@/components/crusade/sheet/lib/styles";

const size_label = (size: Composition) =>
  `${size.desc ?? `${size.models} ${size.models === 1 ? "model" : "models"}`} = ${size.supply_limit} supply limit`;

export default function SupplyPicker({ unit }: { unit: Unit }) {
  const sizes = unit_sizes(unit);
  const [open, set_open] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const pointer = useRef("");

  // Touch screens can't hover, so a tap opens the picker and a tap elsewhere closes it
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!picker.current?.contains(e.target as Node)) set_open(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  if (sizes.length < 2) {
    return (
      <div className={styles.slot} onClick={(e) => e.stopPropagation()}>
        <span className={styles.value} title={sizes[0] && size_label(sizes[0])}>
          {sizes[0]?.supply_limit ?? "-"}
        </span>
      </div>
    );
  }

  const picked = Math.max(0, sizes.findIndex((size) => size.index === unit.chosen_size));

  const choose = (e: MouseEvent, i: number) => {
    if (i !== picked) set_chosen_size(unit.id, sizes[i].index);
    else if (e.detail > 0 && pointer.current !== "mouse") set_open(!open);
  };

  return (
    <div className={styles.slot} onClick={(e) => e.stopPropagation()}>
      <div
        ref={picker}
        role="group"
        aria-label={`Supply limit for ${unit.name}`}
        data-open={open || undefined}
        className={styles.picker}
        style={{ "--supply-count": sizes.length, "--supply-picked": picked } as CSSProperties}
        onPointerDown={(e) => {
          pointer.current = e.pointerType;
        }}
      >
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
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
