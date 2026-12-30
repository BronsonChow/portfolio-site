import { delete_button, delete_button_icon, text_field, text_field_box } from "@/components/general/styles";

const army_width = "relative right-[calc(var(--spacing-supply-strip)/2)] mx-auto w-[calc(var(--spacing-sheet-width-mobile)-var(--spacing-supply-strip))] max-w-sheet-width @supply-wide:right-0 @supply-wide:w-sheet-width-mobile";

export const styles = {
  workspace_main: "@container flex min-w-0 flex-1 flex-col",
  confirm_list: "list-disc pl-8",

  abbr: "no-underline",
  sr_only: "sr-only",

  hero: "noto-hero my-sheet-gutter w-full bg-hero-background/(--hero-opacity) py-sheet-gutter text-center text-hero-foreground",
  hero_title: "px-content-inset font-hero-title text-hero-title leading-tight noto-hero-title tracking-tight",
  hero_subtitle: "px-content-inset font-hero-subtitle text-hero-subtitle leading-tight noto-hero-subtitle tracking-tight",
  hero_paragraph: "mt-hero-paragraph-gap w-full bg-hero-paragraph-background/(--hero-paragraph-opacity) px-content-inset font-hero-paragraph text-hero-paragraph noto-hero-paragraph",

  sheet: "noto-sheet mx-auto mb-sheet-gutter w-sheet-width-mobile max-w-sheet-width border-sheet bg-navbar",
  army_sheet: `noto-sheet ${army_width} mb-sheet-gutter border-sheet bg-army-sheet-background`,
  sheet_heading: "px-cell-padding-x py-cell-padding-y font-sheet-heading text-sheet-heading noto-sheet-heading",
  empty: "border-cell-t px-cell-padding-x py-cell-padding-y text-muted-foreground",

  row: "flex border-cell-t",
  unit_row: "relative",
  header_row: "flex bg-sheet-header-row-background text-sheet-header-row-foreground noto-table-header [h2+&]:border-cell-t",
  name_title: "font-name-title text-name-title text-sheet-header-row-foreground noto-name-title",
  unit_item: "bg-unit-row-background text-unit-row-foreground",
  unit_name_color: "text-unit-name-foreground",
  unit_stat_color: "text-unit-stat-foreground",
  name: "min-w-0 grow basis-name-column px-cell-padding-x py-cell-padding-y [overflow-wrap:anywhere]",
  toggle_spacer: "w-toggle-column shrink-0",
  toggle: "flex w-toggle-column shrink-0 cursor-pointer items-center justify-center px-cell-padding-x py-cell-padding-y transition-colors hover:text-icon-button focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-icon-button",
  toggle_icon: "size-toggle-book",
  stat: "flex min-w-0 grow-0 shrink basis-stat-column items-center justify-center text-center font-stat text-stat [overflow-wrap:anywhere]",
  stat_cell: "border-cell-l pr-(--cell-border-width)",
  unit_name: "font-unit-name text-unit-name noto-unit-name",
  stat_value: "noto-stat",

  delete_spacer: "w-delete-column shrink-0 border-cell-l",
  delete_toggle: "flex w-delete-column shrink-0 cursor-pointer items-center justify-center border-cell-l px-cell-padding-x py-cell-padding-y transition-colors hover:text-delete focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:text-delete",
  delete_icon: "size-delete-icon",
  row_selectable: "cursor-pointer",
  row_selected: "bg-delete/(--delete-selected-opacity)",
  delete_bar: "pointer-events-none sticky bottom-delete-bar-bottom mt-auto mb-delete-bar-bottom flex justify-center",
  delete_button,
  delete_button_icon,

  details: "grid",
  details_open: "details-panel-open",
  details_closed: "details-panel-closed",
  details_inner: "noto-details min-h-0 overflow-hidden bg-details-background text-details-foreground",
  details_text: "px-details-padding-x py-details-padding-y font-details text-details noto-details-text",
  section_divider: "border-cell-t",
  section: "group/section relative not-first:border-cell-t",
  section_start: "transition-[padding] group-hover/section:pl-section-indent group-has-[>button:focus-visible]/section:pl-section-indent [@media(hover:none)]:pl-section-indent",
  hide_button: "absolute top-0 left-0 box-content flex h-[1lh] items-center px-details-padding-x py-details-padding-y text-details-heading-foreground opacity-0 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [@media(hover:none)]:opacity-50",
  section_hide: "text-details-heading group-hover/section:opacity-50",
  weapon_hide: "group-hover/weapon:opacity-50",
  hide_icon: "size-section-hide-icon",
  hidden_toggle: "mb-details-padding-y flex w-full items-center gap-details-padding-x text-left focus-visible:outline-2 focus-visible:outline-ring",
  hidden_fold: "grid transition-[grid-template-rows] duration-(--collapse-duration) ease-in-out",
  hidden_fold_open: "grid-rows-[1fr]",
  hidden_fold_closed: "grid-rows-[0fr]",
  hidden_fold_inner: "min-h-0 overflow-hidden",
  hidden_weapons: "not-first:border-cell-t",
  hidden_heading: "px-details-padding-x pt-details-padding-y font-details-heading text-details-heading text-hidden-details-heading-foreground noto-details-heading",
  hidden_subheading: "px-details-padding-x pt-details-padding-y font-details-heading text-hidden-details-subheading text-hidden-details-heading-foreground noto-details-heading",
  unhide_list: "px-details-padding-x pb-details-padding-y font-details text-hidden-details-item text-hidden-details-item-foreground noto-details-text",
  unhide_item: "flex items-baseline gap-1.5 text-left hover:underline focus-visible:outline-2 focus-visible:outline-ring",
  unhide_icon: "shrink-0 text-hidden-details-item-foreground",
  details_heading: "px-details-padding-x pt-details-padding-y font-details-heading text-details-heading text-details-heading-foreground noto-details-heading",
  details_list: "list-disc px-details-padding-x pb-details-padding-y pl-8 font-details text-details noto-details-text",
  details_body: "px-details-padding-x pb-details-padding-y font-details text-details noto-details-text",
  
  label: "noto-details-label",
  ability_item: "whitespace-pre-line",
  ability_label: "noto-details-label text-ability-label-foreground",
  split: "grid grid-cols-2",
  split_right: "border-cell-l",
  notes_wrap: "px-details-padding-x pt-notes-top pb-notes-bottom",
  notes_box: "block min-h-notes-box w-full resize-y rounded-notes border-notes bg-notes-background px-cell-padding-x py-cell-padding-y font-notes text-notes text-notes-foreground noto-notes focus-visible:outline-2 focus-visible:outline-ring",

  table_wrap: "overflow-x-auto",
  table: "w-full min-w-[calc(var(--spacing-weapon-table-min)+var(--spacing-weapon-name-shift))] table-fixed border-collapse",
  th: "bg-weapon-header-row-background text-weapon-header-row-foreground px-cell-padding-x py-cell-padding-y text-center font-weapon-header text-weapon-header noto-weapon-header",
  th_name: "bg-weapon-header-row-background text-details-muted-foreground px-cell-padding-x py-cell-padding-y text-left font-weapon-title text-weapon-title noto-weapon-title",
  td: "border-cell-t border-cell-l px-cell-padding-x py-cell-padding-y text-center font-weapon-stat text-weapon-stat noto-weapon-stat",
  weapon: "group/weapon",
  td_name: "relative border-cell-t px-cell-padding-x py-cell-padding-y text-left font-weapon-name text-weapon-name noto-weapon-name",
  weapon_name: "mr-weapon-name-shift block transition-transform group-hover/weapon:translate-x-weapon-name-shift group-has-[button:focus-visible]/weapon:translate-x-weapon-name-shift [@media(hover:none)]:translate-x-weapon-name-shift",
  weapon_abilities: "font-weapon-abilities text-weapon-abilities noto-weapon-abilities text-details-muted-foreground",
};

