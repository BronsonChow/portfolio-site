export const styles = {
  // hero
  hero: "noto-hero my-sheet-gutter w-full bg-background/(--hero-opacity) py-sheet-gutter text-center",
  hero_title: "px-content-inset font-hero-title text-hero-title leading-tight noto-hero-title tracking-tight",
  hero_subtitle: "px-content-inset font-hero-subtitle text-hero-subtitle leading-tight noto-hero-subtitle tracking-tight",
  hero_paragraph:
    "mt-hero-paragraph-gap w-full bg-accent/(--hero-paragraph-opacity) px-content-inset font-hero-paragraph text-hero-paragraph noto-hero-paragraph",

  // card container
  sheet: "noto-sheet mx-auto mb-sheet-gutter w-sheet-width-mobile max-w-sheet-width border-sheet bg-navbar",
  sheet_heading: "p-cell-padding font-sheet-heading text-sheet-heading noto-sheet-heading",
  empty: "border-cell-t p-cell-padding text-muted-foreground",

  // rows (header + units share the same columns)
  // top divider only: the sheet's own border covers the outer edges
  row: "flex border-cell-t",
  header_row: "flex bg-accent noto-table-header",
  // column sizes come from --spacing-name-column / -toggle-column / -stat-column in layout.css
  name: "min-w-0 grow basis-name-column p-cell-padding font-unit-name text-unit-name [overflow-wrap:anywhere]",
  toggle_spacer: "w-toggle-column shrink-0",
  toggle:
    "flex w-toggle-column shrink-0 cursor-pointer items-center justify-center p-cell-padding transition-colors hover:text-icon-button focus-visible:outline-2 focus-visible:outline-ring aria-expanded:text-icon-button",
  toggle_icon: "size-toggle-book",
  // flex + items-center: the value sits in the middle of the row, even when the name wraps to 2 lines
  stat: "flex min-w-0 grow-0 shrink basis-stat-column items-center justify-center text-center font-stat text-stat [overflow-wrap:anywhere]",
  // the left border takes space inside the cell, so the same space on the right keeps the value centred
  // (and lined up with the header labels, which have no border)
  stat_cell: "border-cell-l pr-(--cell-border-width)",
  // unit rows only, so the header row keeps noto-table-header
  unit_name: "noto-unit-name",
  stat_value: "noto-stat",

  // expanding details panel
  // open/close animation + divider timing live in borders.css (details-panel-*)
  details: "grid",
  details_open: "details-panel-open",
  details_closed: "details-panel-closed",
  // colours: --details-* in globals.css; type: --text-details* / --text-weapon-* in typography.css
  details_inner: "noto-details min-h-0 overflow-hidden bg-details-background text-details-foreground",
  details_text: "p-details-padding font-details text-details noto-details-text",
  section_divider: "border-cell-t",
  details_heading: "px-details-padding pt-details-padding font-details-heading text-details-heading noto-details-heading",
  details_list: "list-disc px-details-padding pb-details-padding pl-8 font-details text-details noto-details-text",
  // plain paragraph under a heading (the heading already has the top padding)
  details_body: "px-details-padding pb-details-padding font-details text-details noto-details-text",
  // "Core:", "Faction:" and unit ability names in front of their text
  label: "noto-details-label",
  // leader section: "can lead" on the left, Orders on the right
  split: "grid grid-cols-2",
  split_right: "border-cell-l",
  // personal notes text box: colours in globals.css, border in borders.css, size/weight in typography.css
  notes_wrap: "px-details-padding pb-details-padding",
  notes_box:
    "block min-h-notes-box w-full resize-y rounded-notes border-notes bg-notes-background p-cell-padding font-notes text-notes text-notes-foreground noto-notes focus-visible:outline-2 focus-visible:outline-ring",

  // wargear table inside the details panel (flush with the panel edges)
  table_wrap: "overflow-x-auto",
  // column widths come from --spacing-weapon-*-column in layout.css
  table: "w-full min-w-weapon-table-min table-fixed border-collapse",
  th: "bg-accent p-cell-padding text-center font-weapon-header text-weapon-header noto-weapon-header",
  th_name: "bg-accent p-cell-padding text-left font-weapon-header text-weapon-header noto-weapon-header",
  td: "border-cell-t border-cell-l p-cell-padding text-center font-weapon-stat text-weapon-stat noto-weapon-stat",
  td_name: "border-cell-t p-cell-padding text-left font-weapon-name text-weapon-name noto-weapon-name",
  weapon_abilities: "font-weapon-abilities text-weapon-abilities noto-weapon-abilities text-details-muted-foreground",
};

// header labels (CrusadeSheet) and row values (UnitRow) share this order
export const stat_columns = [
  { label: "M", title: "Movement" },
  { label: "T", title: "Toughness" },
  { label: "Sv", title: "Save" },
  { label: "SvI", title: "Invulnerable Save" },
  { label: "W", title: "Wounds" },
];
