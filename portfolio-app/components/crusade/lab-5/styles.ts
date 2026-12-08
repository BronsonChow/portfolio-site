export const styles = {
  workspace_main: "flex min-w-0 flex-1 flex-col",
  confirm_list: "list-disc pl-8",

  abbr: "no-underline",
  sr_only: "sr-only",

  hero: "noto-hero my-sheet-gutter w-full bg-background/(--hero-opacity) py-sheet-gutter text-center",
  hero_title: "px-content-inset font-hero-title text-hero-title leading-tight noto-hero-title tracking-tight",
  hero_subtitle: "px-content-inset font-hero-subtitle text-hero-subtitle leading-tight noto-hero-subtitle tracking-tight",
  hero_paragraph: "mt-hero-paragraph-gap w-full bg-accent/(--hero-paragraph-opacity) px-content-inset font-hero-paragraph text-hero-paragraph noto-hero-paragraph",

  sheet: "noto-sheet mx-auto mb-sheet-gutter w-sheet-width-mobile max-w-sheet-width border-sheet bg-navbar",
  sheet_heading: "p-cell-padding font-sheet-heading text-sheet-heading noto-sheet-heading",
  empty: "border-cell-t p-cell-padding text-muted-foreground",

  row: "flex border-cell-t",
  header_row: "flex bg-sheet-header-row-background text-sheet-header-row-foreground noto-table-header",
  name_title: "font-name-title text-name-title text-name-title-foreground noto-name-title",
  unit_item: "bg-unit-row-background text-unit-row-foreground",
  unit_name_color: "text-unit-name-foreground",
  unit_stat_color: "text-unit-stat-foreground",
  name: "min-w-0 grow basis-name-column p-cell-padding [overflow-wrap:anywhere]",
  toggle_spacer: "w-toggle-column shrink-0",
  toggle: "flex w-toggle-column shrink-0 cursor-pointer items-center justify-center p-cell-padding transition-colors hover:text-icon-button focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-icon-button",
  toggle_icon: "size-toggle-book",
  stat: "flex min-w-0 grow-0 shrink basis-stat-column items-center justify-center text-center font-stat text-stat [overflow-wrap:anywhere]",
  stat_cell: "border-cell-l pr-(--cell-border-width)",
  unit_name: "font-unit-name text-unit-name noto-unit-name",
  stat_value: "noto-stat",

  delete_spacer: "w-delete-column shrink-0 border-cell-l",
  delete_toggle: "flex w-delete-column shrink-0 cursor-pointer items-center justify-center border-cell-l p-cell-padding transition-colors hover:text-delete focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:text-delete",
  delete_icon: "size-delete-icon",
  row_selectable: "cursor-pointer",
  row_selected: "bg-delete/(--delete-selected-opacity)",
  delete_bar: "pointer-events-none sticky bottom-delete-bar-bottom mt-auto mb-delete-bar-bottom flex justify-center",
  delete_button: "pointer-events-auto inline-flex items-center gap-delete-button-gap rounded-icon-button bg-delete px-delete-button-x py-delete-button-y font-delete-button text-delete-button text-delete-foreground noto-delete-button shadow-lg transition-colors enabled:hover:bg-delete-hover enabled:hover:text-delete-hover-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
  delete_button_icon: "size-delete-button-icon",

  details: "grid",
  details_open: "details-panel-open",
  details_closed: "details-panel-closed",
  details_inner: "noto-details min-h-0 overflow-hidden bg-details-background text-details-foreground",
  details_text: "p-details-padding font-details text-details noto-details-text",
  section_divider: "border-cell-t",
  details_heading: "px-details-padding pt-details-padding font-details-heading text-details-heading text-details-heading-foreground noto-details-heading",
  details_list: "list-disc px-details-padding pb-details-padding pl-8 font-details text-details noto-details-text",
  details_body: "px-details-padding pb-details-padding font-details text-details noto-details-text",
  
  label: "noto-details-label",
  ability_item: "whitespace-pre-line",
  ability_label: "noto-details-label text-ability-label-foreground",
  split: "grid grid-cols-2",
  split_right: "border-cell-l",
  notes_wrap: "px-details-padding pb-details-padding",
  notes_box: "block min-h-notes-box w-full resize-y rounded-notes border-notes bg-notes-background p-cell-padding font-notes text-notes text-notes-foreground noto-notes focus-visible:outline-2 focus-visible:outline-ring",

  table_wrap: "overflow-x-auto",
  table: "w-full min-w-weapon-table-min table-fixed border-collapse",
  th: "bg-weapon-header-row-background text-weapon-header-row-foreground p-cell-padding text-center font-weapon-header text-weapon-header noto-weapon-header",
  th_name: "bg-weapon-header-row-background text-weapon-title-foreground p-cell-padding text-left font-weapon-title text-weapon-title noto-weapon-title",
  td: "border-cell-t border-cell-l p-cell-padding text-center font-weapon-stat text-weapon-stat noto-weapon-stat",
  td_name: "border-cell-t p-cell-padding text-left font-weapon-name text-weapon-name noto-weapon-name",
  weapon_abilities: "font-weapon-abilities text-weapon-abilities noto-weapon-abilities text-details-muted-foreground",
};