const modal_form = "flex min-h-0 flex-1 flex-col";

export const modal_styles = {
  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
  footer: "flex shrink-0 justify-end border-modal-footer p-modal-padding",
  submit: "rounded-icon-button bg-icon-button px-modal-submit-x py-modal-submit-y font-modal text-modal-submit text-icon-button-foreground noto-modal-submit transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring",
};

export const adv_toggle_opt_modal_styles = {
  list: "flex flex-col gap-modal-padding",
  option: "flex flex-wrap items-center justify-between gap-modal-padding",
  title: "font-modal text-modal-label noto-modal-label",
  switch: "relative grid auto-cols-fr grid-flow-col overflow-hidden rounded-icon-button bg-accent",
  slider: "absolute inset-y-0 left-0 rounded-icon-button bg-icon-button transition-transform duration-(--toggle-duration) ease-in-out motion-reduce:transition-none",
  choice: "relative rounded-icon-button px-modal-submit-x py-modal-submit-y font-modal text-modal-submit text-accent-foreground noto-modal-submit transition-colors duration-(--toggle-duration) aria-pressed:text-icon-button-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
};

export const add_unit_modal_styles = {
  form: `${modal_form} bg-add-unit-form`,
};

export const edit_unit_modal_styles = {
  original_name: "text-edit-unit-original-name",
  form: modal_form,
  list: "flex flex-col gap-modal-padding",
  row: "flex items-center gap-form-gap",
  label: "shrink-0 font-modal text-modal-label noto-modal-label",
  input: `w-full ${text_field}`,
  reset: `inline-flex shrink-0 items-center gap-icon-button-gap self-stretch ${modal_styles.submit} disabled:cursor-not-allowed disabled:opacity-60`,
};

