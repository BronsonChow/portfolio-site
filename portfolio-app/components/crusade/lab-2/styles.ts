export const styles = {
  // hero
  hero: "noto-hero my-sheet-gutter w-full bg-hero-background/(--hero-opacity) py-sheet-gutter text-center text-hero-foreground",
  hero_title: "px-content-inset font-hero-title text-hero-title leading-tight noto-hero-title tracking-tight",
  hero_subtitle: "px-content-inset font-hero-subtitle text-hero-subtitle leading-tight noto-hero-subtitle tracking-tight",
  hero_paragraph: "mt-hero-paragraph-gap w-full bg-hero-paragraph-background/(--hero-paragraph-opacity) px-content-inset font-hero-paragraph text-hero-paragraph noto-hero-paragraph",

  sheet: "noto-sheet mx-auto mb-sheet-gutter w-sheet-width-mobile max-w-sheet-width border-sheet bg-navbar",
  sheet_heading: "px-cell-padding-x py-cell-padding-y font-sheet-heading text-sheet-heading noto-sheet-heading",
  empty: "border-cell-t px-cell-padding-x py-cell-padding-y text-muted-foreground",

  row: "flex border-cell-t",
  header_row: "flex bg-accent noto-table-header",
  name: "min-w-0 grow basis-name-column px-cell-padding-x py-cell-padding-y font-unit-name text-unit-name [overflow-wrap:anywhere]",
  toggle_spacer: "w-toggle-column shrink-0",
  toggle: "flex w-toggle-column shrink-0 cursor-pointer items-center justify-center px-cell-padding-x py-cell-padding-y transition-colors hover:text-icon-button focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-icon-button",
  toggle_icon: "size-toggle-book",
  stat: "flex min-w-0 grow-0 shrink basis-stat-column items-center justify-center text-center font-stat text-stat [overflow-wrap:anywhere]",
  stat_cell: "border-cell-l pr-(--cell-border-width)",
  unit_name: "noto-unit-name",
  stat_value: "noto-stat",

  delete_spacer: "w-delete-column shrink-0 border-cell-l",
  delete_toggle: "flex w-delete-column shrink-0 cursor-pointer items-center justify-center border-cell-l px-cell-padding-x py-cell-padding-y transition-colors hover:text-delete focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:text-delete",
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
  details_text: "px-details-padding-x py-details-padding-y font-details text-details noto-details-text",
  section_divider: "border-cell-t",
  details_heading: "px-details-padding-x pt-details-padding-y font-details-heading text-details-heading noto-details-heading",
  details_list: "list-disc px-details-padding-x pb-details-padding-y pl-8 font-details text-details noto-details-text",
  details_body: "px-details-padding-x pb-details-padding-y font-details text-details noto-details-text",
  
  label: "noto-details-label",
  split: "grid grid-cols-2",
  split_right: "border-cell-l",
  notes_wrap: "px-details-padding-x pb-details-padding-y",
  notes_box: "block min-h-notes-box w-full resize-y rounded-notes border-notes bg-notes-background px-cell-padding-x py-cell-padding-y font-notes text-notes text-notes-foreground noto-notes focus-visible:outline-2 focus-visible:outline-ring",

  table_wrap: "overflow-x-auto",
  table: "w-full min-w-weapon-table-min table-fixed border-collapse",
  th: "bg-accent px-cell-padding-x py-cell-padding-y text-center font-weapon-header text-weapon-header noto-weapon-header",
  th_name: "bg-accent px-cell-padding-x py-cell-padding-y text-left font-weapon-header text-weapon-header noto-weapon-header",
  td: "border-cell-t border-cell-l px-cell-padding-x py-cell-padding-y text-center font-weapon-stat text-weapon-stat noto-weapon-stat",
  td_name: "border-cell-t px-cell-padding-x py-cell-padding-y text-left font-weapon-name text-weapon-name noto-weapon-name",
  weapon_abilities: "font-weapon-abilities text-weapon-abilities noto-weapon-abilities text-details-muted-foreground",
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