const modal_dialog = "noto-modal m-auto flex flex-col overflow-hidden rounded-modal border-modal bg-modal text-modal-foreground shadow-lg backdrop:bg-modal-backdrop/(--modal-backdrop-opacity) [&:not([open])]:hidden";
const modal_form = "flex min-h-0 flex-1 flex-col";

export const modal_styles = {
  header: "flex shrink-0 items-center border-modal-header bg-modal-header",
  title: "min-w-0 flex-1 truncate px-modal-padding font-modal text-modal-title text-modal-header-foreground noto-modal-title",
  close_button: "inline-flex size-modal-close shrink-0 items-center justify-center rounded-modal-close bg-icon-button text-icon-button-foreground transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  close_icon: "size-modal-close-icon",

  input: "min-w-0 rounded-sheet-input border-sheet-input bg-sheet-input px-sheet-input-x py-sheet-input-y text-sheet-input-foreground focus-visible:outline-2 focus-visible:outline-ring",

  body: "min-h-0 flex-1 overflow-y-auto p-modal-padding",
  footer: "flex shrink-0 justify-end border-modal-footer p-modal-padding",
  submit: "rounded-icon-button bg-icon-button px-modal-submit-x py-modal-submit-y font-modal text-modal-submit text-icon-button-foreground noto-modal-submit transition-colors hover:bg-icon-button-hover hover:text-icon-button-hover-foreground focus-visible:outline-2 focus-visible:outline-ring",
};

export const add_unit_modal_styles = {
  dialog: `${modal_dialog} h-modal-height max-h-modal-max-height w-modal-width-mobile max-w-modal-width`,
  form: `${modal_form} bg-add-unit-form`,
};

export const search_unit_modal_styles = {
  dialog: `${modal_dialog} h-search-unit-modal-height max-h-search-unit-modal-max-height w-search-unit-modal-width-mobile max-w-search-unit-modal-width`,
  form: `${modal_form} bg-search-unit-form`,
  input: "w-full min-w-0 rounded-search-query border-search-query bg-search-query-background px-search-query-x py-search-query-y font-search-query text-search-query text-search-query-foreground noto-search-query placeholder:text-search-query-placeholder/(--search-query-placeholder-opacity) focus-visible:outline-2 focus-visible:outline-ring",
  submit: `${modal_styles.submit} disabled:cursor-not-allowed disabled:opacity-60`,
  sr_only: "sr-only",

  status: "mt-modal-padding flex flex-wrap items-center gap-x-modal-padding gap-y-cell-padding p-cell-padding",
  status_info: "text-muted-foreground",
  status_error: "text-delete",
  status_icon: "shrink-0",
  retry_button: `${modal_styles.submit} inline-flex items-center gap-cell-padding`,
  results: "mt-modal-padding border-sheet bg-navbar",
  result: "cursor-pointer transition-colors hover:bg-accent has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring",
};

export const add_from_list_modal_styles = {
  ...search_unit_modal_styles,
  input: `${search_unit_modal_styles.input} block min-h-unit-list-input resize-y`,
  hint: "mb-cell-padding text-muted-foreground",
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