export const search_unit_modal_styles = {
  form: `${modal_form} bg-search-unit-form`,
  input: `w-full ${text_field}`,
  submit: `${modal_styles.submit} disabled:cursor-not-allowed disabled:opacity-60`,
  sr_only: "sr-only",

  status: "mt-modal-padding flex flex-wrap items-center gap-x-modal-padding gap-y-cell-padding-y px-cell-padding-x py-cell-padding-y",
  status_info: "text-muted-foreground",
  status_error: "text-delete",
  status_icon: "shrink-0",
  retry_button: `${modal_styles.submit} inline-flex items-center gap-cell-padding-x`,
  results: "mt-modal-padding border-sheet bg-navbar",
  unit_cell: "flex min-w-0 grow basis-name-column flex-col sm:flex-row",
  unit_cell_name: "min-w-0 flex-1 px-cell-padding-x py-cell-padding-y [overflow-wrap:anywhere]",
  faction: "min-w-0 basis-faction-column px-cell-padding-x py-cell-padding-y [overflow-wrap:anywhere]",
  faction_title: "pl-[calc(var(--spacing-cell-padding-x)+var(--cell-border-width))]",
  faction_name: "border-cell-l text-muted-foreground",
  result: "cursor-pointer transition-colors hover:bg-accent has-checked:bg-accent has-checked:text-accent-foreground has-[[type=radio]:focus-visible]:outline-2 has-[[type=radio]:focus-visible]:-outline-offset-2 has-[[type=radio]:focus-visible]:outline-ring",
  result_label: "cursor-pointer",
};

export const overview_styles = {
  overview: `noto-sheet ${army_width} mb-sheet-gutter border-sheet bg-army-sheet-background`,
  heading: "font-sheet-heading text-sheet-heading noto-sheet-heading",
  toggle: "flex w-full cursor-pointer items-center gap-overview-caret-gap px-cell-padding-x py-cell-padding-y text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  fold: "grid",
  fold_motion: "transition-[grid-template-rows] duration-(--collapse-duration) ease-in-out",
  fold_open: "grid-rows-[1fr]",
  fold_closed: "grid-rows-[0fr]",
  fold_inner: "min-h-0 overflow-hidden",
  body: "border-cell-t bg-overview-body-background px-cell-padding-x pt-cell-padding-y pb-notes-bottom",
  label: "text-overview-label text-overview-label-foreground noto-overview-label",
  value: "text-overview-value text-overview-value-foreground noto-overview-value",
  notes_box: `mt-overview-notes-gap ${styles.notes_box}`,
};

