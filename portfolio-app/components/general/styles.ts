export const text_field_box = "min-w-0 rounded-text-field border-text-field bg-text-field-background px-text-field-x py-text-field-y text-text-field-foreground placeholder:text-text-field-placeholder/(--text-field-placeholder-opacity) focus-visible:outline-2 focus-visible:outline-ring";
export const text_field = `${text_field_box} font-text-field text-text-field noto-text-field`;

export const delete_button = "pointer-events-auto inline-flex items-center gap-delete-button-gap rounded-icon-button bg-delete px-delete-button-x py-delete-button-y font-delete-button text-delete-button text-delete-foreground noto-delete-button shadow-lg transition-colors enabled:hover:bg-delete-hover enabled:hover:text-delete-hover-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60";
export const delete_button_icon = "size-delete-button-icon";

export const caret = "shrink-0 in-aria-expanded:rotate-180";
export const caret_motion = "transition-transform duration-(--caret-duration) motion-reduce:transition-none";
