"use client";

import Modal from "@/components/general/Modal";
import { apply_army_hidden } from "@/components/crusade/sheet/hooks/use-custom-units";
import { hide_scope, useToggleOption, type ToggleOption } from "@/components/crusade/sheet/hooks/use-toggle-options";
import { modal_styles, adv_toggle_opt_modal_styles as styles } from "@/components/crusade/sheet/lib/styles";

type AdvToggleOptModalProps = {
  open: boolean;
  on_close: () => void;
};

export default function AdvToggleOptModal({ open, on_close }: AdvToggleOptModalProps) {
  return (
    <Modal open={open} title="Advanced Toggle Options" size="form" on_request_close={on_close} on_closed={on_close}>
      <ul className={`${modal_styles.body} ${styles.list}`}>
        <ToggleOptionRow
          option={hide_scope}
          on_change={(scope) => {
            if (scope === "army") apply_army_hidden();
          }}
        />
      </ul>
    </Modal>
  );
}

type ToggleOptionRowProps<T extends string> = {
  option: ToggleOption<T>;
  on_change?: (value: T) => void;
};

function ToggleOptionRow<T extends string>({ option, on_change }: ToggleOptionRowProps<T>) {
  const value = useToggleOption(option);
  const picked = option.choices.findIndex((choice) => choice.value === value);

  const choose = (next: T) => {
    option.write(next);
    on_change?.(next);
  };

  return (
    <li className={styles.option}>
      <span className={styles.title}>{option.title}</span>
      <div role="group" aria-label={option.title} className={styles.switch}>
        <span
          className={styles.slider}
          style={{ width: `${100 / option.choices.length}%`, transform: `translateX(${picked * 100}%)` }}
          aria-hidden
        />
        {option.choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            className={styles.choice}
            onClick={() => choose(choice.value)}
            aria-pressed={choice.value === value}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </li>
  );
}