export const supply_styles = {
  slot: "absolute inset-y-0 left-[calc(100%+var(--sheet-border-width)+var(--spacing-supply-gap))] w-supply-option",
  value: "absolute top-1/2 right-0 w-supply-option -translate-y-1/2 rounded-supply bg-supply-background py-cell-padding-y text-center font-supply text-supply text-supply-foreground noto-supply",
  group: "group/supply absolute top-1/2 right-0 z-10 flex -translate-y-1/2 @supply-wide:right-auto @supply-wide:left-0",
  picker: "relative w-supply-option shrink-0 overflow-hidden rounded-supply bg-supply-background transition-[width] duration-(--supply-duration) ease-in-out motion-reduce:transition-none group-hover/supply:w-[calc(var(--supply-count)*var(--spacing-supply-option))] group-has-focus-visible/supply:w-[calc(var(--supply-count)*var(--spacing-supply-option))] group-data-open/supply:w-[calc(var(--supply-count)*var(--spacing-supply-option))]",
  strip: "relative flex -translate-x-[calc(var(--supply-picked)*var(--spacing-supply-option))] transition-transform duration-(--supply-duration) ease-in-out motion-reduce:transition-none group-hover/supply:translate-x-0 group-has-focus-visible/supply:translate-x-0 group-data-open/supply:translate-x-0",
  slider: "absolute inset-y-0 left-0 w-supply-option translate-x-[calc(var(--supply-picked)*100%)] rounded-supply bg-supply-slider transition-transform duration-(--supply-duration) ease-in-out motion-reduce:transition-none",
  option: "relative w-supply-option shrink-0 cursor-pointer rounded-supply py-cell-padding-y text-center font-supply text-supply text-supply-foreground noto-supply transition-colors duration-(--supply-duration) aria-pressed:text-supply-slider-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  total: "pointer-events-none absolute inset-0 flex items-center justify-center rounded-supply bg-supply-add-on text-supply-add-on-foreground transition-opacity duration-(--supply-duration) ease-in-out motion-reduce:transition-none group-hover/supply:opacity-0 group-has-focus-visible/supply:opacity-0 group-data-open/supply:opacity-0",
  add_on_slot: "flex w-0 shrink-0 justify-end overflow-hidden transition-[width] duration-(--supply-duration) ease-in-out motion-reduce:transition-none group-hover/supply:w-[calc(var(--spacing-supply-gap)+var(--spacing-supply-option))] group-has-focus-visible/supply:w-[calc(var(--spacing-supply-gap)+var(--spacing-supply-option))] group-data-open/supply:w-[calc(var(--spacing-supply-gap)+var(--spacing-supply-option))]",
  add_on: "w-supply-option shrink-0 cursor-pointer rounded-supply bg-supply-background py-cell-padding-y text-center font-supply text-supply text-supply-foreground noto-supply transition-colors duration-(--supply-duration) aria-pressed:bg-supply-add-on aria-pressed:text-supply-add-on-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
};

export const quantity_styles = {
  stepper: "shrink-0 gap-quantity-gap self-end px-cell-padding-x py-cell-padding-y sm:self-start",
  shown: "flex",
  on_hover: "hidden group-focus-within/unit:flex group-hover/unit:flex group-has-checked/unit:flex sm:invisible sm:flex sm:group-focus-within/unit:visible sm:group-hover/unit:visible sm:group-has-checked/unit:visible",
  on_touch: "[@media(hover:none)]:visible [@media(hover:none)]:flex",
  button: "flex size-quantity-button shrink-0 cursor-pointer items-center justify-center rounded-icon-button bg-icon-button text-icon-button-foreground transition-colors enabled:hover:bg-icon-button-hover enabled:hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  icon: "size-quantity-icon",
  input: `${text_field_box} h-quantity-button w-quantity-input text-center`,
};

export const add_from_list_modal_styles = {
  ...search_unit_modal_styles,
  input: `${search_unit_modal_styles.input} block min-h-unit-list-input resize-y`,
  hint: "mb-cell-padding-y text-muted-foreground",
  entry: "block text-muted-foreground",
  unmatched: "text-delete",
};

export const stat_columns = [
  { label: "M", title: "Movement" },
  { label: "T", title: "Toughness" },
  { label: "Sv", title: "Save" },
  { label: "SvI", title: "Invulnerable Save" },
  { label: "W", title: "Wounds" },
];

export const weapon_columns = [
  { key: "range", label: "Range", title: "Range", width: "w-weapon-range-column" },
  { key: "attacks", label: "A", title: "Attacks", width: "w-weapon-a-column" },
  { key: "skill", label: "BS/WS", title: "Ballistic / Weapon Skill", width: "w-weapon-bs-column" },
  { key: "strength", label: "S", title: "Strength", width: "w-weapon-s-column" },
  { key: "armor_pen", label: "AP", title: "Armour Penetration", width: "w-weapon-ap-column" },
  { key: "damage", label: "D", title: "Damage", width: "w-weapon-d-column" },
];
