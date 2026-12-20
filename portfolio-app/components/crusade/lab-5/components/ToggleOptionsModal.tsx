"use client";

import Modal from "@/components/general/Modal";
import { apply_army_hidden } from "@/components/crusade/lab-5/hooks/use-custom-units";
import { useHideScope, type HideScope } from "@/components/crusade/lab-5/hooks/use-hide-scope";
import { modal_styles, toggle_options_modal_styles as styles } from "@/components/crusade/lab-5/lib/styles";

const hide_scopes: Choice<HideScope>[] = [
  { value: "individual", label: "Individual" },
  { value: "army", label: "Army" },
];

type ToggleOptionsModalProps = {
  open: boolean;
  on_close: () => void;
};

export default function ToggleOptionsModal({ open, on_close }: ToggleOptionsModalProps) {
  const [hide_scope, set_hide_scope] = useHideScope();

  const change_hide_scope = (scope: HideScope) => {
    set_hide_scope(scope);
    if (scope === "army") apply_army_hidden();
  };

  return (
    <Modal open={open} title="Advanced Toggle Options" size="form" on_request_close={on_close} on_closed={on_close}>
      <ul className={`${modal_styles.body} ${styles.list}`}>
        <ToggleOption
          title="Unit Details - Apply hide to all units"
          choices={hide_scopes}
          value={hide_scope}
          on_change={change_hide_scope}
        />
      </ul>
    </Modal>
  );
}

type Choice<T> = { value: T; label: string };

type ToggleOptionProps<T> = {
  title: string;
  choices: Choice<T>[];
  value: T;
  on_change: (value: T) => void;
};

function ToggleOption<T extends string>({ title, choices, value, on_change }: ToggleOptionProps<T>) {
  const picked = choices.findIndex((choice) => choice.value === value);

  return (
    <li className={styles.option}>
      <span className={styles.title}>{title}</span>
      <div role="group" aria-label={title} className={styles.switch}>
        <span
          className={styles.slider}
          style={{ width: `${100 / choices.length}%`, transform: `translateX(${picked * 100}%)` }}
          aria-hidden
        />
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            className={styles.choice}
            onClick={() => on_change(choice.value)}
            aria-pressed={choice.value === value}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </li>
  );
}
